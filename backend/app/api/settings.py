import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.settings import Settings
from app.schemas.settings import SettingsUpdate, PasswordChange, SettingsResponse

router = APIRouter(prefix="/settings", tags=["Settings"])


def get_default_settings() -> dict:
    return {
        "theme": "system",
        "default_task_view": "list",
        "ai_enabled": True,
        "currency": "USD",
        "visible_kpis": [
            "totalCustomers",
            "totalPipelineValue",
            "monthlyRevenue",
            "revenueThisQuarter",
            "avgDealValue",
            "wonRevenue",
            "lostRevenue",
            "revenueGrowth",
            "activeCustomers",
            "newCustomersThisMonth",
            "returningCustomers",
            "customersContactedThisWeek",
            "customersWithoutActivity30",
            "leadConversionRate",
            "winRate",
            "lossRate",
            "dealsWon",
            "dealsLost",
            "avgSalesCycle",
            "qualifiedLeads",
            "proposalConversionRate",
            "openTasks",
            "completedTasks",
            "overdueTasks",
            "tasksDueToday",
            "tasksDueThisWeek",
            "completionRate",
            "avgTaskCompletionTime",
            "pipelineNew",
            "pipelineContacted",
            "pipelineQualified",
            "pipelineProposal",
            "pipelineNegotiation",
            "pipelineWon",
            "pipelineLost",
            "aiEmailsGenerated",
            "aiSummariesCreated",
            "avgLeadScore",
            "hotLeads",
            "coldLeads",
            "leadsAnalyzedByAI",
            "followupsDueToday",
            "followupsMissed",
            "customersWithoutFollowup",
            "longestIdleLead",
        ],
        "visible_charts": [
            "revenueTrend",
            "pipelineFunnel",
            "customerGrowth",
            "aiLeadDistribution",
            "recentActivity",
            "upcomingTasks",
            "activityHeatmap",
            "customerDistribution",
            "revenueByStage",
            "taskCompletion",
            "leadSources",
            "conversionFunnel",
            "taskStatusDistribution",
            "revenueBySource",
        ],
    }


def get_or_create_settings(user: User, db: Session) -> Settings:
    if not user.settings_record:
        settings = Settings(
            user_id=user.id,
            theme="system",
            default_task_view="list",
            ai_enabled="true",
            currency="USD",
            visible_kpis=json.dumps(get_default_settings()["visible_kpis"]),
            visible_charts=json.dumps(get_default_settings()["visible_charts"]),
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
        return settings
    return user.settings_record


def parse_settings(settings: Settings) -> dict:
    result = {
        "theme": settings.theme or "system",
        "default_task_view": settings.default_task_view or "list",
        "ai_enabled": settings.ai_enabled != "false",
        "ai_provider": settings.ai_provider or "auto",
        "currency": settings.currency or "USD",
        "visible_kpis": json.loads(settings.visible_kpis) if settings.visible_kpis else get_default_settings()["visible_kpis"],
        "visible_charts": json.loads(settings.visible_charts) if settings.visible_charts else get_default_settings()["visible_charts"],
    }
    return result


@router.get("/", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    settings = get_or_create_settings(current_user, db)
    return SettingsResponse(**parse_settings(settings))


@router.put("/", response_model=SettingsResponse)
def update_settings(
    settings_update: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    settings = get_or_create_settings(current_user, db)
    update_data = settings_update.model_dump(exclude_none=True)

    if "theme" in update_data:
        settings.theme = update_data["theme"]
    if "default_task_view" in update_data:
        settings.default_task_view = update_data["default_task_view"]
    if "ai_enabled" in update_data:
        settings.ai_enabled = "true" if update_data["ai_enabled"] else "false"
    if "ai_provider" in update_data:
        settings.ai_provider = update_data["ai_provider"]
    if "currency" in update_data:
        settings.currency = update_data["currency"]
    if "visible_kpis" in update_data:
        settings.visible_kpis = json.dumps(update_data["visible_kpis"])
    if "visible_charts" in update_data:
        settings.visible_charts = json.dumps(update_data["visible_charts"])

    db.commit()
    db.refresh(settings)
    return SettingsResponse(**parse_settings(settings))


@router.post("/change-password")
def change_password(
    password_data: PasswordChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.security import verify_password, hash_password

    if current_user.username == "demo":
        raise HTTPException(status_code=403, detail="The demo account password cannot be changed.")

    if not verify_password(password_data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    current_user.hashed_password = hash_password(password_data.new_password)
    db.commit()
    return {"message": "Password changed successfully"}
