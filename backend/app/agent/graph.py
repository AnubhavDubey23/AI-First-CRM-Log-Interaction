"""
LangGraph agent graph for HCP Interaction management.

Flow:
  user message → llm_node (decides tool calls) → tool_node (executes) → llm_node (summarises) → END
"""

import os
import json
from dotenv import load_dotenv
load_dotenv()
from typing import Annotated, TypedDict, Sequence
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage, ToolMessage
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from app.agent.tools import ALL_TOOLS


# ── state ────────────────────────────────────────────────────────────────────

def _merge_messages(left: list, right: list) -> list:
    return left + right


class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], _merge_messages]


# ── LLM ──────────────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are an AI assistant embedded in a pharmaceutical CRM system.
You help field representatives log, edit, and manage their interactions with Healthcare Professionals (HCPs).

You have access to these tools:
- log_interaction: Save a new HCP interaction to the database
- edit_interaction: Update fields on an existing interaction
- search_hcp: Find HCPs by name, specialty, territory, or institution
- suggest_follow_ups: Generate AI follow-up recommendations for an interaction
- get_interaction_history: Fetch past interactions for a specific HCP

When a user describes an interaction in natural language (e.g., "Met Dr. Sharma today, discussed OncoBoost efficacy, positive sentiment"),
extract the relevant fields and call log_interaction.

When a user asks about past interactions, use get_interaction_history.
When a user wants to update an existing record, use edit_interaction.
Always be concise, professional, and helpful.
Today's date context: use it when the user says "today", "yesterday", etc.
"""


def build_llm():
    return ChatGroq(
        model="llama-3.3-70b-versatile",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0.3,
    ).bind_tools(ALL_TOOLS)


# ── nodes ────────────────────────────────────────────────────────────────────

def llm_node(state: AgentState) -> AgentState:
    llm = build_llm()
    messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
    response = llm.invoke(messages)
    return {"messages": [response]}


def should_continue(state: AgentState) -> str:
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "tools"
    return END


# ── graph ────────────────────────────────────────────────────────────────────

def build_graph():
    tool_node = ToolNode(ALL_TOOLS)

    graph = StateGraph(AgentState)
    graph.add_node("llm", llm_node)
    graph.add_node("tools", tool_node)

    graph.set_entry_point("llm")
    graph.add_conditional_edges("llm", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "llm")

    return graph.compile()


# singleton
_graph = None


def get_graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


async def run_agent(user_message: str, history: list = None) -> dict:
    """Run the LangGraph agent and return reply + any extracted interaction data."""
    graph = get_graph()

    messages = []
    if history:
        for h in history:
            if h["role"] == "user":
                messages.append(HumanMessage(content=h["content"]))
            else:
                messages.append(AIMessage(content=h["content"]))

    messages.append(HumanMessage(content=user_message))

    result = graph.invoke({"messages": messages})

    last_ai = None
    interaction_data = None
    action = None

    for msg in reversed(result["messages"]):
        if isinstance(msg, AIMessage) and not (hasattr(msg, "tool_calls") and msg.tool_calls):
            last_ai = msg
            break

    # extract tool result data if any tool was called
    for msg in result["messages"]:
        if isinstance(msg, ToolMessage):
            try:
                tool_result = json.loads(msg.content)
                if tool_result.get("success") and "interaction" in tool_result:
                    interaction_data = tool_result["interaction"]
                    action = msg.name
            except Exception:
                pass

    reply = last_ai.content if last_ai else "I processed your request."
    return {
        "reply": reply,
        "interaction_data": interaction_data,
        "action": action,
    }
