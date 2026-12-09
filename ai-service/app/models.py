from typing import Any, Optional

from pydantic import BaseModel, Field


class IncidentIn(BaseModel):
    id: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    username: Optional[str] = None
    sourceIp: Optional[str] = None
    eventType: str
    severity: Optional[str] = "MEDIUM"
    failedAttempts: Optional[int] = None
    timeWindowMinutes: Optional[int] = None
    details: dict[str, Any] = Field(default_factory=dict)
    createdAt: Optional[str] = None


class InvestigationOut(BaseModel):
    summary: str
    riskScore: int
    indicators: list[str]
    recommendedActions: list[str]
    source: str  # "rules" or "llm"
