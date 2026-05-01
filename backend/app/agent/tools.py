"""
LangGraph tools for the HCP Interaction Agent.
Five tools:
  1. log_interaction      – save a new interaction, LLM generates summary
  2. edit_interaction     – patch fields on an existing interaction
  3. search_hcp           – fuzzy search HCPs by name / specialty / territory
  4. suggest_follow_ups   – LLM-powered follow-up recommendations
  5. get_interaction_history – fetch past interactions for an HCP
"""

import json
import os
from dotenv import load_dotenv
load_dotenv()
from datetime import date, datetime
from typing import Any, Optional

from langchain_core.tools import tool
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.models import HCP, Interaction


# ── helpers ──────────────────────────────────────────────────────────────────

def _db() -> Session:
    return SessionLocal()


def _interaction_to_dict(i: Interaction) -> dict:
    return {
        "id": i.id,
        "hcp_id": i.hcp_id,
        "hcp_name": i.hcp_name,
        "interaction_type": i.interaction_type,
        "interaction_date": str(i.interaction_date),
        "attendees": i.attendees,
        "topics_discussed": i.topics_discussed,
        "materials_shared": i.materials_shared or [],
        "samples_distributed": i.samples_distributed or [],
        "sentiment": i.sentiment,
        "outcomes": i.outcomes,
        "follow_up_actions": i.follow_up_actions,
        "ai_summary": i.ai_summary,
        "ai_suggested_followups": i.ai_suggested_followups or [],
    }


# ── tool 1: log_interaction ───────────────────────────────────────────────────

@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    interaction_date: str,
    topics_discussed: str,
    sentiment: str = "Neutral",
    attendees: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None,
    materials_shared: Optional[str] = None,
    samples_distributed: Optional[str] = None,
    ai_summary: Optional[str] = None,
    ai_suggested_followups: Optional[str] = None,
) -> str:
    """
    Log a new HCP interaction to the database.
    Provide hcp_name, interaction_type (Meeting/Call/Email/Conference/Demo),
    interaction_date (YYYY-MM-DD), topics_discussed, and optionally sentiment
    (Positive/Neutral/Negative), attendees, outcomes, follow_up_actions.
    materials_shared and samples_distributed should be JSON arrays as strings.
    Returns the saved interaction as JSON.
    """
    db = _db()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        hcp_id = hcp.id if hcp else None

        try:
            mat = json.loads(materials_shared) if materials_shared else []
        except Exception:
            mat = []
        try:
            samp = json.loads(samples_distributed) if samples_distributed else []
        except Exception:
            samp = []
        try:
            followups = json.loads(ai_suggested_followups) if ai_suggested_followups else []
        except Exception:
            followups = []

        interaction = Interaction(
            hcp_id=hcp_id,
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            interaction_date=date.fromisoformat(interaction_date),
            attendees=attendees,
            topics_discussed=topics_discussed,
            materials_shared=mat,
            samples_distributed=samp,
            sentiment=sentiment,
            outcomes=outcomes,
            follow_up_actions=follow_up_actions,
            ai_summary=ai_summary,
            ai_suggested_followups=followups,
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return json.dumps({"success": True, "interaction": _interaction_to_dict(interaction)})
    except Exception as e:
        db.rollback()
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ── tool 2: edit_interaction ──────────────────────────────────────────────────

@tool
def edit_interaction(
    interaction_id: int,
    hcp_name: Optional[str] = None,
    interaction_type: Optional[str] = None,
    interaction_date: Optional[str] = None,
    topics_discussed: Optional[str] = None,
    sentiment: Optional[str] = None,
    attendees: Optional[str] = None,
    outcomes: Optional[str] = None,
    follow_up_actions: Optional[str] = None,
    ai_summary: Optional[str] = None,
) -> str:
    """
    Edit an existing HCP interaction by its ID.
    Only pass fields you want to update; omit the rest.
    Returns the updated interaction as JSON.
    """
    db = _db()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"success": False, "error": f"Interaction {interaction_id} not found"})

        fields = {
            "hcp_name": hcp_name,
            "interaction_type": interaction_type,
            "topics_discussed": topics_discussed,
            "sentiment": sentiment,
            "attendees": attendees,
            "outcomes": outcomes,
            "follow_up_actions": follow_up_actions,
            "ai_summary": ai_summary,
        }
        if interaction_date:
            fields["interaction_date"] = date.fromisoformat(interaction_date)

        for k, v in fields.items():
            if v is not None:
                setattr(interaction, k, v)

        interaction.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(interaction)
        return json.dumps({"success": True, "interaction": _interaction_to_dict(interaction)})
    except Exception as e:
        db.rollback()
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ── tool 3: search_hcp ───────────────────────────────────────────────────────

@tool
def search_hcp(query: str) -> str:
    """
    Search Healthcare Professionals (HCPs) by name, specialty, territory, or institution.
    Returns a JSON list of matching HCPs (up to 10 results).
    """
    db = _db()
    try:
        results = (
            db.query(HCP)
            .filter(
                or_(
                    HCP.name.ilike(f"%{query}%"),
                    HCP.specialty.ilike(f"%{query}%"),
                    HCP.territory.ilike(f"%{query}%"),
                    HCP.institution.ilike(f"%{query}%"),
                )
            )
            .limit(10)
            .all()
        )
        hcps = [
            {
                "id": h.id,
                "name": h.name,
                "specialty": h.specialty,
                "territory": h.territory,
                "institution": h.institution,
                "email": h.email,
            }
            for h in results
        ]
        return json.dumps({"success": True, "hcps": hcps, "count": len(hcps)})
    except Exception as e:
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ── tool 4: suggest_follow_ups ───────────────────────────────────────────────

@tool
def suggest_follow_ups(interaction_id: int) -> str:
    """
    Generate AI-powered follow-up suggestions for a logged interaction.
    Uses the interaction's topics, outcomes, and sentiment to produce 3
    actionable next steps. Saves them back to the interaction record.
    Returns the suggestions as a JSON list.
    """
    from groq import Groq

    db = _db()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"success": False, "error": f"Interaction {interaction_id} not found"})

        client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        prompt = f"""You are a pharmaceutical sales assistant AI.
Based on the HCP interaction below, generate exactly 3 concise, actionable follow-up suggestions for the field rep.
Each suggestion should be one sentence. Return as a JSON array of strings.

HCP: {interaction.hcp_name}
Type: {interaction.interaction_type}
Topics Discussed: {interaction.topics_discussed}
Outcomes: {interaction.outcomes}
Sentiment: {interaction.sentiment}
Follow-up Actions: {interaction.follow_up_actions}

Return only the JSON array, no extra text."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=300,
        )
        raw = response.choices[0].message.content.strip()

        # extract JSON array robustly
        start = raw.find("[")
        end = raw.rfind("]") + 1
        suggestions = json.loads(raw[start:end]) if start != -1 else [raw]

        interaction.ai_suggested_followups = suggestions
        db.commit()
        return json.dumps({"success": True, "suggestions": suggestions})
    except Exception as e:
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ── tool 5: get_interaction_history ──────────────────────────────────────────

@tool
def get_interaction_history(hcp_name: str) -> str:
    """
    Retrieve the past interaction history for an HCP by name.
    Returns a JSON list of past interactions ordered by most recent first.
    Useful for providing context before a new call or meeting.
    """
    db = _db()
    try:
        interactions = (
            db.query(Interaction)
            .filter(Interaction.hcp_name.ilike(f"%{hcp_name}%"))
            .order_by(Interaction.interaction_date.desc())
            .limit(10)
            .all()
        )
        return json.dumps({
            "success": True,
            "hcp_name": hcp_name,
            "count": len(interactions),
            "interactions": [_interaction_to_dict(i) for i in interactions],
        })
    except Exception as e:
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


ALL_TOOLS = [
    log_interaction,
    edit_interaction,
    search_hcp,
    suggest_follow_ups,
    get_interaction_history,
]
