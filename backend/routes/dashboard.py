from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from auth import get_current_user
from models import User
from schemas import DashboardSummary, CategorySummary, MonthlySummary
from crud import get_dashboard_summary, get_category_summary, get_monthly_summary

dashboard_router = APIRouter()

@dashboard_router.get("/dashboard/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_dashboard_summary(db=db, user_id=current_user.id)


@dashboard_router.get("/dashboard/category-summary", response_model=list[CategorySummary])
def category_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = get_category_summary(
        db=db,
        user_id=current_user.id
    )
    return [
        {
            "category": row.category,
            "amount": row.amount
        }
        for row in result
    ]


@dashboard_router.get("/dashboard/monthly-summary", response_model=list[MonthlySummary])
def monthly_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_monthly_summary(
        db=db,
        user_id=current_user.id
    )