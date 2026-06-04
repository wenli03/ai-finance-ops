import os
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi_app.modules.invoice.models import Invoice, Expense

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


class InvoiceService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: str, filename: str) -> Invoice:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        invoice = Invoice(
            user_id=uuid.UUID(user_id),
            filename=filename,
            file_path="",
            status="uploading",
        )
        self.db.add(invoice)
        await self.db.commit()
        await self.db.refresh(invoice)
        return invoice

    async def update_file_path(self, invoice_id: str, file_path: str):
        invoice = await self.get_by_id(invoice_id)
        invoice.file_path = file_path
        invoice.status = "ocr_processing"
        await self.db.commit()

    async def update_ocr_result(self, invoice_id: str, ocr_text: str):
        invoice = await self.get_by_id(invoice_id)
        invoice.ocr_text = ocr_text
        invoice.status = "ai_extracting"
        await self.db.commit()

    async def update_ai_result(self, invoice_id: str, ai_result: dict):
        invoice = await self.get_by_id(invoice_id)
        invoice.ai_result = ai_result
        invoice.status = "pending_review"
        await self.db.commit()

    async def confirm(self, invoice_id: str, user_id: str, corrected: dict = None):
        invoice = await self.get_by_id(invoice_id)
        if corrected:
            invoice.ai_result = corrected
        ai = invoice.ai_result or {}
        expense = Expense(
            invoice_id=invoice.id,
            user_id=uuid.UUID(user_id),
            amount=ai.get("total_amount", 0),
            items=ai.get("items", []),
            status="pending_approval",
        )
        invoice.status = "pending_approval"
        self.db.add(expense)
        await self.db.commit()
        return expense

    async def approve(self, invoice_id: str, action: str, approver_id: str, comment: str = ""):
        invoice = await self.get_by_id(invoice_id)
        invoice.status = "approved" if action == "approved" else "rejected"
        await self.db.commit()

    async def get_by_id(self, invoice_id: str) -> Invoice:
        result = await self.db.execute(
            select(Invoice).where(Invoice.id == uuid.UUID(invoice_id))
        )
        return result.scalar_one_or_none()

    async def list_invoices(self, user_id: str = None, status: str = None, page: int = 1, page_size: int = 20):
        query = select(Invoice)
        if user_id:
            query = query.where(Invoice.user_id == uuid.UUID(user_id))
        if status:
            query = query.where(Invoice.status == status)
        subq = query.subquery()
        total_result = await self.db.execute(select(func.count()).select_from(subq))
        total = total_result.scalar() or 0
        query = query.order_by(Invoice.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(query)
        return result.scalars().all(), total
