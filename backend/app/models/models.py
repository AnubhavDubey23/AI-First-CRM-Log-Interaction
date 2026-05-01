from sqlalchemy import Column, Integer, String, Text, Date, Time, ForeignKey, DateTime, JSON
from sqlalchemy.sql import func
from app.db.database import Base


class HCP(Base):
    __tablename__ = "hcps"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    specialty = Column(String(255))
    territory = Column(String(255))
    email = Column(String(255))
    phone = Column(String(50))
    institution = Column(String(255))
    created_at = Column(DateTime, server_default=func.now())


class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id", ondelete="SET NULL"), nullable=True)
    hcp_name = Column(String(255))
    interaction_type = Column(String(100), default="Meeting")
    interaction_date = Column(Date, nullable=False)
    interaction_time = Column(Time, nullable=True)
    attendees = Column(Text)
    topics_discussed = Column(Text)
    materials_shared = Column(JSON, default=list)
    samples_distributed = Column(JSON, default=list)
    sentiment = Column(String(50), default="Neutral")
    outcomes = Column(Text)
    follow_up_actions = Column(Text)
    ai_summary = Column(Text)
    ai_suggested_followups = Column(JSON, default=list)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    type = Column(String(100))
    description = Column(Text)


class Sample(Base):
    __tablename__ = "samples"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    dosage = Column(String(100))
    quantity = Column(Integer, default=0)
