from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime


class InvoiceItem(BaseModel):
    name: str = ""
    quantity: float = 0
    unit_price: float = 0


class AIExtractResult(BaseModel):
    invoice_number: Optional[str] = None
    company_name: Optional[str] = None
    date: Optional[str] = None
    total_amount: Optional[float] = None
    tax_number: Optional[str] = None
    items: list[InvoiceItem] = []
    currency: str = "CNY"


class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    filename: str
    status: str
    ocr_text: Optional[str] = None
    ai_result: Optional[dict] = None
    created_at: datetime
    user_name: str = ""


class InvoiceConfirmRequest(BaseModel):
    corrected_result: Optional[AIExtractResult] = None


class InvoiceApprovalRequest(BaseModel):
    action: str
    comment: str = ""


class InvoiceListResponse(BaseModel):
    items: list[InvoiceResponse]
    total: int
    page: int
    page_size: int
