from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID


class ReconciliationRequest(BaseModel):
    source_a_id: str
    source_b_id: str


class ReconciliationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    status: str
    result: dict | None = None
    created_at: datetime


class ReportRequest(BaseModel):
    report_type: str
    period_start: str
    period_end: str
