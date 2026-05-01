from pydantic import BaseModel, field_validator
from typing import Optional, List, Any
from datetime import date, time, datetime


class HCPBase(BaseModel):
    name: str
    specialty: Optional[str] = None
    territory: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    institution: Optional[str] = None


class HCPOut(HCPBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class InteractionCreate(BaseModel):
    hcp_id: Optional[int] = None
    hcp_name: Optional[str] = None
    interaction_type: str = "Meeting"
    interaction_date: date
    interaction_time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[Any]] = []
    samples_distributed: Optional[List[Any]] = []
    sentiment: Optional[str] = "Neutral"
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None

    @field_validator("interaction_time", mode="before")
    @classmethod
    def empty_time_to_none(cls, v):
        if v == "" or v is None:
            return None
        return v


class InteractionUpdate(BaseModel):
    hcp_id: Optional[int] = None
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = None
    interaction_date: Optional[date] = None
    interaction_time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[Any]] = None
    samples_distributed: Optional[List[Any]] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_suggested_followups: Optional[List[str]] = None


class InteractionOut(BaseModel):
    id: int
    hcp_id: Optional[int] = None
    hcp_name: Optional[str] = None
    interaction_type: str
    interaction_date: date
    interaction_time: Optional[Any] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[Any]] = []
    samples_distributed: Optional[List[Any]] = []
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_suggested_followups: Optional[List[Any]] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    interaction_data: Optional[dict] = None
    action: Optional[str] = None
