from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.db.database import get_db
from app.models.models import HCP
from app.schemas.schemas import HCPOut
from typing import List

router = APIRouter(prefix="/hcps", tags=["HCPs"])


@router.get("/", response_model=List[HCPOut])
def list_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).all()


@router.get("/search", response_model=List[HCPOut])
def search_hcps(q: str, db: Session = Depends(get_db)):
    results = db.query(HCP).filter(
        or_(
            HCP.name.ilike(f"%{q}%"),
            HCP.specialty.ilike(f"%{q}%"),
            HCP.territory.ilike(f"%{q}%"),
            HCP.institution.ilike(f"%{q}%"),
        )
    ).limit(10).all()
    return results


@router.get("/{hcp_id}", response_model=HCPOut)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp
