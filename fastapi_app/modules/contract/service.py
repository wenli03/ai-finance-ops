import os
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi_app.modules.contract.models import Contract, Approval

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


class ContractService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, user_id: str, filename: str, file_path: str, full_text: str) -> Contract:
        c = Contract(user_id=uuid.UUID(user_id), filename=filename, file_path=file_path, full_text=full_text, status="parsing")
        self.db.add(c)
        await self.db.commit()
        await self.db.refresh(c)
        return c

    async def update_clauses(self, contract_id: str, clauses: dict):
        c = await self.get_by_id(contract_id)
        c.clauses = clauses
        c.status = "risk_analyzing"
        await self.db.commit()

    async def update_risk(self, contract_id: str, risk_analysis: dict):
        c = await self.get_by_id(contract_id)
        c.risk_analysis = risk_analysis
        c.risk_score = risk_analysis.get("overall_risk", 0)
        if c.risk_score < 3:
            c.status = "auto_approved"
        elif c.risk_score < 7:
            c.status = "pending_approval"
        else:
            c.status = "pending_legal"
        await self.db.commit()

    async def approve(self, contract_id: str, action: str, approver_id: str, comment: str = ""):
        c = await self.get_by_id(contract_id)
        c.status = "approved" if action == "approved" else "rejected"
        app = Approval(target_type="contract", target_id=c.id, approver_id=uuid.UUID(approver_id), status=action, comment=comment)
        self.db.add(app)
        await self.db.commit()

    async def get_by_id(self, contract_id: str) -> Contract:
        r = await self.db.execute(select(Contract).where(Contract.id == uuid.UUID(contract_id)))
        return r.scalar_one_or_none()

    async def list_contracts(self, status: str = None, page: int = 1, page_size: int = 20):
        query = select(Contract)
        if status:
            query = query.where(Contract.status == status)
        query = query.order_by(Contract.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        r = await self.db.execute(query)
        return r.scalars().all()
