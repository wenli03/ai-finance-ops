import os
import uuid
import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
from fastapi_app.modules.finance.models import DataSource, Transaction, Reconciliation, Report
from fastapi_app.modules.finance.matching import fuzzy_match_transactions
from fastapi_app.modules.finance.report import generate_pnl_report, generate_reconciliation_report, REPORT_DIR

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


def _parse_date(val) -> datetime:
    if isinstance(val, datetime):
        return val
    s = str(val).strip()
    for fmt in ["%Y-%m-%d", "%Y/%m/%d", "%m/%d/%Y"]:
        try:
            return datetime.strptime(s[:10], fmt)
        except ValueError:
            continue
    return datetime.utcnow()


class FinanceService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def ingest_file(self, user_id: str, name: str, source_type: str, file_path: str) -> DataSource:
        ds = DataSource(user_id=uuid.UUID(user_id), name=name, source_type=source_type, file_path=file_path)
        self.db.add(ds)
        await self.db.commit()
        await self.db.refresh(ds)
        df = pd.read_excel(file_path) if file_path.endswith(".xlsx") else pd.read_csv(file_path)
        for _, row in df.iterrows():
            tx = Transaction(
                source_id=ds.id,
                amount=float(row.get("amount", 0)),
                trans_date=_parse_date(row.get("date", "")),
                counterparty=str(row.get("counterparty", "")),
                description=str(row.get("description", "")),
            )
            self.db.add(tx)
        await self.db.commit()
        return ds

    async def reconcile(self, source_a_id: str, source_b_id: str) -> Reconciliation:
        rec = Reconciliation(source_a_id=uuid.UUID(source_a_id), source_b_id=uuid.UUID(source_b_id), status="processing")
        self.db.add(rec)
        await self.db.commit()
        await self.db.refresh(rec)
        ra = await self.db.execute(select(Transaction).where(Transaction.source_id == uuid.UUID(source_a_id)))
        txs_a = ra.scalars().all()
        rb = await self.db.execute(select(Transaction).where(Transaction.source_id == uuid.UUID(source_b_id)))
        txs_b = rb.scalars().all()
        ta = [{"amount": t.amount, "date": str(t.trans_date), "counterparty": t.counterparty, "description": t.description} for t in txs_a]
        tb = [{"amount": t.amount, "date": str(t.trans_date), "counterparty": t.counterparty, "description": t.description} for t in txs_b]
        matches = await fuzzy_match_transactions(ta, tb)
        matched_as = {m["a"]["amount"] for m in matches}
        unmatched = [d for d in ta if d["amount"] not in matched_as] + [d for d in tb if d["amount"] not in matched_as]
        rec.result = {"matched": len(matches), "unmatched": len(unmatched)}
        rec.status = "completed"
        rpath = os.path.join(REPORT_DIR, f"reconciliation_{rec.id}.xlsx")
        generate_reconciliation_report(matches, unmatched, rpath)
        await self.db.commit()
        return rec
