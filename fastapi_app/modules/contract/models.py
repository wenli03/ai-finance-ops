import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from fastapi_app.core.database import Base


class Contract(Base):
    __tablename__ = "contracts"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    filename = Column(String(500))
    file_path = Column(String(1000))
    full_text = Column(Text)
    clauses = Column(JSONB)
    risk_score = Column(Float)
    risk_analysis = Column(JSONB)
    status = Column(String(50), default="uploaded")
    created_at = Column(DateTime, default=datetime.utcnow)


class Approval(Base):
    __tablename__ = "approvals"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    target_type = Column(String(50))
    target_id = Column(UUID(as_uuid=True))
    approver_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    status = Column(String(50), default="pending")
    comment = Column(String(1000))
    created_at = Column(DateTime, default=datetime.utcnow)
