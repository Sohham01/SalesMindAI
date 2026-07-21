from pydantic import BaseModel, Field


class FollowUpEmailRequest(BaseModel):
    tone: str = Field(default="professional", max_length=40)
    goal: str = Field(default="Move the conversation forward", max_length=300)


class FollowUpEmailResponse(BaseModel):
    subject: str
    body: str


class LeadScoreResponse(BaseModel):
    score: int = Field(ge=0, le=100)
    label: str
    reasons: list[str]
    recommended_action: str


class MeetingSummaryRequest(BaseModel):
    meeting_notes: str = Field(min_length=10, max_length=12000)


class MeetingSummaryResponse(BaseModel):
    summary: str
    key_points: list[str]
    action_items: list[str]


class SalesInsight(BaseModel):
    title: str
    detail: str
    priority: str


class SalesInsightsResponse(BaseModel):
    insights: list[SalesInsight]


class AssistantRequest(BaseModel):
    question: str = Field(min_length=3, max_length=1000)


class AssistantResponse(BaseModel):
    answer: str


class CustomerHealthResponse(BaseModel):
    score: int = Field(ge=0, le=100)
    label: str
    risk_factors: list[str]
    positive_signals: list[str]
    summary: str


class NextActionResponse(BaseModel):
    action: str
    priority: str
    reasoning: str
    suggested_task: str | None = None
