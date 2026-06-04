import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_app.core.database import get_db
from fastapi_app.modules.invoice.service import InvoiceService, UPLOAD_DIR
from fastapi_app.modules.invoice.schemas import InvoiceConfirmRequest, InvoiceApprovalRequest
from fastapi_app.tasks.invoice_tasks import process_invoice_ocr

router = APIRouter(prefix="/api/invoice", tags=["invoice"])


@router.post("/upload")
async def upload_invoice(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = InvoiceService(db)
    invoice = await svc.create(user_id, file.filename)
    file_path = os.path.join(UPLOAD_DIR, f"{invoice.id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    await svc.update_file_path(str(invoice.id), file_path)
    process_invoice_ocr.delay(str(invoice.id), file_path)
    return {"id": str(invoice.id), "status": invoice.status}


@router.get("/{invoice_id}")
async def get_invoice(invoice_id: str, db: AsyncSession = Depends(get_db)):
    svc = InvoiceService(db)
    invoice = await svc.get_by_id(invoice_id)
    if not invoice:
        return {"error": "not found"}
    return {"id": str(invoice.id), "filename": invoice.filename, "status": invoice.status, "ocr_text": invoice.ocr_text, "ai_result": invoice.ai_result, "created_at": str(invoice.created_at)}


@router.post("/{invoice_id}/confirm")
async def confirm_invoice(invoice_id: str, body: InvoiceConfirmRequest, db: AsyncSession = Depends(get_db)):
    svc = InvoiceService(db)
    user_id = "00000000-0000-0000-0000-000000000001"  # demo user for MVP
    corrected = body.corrected_result.model_dump() if body.corrected_result else None
    expense = await svc.confirm(invoice_id, user_id, corrected)
    return {"id": str(expense.id), "status": expense.status}


@router.post("/{invoice_id}/approve")
async def approve_invoice(invoice_id: str, body: InvoiceApprovalRequest, db: AsyncSession = Depends(get_db)):
    svc = InvoiceService(db)
    await svc.approve(invoice_id, body.action, "00000000-0000-0000-0000-000000000001", body.comment)
    return {"status": body.action}


@router.get("/")
async def list_invoices(status: str = None, page: int = 1, page_size: int = 20, db: AsyncSession = Depends(get_db)):
    svc = InvoiceService(db)
    items, total = await svc.list_invoices(status=status, page=page, page_size=page_size)
    return {"items": [{"id": str(i.id), "filename": i.filename, "status": i.status, "created_at": str(i.created_at)} for i in items], "total": total, "page": page, "page_size": page_size}
