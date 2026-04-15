from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps.auth import get_current_business
from app.core.database import get_db
from app.models import Business
from app.schemas.dashboard import DashboardOverview
from app.services.dashboard import build_dashboard_overview


router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/overview", response_model=DashboardOverview)
def get_dashboard_overview(
    db: Session = Depends(get_db), current_business: Business = Depends(get_current_business)
) -> DashboardOverview:
    return build_dashboard_overview(db, current_business.id)
