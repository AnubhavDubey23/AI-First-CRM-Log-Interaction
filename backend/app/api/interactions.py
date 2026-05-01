from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Interaction, HCP
from app.schemas.schemas import InteractionCreate, InteractionUpdate, InteractionOut
from typing import List
from datetime import datetime

router = APIRouter(prefix="/interactions", tags=["Interactions"])


@router.get("/", response_model=List[InteractionOut])
def list_interactions(hcp_id: int = None, db: Session = Depends(get_db)):
    query = db.query(Interaction)
    if hcp_id:
        query = query.filter(Interaction.hcp_id == hcp_id)
    return query.order_by(Interaction.created_at.desc()).all()


@router.post("/", response_model=InteractionOut)
def create_interaction(payload: InteractionCreate, db: Session = Depends(get_db)):
    if payload.hcp_id:
        hcp = db.query(HCP).filter(HCP.id == payload.hcp_id).first()
        if hcp and not payload.hcp_name:
            payload = payload.model_copy(update={"hcp_name": hcp.name})

    data = payload.model_dump()
    if data.get("interaction_time"):
        from datetime import time as _time
        try:
            parts = str(data["interaction_time"]).split(":")
            data["interaction_time"] = _time(int(parts[0]), int(parts[1]) if len(parts) > 1 else 0)
        except Exception:
            data["interaction_time"] = None

    interaction = Interaction(**data)
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


@router.get("/{interaction_id}", response_model=InteractionOut)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.patch("/{interaction_id}", response_model=InteractionOut)
def update_interaction(interaction_id: int, payload: InteractionUpdate, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(interaction, key, value)

    interaction.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(interaction)
    return interaction


@router.delete("/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
    return {"message": "Interaction deleted"}
