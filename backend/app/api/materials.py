from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Material, Sample
from typing import List
from pydantic import BaseModel

router = APIRouter(tags=["Catalog"])


class MaterialOut(BaseModel):
    id: int
    name: str
    type: str = None
    description: str = None

    class Config:
        from_attributes = True


class SampleOut(BaseModel):
    id: int
    name: str
    dosage: str = None
    quantity: int = 0

    class Config:
        from_attributes = True


@router.get("/materials", response_model=List[MaterialOut])
def list_materials(db: Session = Depends(get_db)):
    return db.query(Material).all()


@router.get("/samples", response_model=List[SampleOut])
def list_samples(db: Session = Depends(get_db)):
    return db.query(Sample).all()
