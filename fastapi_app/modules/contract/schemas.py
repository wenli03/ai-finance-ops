from pydantic import BaseModel, ConfigDict
from uuid import UUID


class ContractResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    filename: str
    status: str
    clauses: dict | None = None
    risk_score: float | None = None
    risk_analysis: dict | None = None


class ContractApprovalRequest(BaseModel):
    action: str
    comment: str = ""
