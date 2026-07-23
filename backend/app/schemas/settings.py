from pydantic import BaseModel, Field
from typing import Optional, List


class SettingsUpdate(BaseModel):
    theme: Optional[str] = Field(default=None, pattern="^(light|dark|system)$")
    default_task_view: Optional[str] = Field(default=None, pattern="^(list|month)$")
    ai_enabled: Optional[bool] = None
    ai_provider: Optional[str] = Field(default=None, pattern="^(auto|groq|openrouter|cerebras|gemini)$")
    currency: Optional[str] = Field(default=None, max_length=3)
    visible_kpis: Optional[List[str]] = None
    visible_charts: Optional[List[str]] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)


class SettingsResponse(BaseModel):
    theme: str = "system"
    default_task_view: str = "list"
    ai_enabled: bool = True
    ai_provider: str = "auto"
    currency: str = "USD"
    visible_kpis: List[str] = [
        "totalCustomers",
        "totalPipelineValue",
        "monthlyRevenue",
        "openTasks",
        "overdueTasks",
        "leadConversionRate",
    ]
    visible_charts: List[str] = [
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
    ]
