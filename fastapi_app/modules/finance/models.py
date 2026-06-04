import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from fastapi_app.core.database import Base


class DataSource(Base):
    __tablename__ = "data_sources"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    name = Column(String(255))
    source_type = Column(String(50))
    file_path = Column(String(1000))
    uploaded_at = Column(DateTime, default=datetime.utcnow)


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    source_id = Column(UUID(as_uuid=True), ForeignKey("data_sources.id"))
    amount = Column(Float)
    trans_date = Column(DateTime)
    counterparty = Column(String(500))
    description = Column(String(1000))


class Reconciliation(Base):
    __tablename__ = "reconciliations"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    source_a_id = Column(UUID(as_uuid=True), ForeignKey("data_sources.id"))
    source_b_id = Column(UUID(as_uuid=True), ForeignKey("data_sources.id"))
    status = Column(String(50), default="pending")
    result = Column(JSONB)
    created_at = Column(DateTime, default=datetime.utcnow)


class ReconciliationMatch(Base):
    __tablename__ = "reconciliation_matches"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reconciliation_id = Column(UUID(as_uuid=True), ForeignKey("reconciliations.id"))
    trans_a_id = Column(UUID(as_uuid=True), ForeignKey("transactions.id"))
    trans_b_id = Column(UUID(as_uuid=True), ForeignKey("transactions.id"))
    is_match = Column(Boolean, default=False)
    confidence = Column(Float, default=0.0)


class Report(Base):
    __tablename__ = "reports"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    report_type = Column(String(50))
    file_path = Column(String(1000))
    period_start = Column(DateTime)
    period_end = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
