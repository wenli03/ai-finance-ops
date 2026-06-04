import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_app.core.database import get_db
from fastapi_app.modules.finance.service import FinanceService
from fastapi_app.modules.finance.schemas import ReconciliationRequest
from sqlalchemy import select
from fastapi_app.modules.finance.models import Reconciliation

router = APIRouter(prefix="/api/finance", tags=["finance"])
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


@router.post("/upload-source")
async def upload_source(file: UploadFile = File(...), name: str = Form(...), source_type: str = Form(...), user_id: str = Form(...), db: AsyncSession = Depends(get_db)):
    svc = FinanceService(db)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    fp = os.path.join(UPLOAD_DIR, f"source_{uuid.uuid4()}_{file.filename}")
    with open(fp, "wb") as f:
        f.write(await file.read())
    ds = await svc.ingest_file(user_id, name, source_type, fp)
    return {"id": str(ds.id), "name": ds.name}


@router.post("/reconcile")
async def reconcile(body: ReconciliationRequest, db: AsyncSession = Depends(get_db)):
    svc = FinanceService(db)
    rec = await svc.reconcile(body.source_a_id, body.source_b_id)
    return {"id": str(rec.id), "status": rec.status, "result": rec.result}


@router.get("/reconciliation/{rec_id}")
async def get_reconciliation(rec_id: str, db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(Reconciliation).where(Reconciliation.id == uuid.UUID(rec_id)))
    rec = r.scalar_one_or_none()
    if not rec:
        return {"error": "not found"}
    return {"id": str(rec.id), "status": rec.status, "result": rec.result}
