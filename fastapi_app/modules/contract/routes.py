import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_app.core.database import get_db
from fastapi_app.modules.contract.service import ContractService, UPLOAD_DIR
from fastapi_app.modules.contract.risk_analyzer import extract_clauses, analyze_contract_risk
from fastapi_app.modules.contract.schemas import ContractApprovalRequest

router = APIRouter(prefix="/api/contract", tags=["contract"])


@router.post("/upload")
async def upload_contract(file: UploadFile = File(...), user_id: str = Form(...), db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    fp = os.path.join(UPLOAD_DIR, f"contract_{uuid.uuid4()}_{file.filename}")
    with open(fp, "wb") as f:
        f.write(await file.read())
    if fp.endswith(".docx"):
        import docx
        text = "\n".join([p.text for p in docx.Document(fp).paragraphs])
    elif fp.endswith(".txt"):
        with open(fp, "r", encoding="utf-8") as tf:
            text = tf.read()
    else:
        import pdfplumber
        with pdfplumber.open(fp) as pdf:
            text = "\n".join([p.extract_text() or "" for p in pdf.pages])
    c = await svc.create(user_id, file.filename, fp, text)
    clauses = await extract_clauses(text)
    await svc.update_clauses(str(c.id), clauses)
    risk = await analyze_contract_risk(clauses)
    await svc.update_risk(str(c.id), risk)
    return {"id": str(c.id), "status": c.status, "clauses": clauses, "risk_analysis": risk, "risk_score": c.risk_score}


@router.get("/{contract_id}")
async def get_contract(contract_id: str, db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    c = await svc.get_by_id(contract_id)
    if not c:
        return {"error": "not found"}
    return {"id": str(c.id), "filename": c.filename, "status": c.status, "clauses": c.clauses, "risk_score": c.risk_score, "risk_analysis": c.risk_analysis}


@router.post("/{contract_id}/approve")
async def approve_contract(contract_id: str, body: ContractApprovalRequest, db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    await svc.approve(contract_id, body.action, "00000000-0000-0000-0000-000000000001", body.comment)
    return {"status": body.action}


@router.get("/")
async def list_contracts(status: str = None, page: int = 1, db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    items = await svc.list_contracts(status=status, page=page)
    return {"items": [{"id": str(c.id), "filename": c.filename, "status": c.status, "risk_score": c.risk_score} for c in items]}
