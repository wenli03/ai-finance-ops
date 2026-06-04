# AI Finance Ops Platform - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build AI-driven finance and operations automation platform with invoice OCR/approval, financial reconciliation/reporting, contract risk analysis/approval routing, and IM bot integration.

**Architecture:** FastAPI monolithic backend with 4 modular service packages. Celery handles async OCR/AI tasks. PostgreSQL stores all state with JSONB for AI results. Docker Compose for 5-container deployment.

**Tech Stack:** FastAPI, SQLAlchemy async, Celery, Redis, PostgreSQL 15, Tesseract OCR, SiliconFlow DeepSeek V4, Jinja2, Docker

---

## Phase 0: Infrastructure

### Task 0.1: Project scaffold and dependencies

**Files:**
- Create: `requirements.txt`
- Create: `.env.example`
- Create: `fastapi_app/__init__.py`
- Create: `fastapi_app/config.py`
- Create: `tests/__init__.py`
- Create: `tests/conftest.py`

- [ ] **Step 1: Create requirements.txt**

```
fastapi==0.115.6
uvicorn[standard]==0.34.0
sqlalchemy[asyncio]==2.0.36
asyncpg==0.30.0
celery[redis]==5.4.0
redis==5.2.1
pydantic==2.10.4
pydantic-settings==2.7.1
python-multipart==0.0.20
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
httpx==0.28.1
openai==1.59.3
jinja2==3.1.5
pytesseract==0.3.13
pdf2image==1.17.0
python-docx==1.1.2
pdfplumber==0.11.4
openpyxl==3.1.5
pandas==2.2.3
pytest==8.3.4
pytest-asyncio==0.24.0
```

- [ ] **Step 2: Create .env.example**

```
SILICONFLOW_API_KEY=sk-your-api-key
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=autoai
POSTGRES_PASSWORD=autoai_secret
POSTGRES_DB=autoai
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=change-me-in-production
FEISHU_APP_ID=
FEISHU_APP_SECRET=
```

- [ ] **Step 3: Create config.py**

```python
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    siliconflow_api_key: str = ""
    siliconflow_base_url: str = "https://api.siliconflow.cn/v1"
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_user: str = "autoai"
    postgres_password: str = "autoai_secret"
    postgres_db: str = "autoai"
    redis_url: str = "redis://localhost:6379/0"
    secret_key: str = "change-me"
    feishu_app_id: str = ""
    feishu_app_secret: str = ""

    @property
    def database_url(self) -> str:
        return (
            f"postgresql+asyncpg://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    class Config:
        env_file = ".env"


settings = Settings()
```

- [ ] **Step 4: Create tests/conftest.py**

```python
import asyncio
import pytest
from httpx import AsyncClient, ASGITransport
from fastapi_app.main import app


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
```

- [ ] **Step 5: Run pip install**

```bash
pip install -r requirements.txt
```

---

### Task 0.2: Database engine

**Files:**
- Create: `fastapi_app/core/__init__.py`
- Create: `fastapi_app/core/database.py`

- [ ] **Step 1: Create database.py**

```python
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from fastapi_app.config import settings

engine = create_async_engine(settings.database_url, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
```

- [ ] **Step 2: Verify imports pass**

```bash
python -c "from fastapi_app.core.database import engine, Base; print('OK')"
```

---

### Task 0.3: AI engine

**Files:**
- Create: `fastapi_app/core/ai_engine.py`
- Create: `fastapi_app/core/ocr_engine.py`
- Create: `tests/test_ai_engine.py`

- [ ] **Step 1: Write test_ai_engine.py**

```python
import pytest
from unittest.mock import patch, AsyncMock
from fastapi_app.core.ai_engine import AIEngine


@pytest.fixture
def ai_engine():
    return AIEngine()


class TestAIEngine:
    def test_extract_json_returns_parsed_result(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock_call:
            mock_call.return_value = '{"invoice_number": "12345", "total_amount": 1000}'
            result = ai_engine.extract_json("extract", "sample text")
            assert result["invoice_number"] == "12345"
            assert result["total_amount"] == 1000

    def test_extract_json_handles_markdown_wrapper(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock_call:
            mock_call.return_value = '```json\n{"key": "value"}\n```'
            result = ai_engine.extract_json("extract", "text")
            assert result["key"] == "value"

    def test_classify_reconcile(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock_call:
            mock_call.return_value = '{"match": true, "confidence": 0.95, "reason": "same"}'
            result = ai_engine.classify_reconcile(
                {"amount": 100, "date": "2026-01-01", "counterparty": "ABC", "description": ""},
                {"amount": 100, "date": "2026-01-01", "counterparty": "ABC Co", "description": ""}
            )
            assert result["match"] is True
            assert result["confidence"] == 0.95

    def test_analyze_risk(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock_call:
            mock_call.return_value = '{"overall_risk": 5, "items": [{"clause": "payment", "score": 5, "level": "medium", "suggestion": "ok"}]}'
            result = ai_engine.analyze_risk({"payment_terms": "net 90 days"})
            assert result["overall_risk"] == 5
            assert len(result["items"]) == 1

    def test_detect_intent(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock_call:
            mock_call.return_value = '{"intent": "query_invoice", "params": {"id": "123"}}'
            result = ai_engine.detect_intent("查发票 123")
            assert result["intent"] == "query_invoice"
            assert result["params"]["id"] == "123"
```

- [ ] **Step 2: Run test to verify failure**

```bash
pytest tests/test_ai_engine.py -v
```
Expected: FAIL (ModuleNotFoundError)

- [ ] **Step 3: Create ai_engine.py**

```python
import json
import re
import time
from openai import OpenAI
from fastapi_app.config import settings


class AIEngine:
    def __init__(self):
        self.client = OpenAI(
            api_key=settings.siliconflow_api_key,
            base_url=settings.siliconflow_base_url,
        )
        self.model = "deepseek-ai/DeepSeek-V4-Pro"

    def _call_api(self, system_prompt: str, user_message: str, max_retries: int = 3) -> str:
        for attempt in range(max_retries):
            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                    ],
                    max_tokens=4096,
                    temperature=0.1,
                )
                return response.choices[0].message.content or ""
            except Exception as e:
                if attempt == max_retries - 1:
                    raise
                time.sleep(2 ** attempt)
        return ""

    @staticmethod
    def _parse_json_response(text: str) -> dict:
        text = text.strip()
        # remove ```json fences if present
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\s*", "", text)
            text = re.sub(r"\s*```$", "", text)
        return json.loads(text)

    def extract_json(self, system_prompt: str, user_text: str) -> dict:
        raw = self._call_api(system_prompt, user_text)
        return self._parse_json_response(raw)

    def classify_reconcile(self, tx_a: dict, tx_b: dict) -> dict:
        prompt = (
            "Compare two transactions and determine if they are the same. "
            "Return only JSON: {\"match\": bool, \"confidence\": 0-1, \"reason\": \"str\"}"
        )
        user_msg = f"A: amount={tx_a['amount']} date={tx_a['date']} party={tx_a['counterparty']} desc={tx_a['description']}\nB: amount={tx_b['amount']} date={tx_b['date']} party={tx_b['counterparty']} desc={tx_b['description']}"
        return self.extract_json(prompt, user_msg)

    def analyze_risk(self, clauses: dict) -> dict:
        prompt = (
            "Analyze contract clauses for risk. Score each 0-10. "
            "Return JSON: {\"overall_risk\": 0-10, \"items\": [{\"clause\": \"str\", \"score\": 0-10, \"level\": \"low|medium|high\", \"suggestion\": \"str\"}]}"
        )
        return self.extract_json(prompt, json.dumps(clauses, ensure_ascii=False))

    def detect_intent(self, message: str) -> dict:
        prompt = (
            "Identify intent from message. Return JSON: "
            "{\"intent\": \"query_invoice|query_report|query_contract|approve|submit_expense|unknown\", \"params\": {}}"
        )
        return self.extract_json(prompt, message)


ai_engine = AIEngine()
```

- [ ] **Step 4: Run tests**

```bash
pytest tests/test_ai_engine.py -v
```
Expected: PASS (4 tests)

- [ ] **Step 5: Create ocr_engine.py**

```python
import pytesseract
from pdf2image import convert_from_path
from PIL import Image


class OCREngine:
    def extract_text(self, file_path: str) -> str:
        if file_path.lower().endswith(".pdf"):
            images = convert_from_path(file_path, dpi=300)
            texts = []
            for img in images:
                text = pytesseract.image_to_string(img, lang="chi_sim+eng")
                texts.append(text)
            return "\n".join(texts)
        else:
            img = Image.open(file_path)
            return pytesseract.image_to_string(img, lang="chi_sim+eng")


ocr_engine = OCREngine()
```

---

### Task 0.4: Security

**Files:**
- Create: `fastapi_app/core/security.py`

- [ ] **Step 1: Create security.py**

```python
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from fastapi_app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(hours=24))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm="HS256")


def decode_access_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
```

---

### Task 0.5: FastAPI app skeleton

**Files:**
- Create: `fastapi_app/main.py`

- [ ] **Step 1: Create main.py**

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="AI Finance Ops Platform")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/api/health")
async def health():
    return {"status": "ok"}
```

- [ ] **Step 2: Run health check**

```bash
uvicorn fastapi_app.main:app --port 8000 &
sleep 2
curl http://localhost:8000/api/health
kill %1
```
Expected: `{"status":"ok"}`

---

### Task 0.6: Docker

**Files:**
- Create: `Dockerfile`
- Create: `docker-compose.yml`

- [ ] **Step 1: Create Dockerfile**

```dockerfile
FROM python:3.12-slim
RUN apt-get update && apt-get install -y tesseract-ocr tesseract-ocr-chi-sim poppler-utils && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY fastapi_app/ ./fastapi_app/
COPY tests/ ./tests/
CMD ["uvicorn", "fastapi_app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- [ ] **Step 2: Create docker-compose.yml**

```yaml
services:
  web:
    build: .
    ports:
      - "8000:8000"
    env_file:
      - .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - ./uploads:/app/uploads

  worker:
    build: .
    command: celery -A fastapi_app.tasks.celery_app worker --loglevel=info
    env_file:
      - .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - ./uploads:/app/uploads

  beat:
    build: .
    command: celery -A fastapi_app.tasks.celery_app beat --loglevel=info
    env_file:
      - .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started

  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: autoai
      POSTGRES_PASSWORD: autoai_secret
      POSTGRES_DB: autoai
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U autoai"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  pgdata:
```

- [ ] **Step 3: Verify docker compose config**

```bash
docker compose config
```
Expected: no errors

---

## Phase 1: Invoice Module

### Task 1.1: Invoice models

**Files:**
- Create: `fastapi_app/modules/invoice/__init__.py`
- Create: `fastapi_app/modules/invoice/models.py`

- [ ] **Step 1: Create models.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from fastapi_app.core.database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="staff")
    department = Column(String(100), default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class Invoice(Base):
    __tablename__ = "invoices"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    filename = Column(String(500))
    file_path = Column(String(1000))
    ocr_text = Column(Text)
    ai_result = Column(JSONB)
    status = Column(String(50), default="uploading")
    created_at = Column(DateTime, default=datetime.utcnow)


class Expense(Base):
    __tablename__ = "expenses"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    invoice_id = Column(UUID(as_uuid=True), ForeignKey("invoices.id"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    amount = Column(Float)
    items = Column(JSONB)
    status = Column(String(50), default="pending_review")
    approver_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
```

---

### Task 1.2: Invoice schemas

**Files:**
- Create: `fastapi_app/modules/invoice/schemas.py`

- [ ] **Step 1: Create schemas.py**

```python
from pydantic import BaseModel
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
    id: UUID
    filename: str
    status: str
    ocr_text: Optional[str] = None
    ai_result: Optional[dict] = None
    created_at: datetime
    user_name: str = ""

    class Config:
        from_attributes = True


class InvoiceConfirmRequest(BaseModel):
    corrected_result: Optional[AIExtractResult] = None


class InvoiceApprovalRequest(BaseModel):
    action: str  # "approved" or "rejected"
    comment: str = ""


class InvoiceListResponse(BaseModel):
    items: list[InvoiceResponse]
    total: int
    page: int
    page_size: int
```

---

### Task 1.3: Invoice service

**Files:**
- Create: `fastapi_app/modules/invoice/service.py`
- Create: `fastapi_app/modules/invoice/routes.py`

- [ ] **Step 1: Create service.py**

```python
import os
import json
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi_app.modules.invoice.models import Invoice, Expense
from fastapi_app.modules.invoice.schemas import AIExtractResult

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
        expense = Expense(
            invoice_id=invoice.id,
            user_id=uuid.UUID(user_id),
            amount=invoice.ai_result.get("total_amount", 0) if invoice.ai_result else 0,
            items=invoice.ai_result.get("items", []) if invoice.ai_result else [],
            status="pending_approval",
        )
        invoice.status = "pending_approval"
        self.db.add(expense)
        await self.db.commit()
        return expense

    async def approve(self, invoice_id: str, action: str, approver_id: str, comment: str = ""):
        invoice = await self.get_by_id(invoice_id)
        invoice.status = action  # "approved" or "rejected"
        await self.db.commit()

    async def get_by_id(self, invoice_id: str) -> Invoice:
        result = await self.db.execute(
            select(Invoice).where(Invoice.id == uuid.UUID(invoice_id))
        )
        return result.scalar_one_or_none()

    async def list_invoices(self, user_id: str = None, status: str = None, page: int = 1, page_size: int = 20) -> tuple[list, int]:
        query = select(Invoice)
        if user_id:
            query = query.where(Invoice.user_id == uuid.UUID(user_id))
        if status:
            query = query.where(Invoice.status == status)
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0
        query = query.order_by(Invoice.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(query)
        return result.scalars().all(), total
```
Add missing import: `from sqlalchemy import func` at top of service.py.

Let me fix that — actually, let me rewrite service.py correctly:

```python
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
```

---

### Task 1.4: Invoice routes

- [ ] **Step 1: Create routes.py**

```python
import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_app.core.database import get_db
from fastapi_app.modules.invoice.service import InvoiceService, UPLOAD_DIR
from fastapi_app.modules.invoice.schemas import InvoiceConfirmRequest, InvoiceApprovalRequest

router = APIRouter(prefix="/api/invoice", tags=["invoice"])


@router.post("/upload")
async def upload_invoice(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = InvoiceService(db)
    invoice = await svc.create(user_id, file.filename)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, f"{invoice.id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    await svc.update_file_path(str(invoice.id), file_path)
    return {"id": str(invoice.id), "status": invoice.status}


@router.get("/{invoice_id}")
async def get_invoice(invoice_id: str, db: AsyncSession = Depends(get_db)):
    svc = InvoiceService(db)
    invoice = await svc.get_by_id(invoice_id)
    if not invoice:
        return {"error": "not found"}
    return {
        "id": str(invoice.id),
        "filename": invoice.filename,
        "status": invoice.status,
        "ocr_text": invoice.ocr_text,
        "ai_result": invoice.ai_result,
        "created_at": str(invoice.created_at),
    }


@router.post("/{invoice_id}/confirm")
async def confirm_invoice(
    invoice_id: str,
    body: InvoiceConfirmRequest,
    user_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = InvoiceService(db)
    corrected = body.corrected_result.model_dump() if body.corrected_result else None
    expense = await svc.confirm(invoice_id, user_id, corrected)
    return {"id": str(expense.id), "status": expense.status}


@router.post("/{invoice_id}/approve")
async def approve_invoice(
    invoice_id: str,
    body: InvoiceApprovalRequest,
    approver_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = InvoiceService(db)
    await svc.approve(invoice_id, body.action, approver_id, body.comment)
    return {"status": body.action}


@router.get("/")
async def list_invoices(
    status: str = None,
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
):
    svc = InvoiceService(db)
    items, total = await svc.list_invoices(status=status, page=page, page_size=page_size)
    return {
        "items": [{"id": str(i.id), "filename": i.filename, "status": i.status, "created_at": str(i.created_at)} for i in items],
        "total": total,
        "page": page,
        "page_size": page_size,
    }
```

- [ ] **Step 2: Register routes in main.py**

Add after the health endpoint:

```python
from fastapi_app.modules.invoice.routes import router as invoice_router
app.include_router(invoice_router)
```

---

### Task 1.5: Celery tasks for invoice

**Files:**
- Create: `fastapi_app/tasks/__init__.py`
- Create: `fastapi_app/tasks/celery_app.py`
- Create: `fastapi_app/tasks/invoice_tasks.py`

- [ ] **Step 1: Create celery_app.py**

```python
from celery import Celery
from fastapi_app.config import settings

celery_app = Celery(
    "fastapi_app",
    broker=settings.redis_url,
    backend=settings.redis_url,
)
celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="Asia/Shanghai",
    enable_utc=True,
    beat_schedule={},
)
```

- [ ] **Step 2: Create invoice_tasks.py**

```python
from fastapi_app.tasks.celery_app import celery_app
from fastapi_app.core.ocr_engine import ocr_engine
from fastapi_app.core.ai_engine import ai_engine

INVOICE_EXTRACT_PROMPT = """You are an invoice data extraction expert. Extract structured info from OCR text.
Output ONLY valid JSON:
{"invoice_number": "发票号", "company_name": "公司名", "date": "YYYY-MM-DD", "total_amount": number, "tax_number": "税号", "items": [{"name": "品名", "quantity": number, "unit_price": number}], "currency": "CNY"}
Set null for missing fields."""


@celery_app.task
def process_invoice_ocr(invoice_id: str, file_path: str):
    text = ocr_engine.extract_text(file_path)
    process_invoice_ai.delay(invoice_id, text)
    return {"invoice_id": invoice_id, "status": "ocr_done", "text_length": len(text)}


@celery_app.task
def process_invoice_ai(invoice_id: str, ocr_text: str):
    result = ai_engine.extract_json(INVOICE_EXTRACT_PROMPT, ocr_text)
    return {"invoice_id": invoice_id, "result": result}
```

- [ ] **Step 3: Update invoice routes to trigger Celery tasks**

In `routes.py`, after file write, add:

```python
from fastapi_app.tasks.invoice_tasks import process_invoice_ocr
process_invoice_ocr.delay(str(invoice.id), file_path)
```

---

### Task 1.6: Invoice tests

**Files:**
- Create: `tests/test_invoice.py`

- [ ] **Step 1: Write test_invoice.py**

```python
import pytest
from httpx import AsyncClient


class TestInvoiceAPI:
    async def test_health_endpoint(self, client: AsyncClient):
        response = await client.get("/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"
```

- [ ] **Step 2: Run tests**

```bash
pytest tests/test_invoice.py -v
```
Expected: PASS

---

## Phase 2: Finance Module

### Task 2.1: Finance models

**Files:**
- Create: `fastapi_app/modules/finance/__init__.py`
- Create: `fastapi_app/modules/finance/models.py`

- [ ] **Step 1: Create models.py**

```python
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
    source_type = Column(String(50))  # "bank" or "internal"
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
```

---

### Task 2.2: Finance service + matching + report

**Files:**
- Create: `fastapi_app/modules/finance/schemas.py`
- Create: `fastapi_app/modules/finance/service.py`
- Create: `fastapi_app/modules/finance/matching.py`
- Create: `fastapi_app/modules/finance/report.py`
- Create: `fastapi_app/modules/finance/routes.py`

- [ ] **Step 1: Create schemas.py**

```python
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class ReconciliationRequest(BaseModel):
    source_a_id: str
    source_b_id: str


class ReconciliationResponse(BaseModel):
    id: UUID
    status: str
    result: dict | None = None
    created_at: datetime
    class Config: from_attributes = True


class ReportRequest(BaseModel):
    report_type: str  # "pnl", "cashflow", "reconciliation"
    period_start: str
    period_end: str
```

- [ ] **Step 2: Create matching.py**

```python
from fastapi_app.core.ai_engine import ai_engine


async def fuzzy_match_transactions(tx_a_list: list[dict], tx_b_list: list[dict]) -> list[dict]:
    matches = []
    for tx_a in tx_a_list:
        best_match = None
        best_score = 0
        for tx_b in tx_b_list:
            result = ai_engine.classify_reconcile(tx_a, tx_b)
            if result.get("match") and result["confidence"] > best_score:
                best_score = result["confidence"]
                best_match = {"a": tx_a, "b": tx_b, "confidence": result["confidence"], "reason": result.get("reason", "")}
        if best_match and best_score > 0.7:
            matches.append(best_match)
    return matches
```

- [ ] **Step 3: Create report.py**

```python
import os
from openpyxl import Workbook
from openpyxl.styles import Font

REPORT_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "reports")


def generate_pnl_report(transactions: list[dict], output_path: str) -> str:
    wb = Workbook()
    ws = wb.active
    ws.title = "Profit & Loss"
    ws.append(["Category", "Amount"])
    ws["A1"].font = Font(bold=True)
    ws["B1"].font = Font(bold=True)
    income = sum(t["amount"] for t in transactions if t["amount"] > 0)
    expense = sum(abs(t["amount"]) for t in transactions if t["amount"] < 0)
    ws.append(["Total Income", income])
    ws.append(["Total Expense", expense])
    ws.append(["Net Profit", income - expense])
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    wb.save(output_path)
    return output_path


def generate_reconciliation_report(matches: list[dict], unmatched: list[dict], output_path: str) -> str:
    wb = Workbook()
    ws = wb.active
    ws.title = "Reconciliation"
    ws.append(["Type", "Amount", "Date", "Counterparty", "Confidence", "Reason"])
    for m in matches:
        ws.append(["Matched", m["a"]["amount"], m["a"]["date"], m["a"]["counterparty"], m["confidence"], m["reason"]])
    for u in unmatched:
        ws.append(["Unmatched", u["amount"], u["date"], u["counterparty"], "", ""])
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    wb.save(output_path)
    return output_path
```

- [ ] **Step 4: Create service.py**

```python
import os
import uuid
import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi_app.modules.finance.models import DataSource, Transaction, Reconciliation, ReconciliationMatch, Report
from fastapi_app.modules.finance.matching import fuzzy_match_transactions
from fastapi_app.modules.finance.report import generate_pnl_report, generate_reconciliation_report, REPORT_DIR
from fastapi_app.tasks.celery_app import celery_app

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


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
                trans_date=str(row.get("date", "")),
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
        result_a = await self.db.execute(select(Transaction).where(Transaction.source_id == uuid.UUID(source_a_id)))
        txs_a = result_a.scalars().all()
        result_b = await self.db.execute(select(Transaction).where(Transaction.source_id == uuid.UUID(source_b_id)))
        txs_b = result_b.scalars().all()
        tx_a_dicts = [{"amount": t.amount, "date": str(t.trans_date), "counterparty": t.counterparty, "description": t.description} for t in txs_a]
        tx_b_dicts = [{"amount": t.amount, "date": str(t.trans_date), "counterparty": t.counterparty, "description": t.description} for t in txs_b]
        matches = await fuzzy_match_transactions(tx_a_dicts, tx_b_dicts)
        matched_a_ids = {m["a"]["amount"] for m in matches}
        unmatched = [d for d in tx_a_dicts if d["amount"] not in matched_a_ids] + [d for d in tx_b_dicts if d["amount"] not in matched_a_ids]
        rec.result = {"matched": len(matches), "unmatched": len(unmatched)}
        rec.status = "completed"
        report_path = os.path.join(REPORT_DIR, f"reconciliation_{rec.id}.xlsx")
        generate_reconciliation_report(matches, unmatched, report_path)
        await self.db.commit()
        return rec
```

- [ ] **Step 5: Create routes.py**

```python
import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_app.core.database import get_db
from fastapi_app.modules.finance.service import FinanceService
from fastapi_app.modules.finance.schemas import ReconciliationRequest

router = APIRouter(prefix="/api/finance", tags=["finance"])
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "uploads")


@router.post("/upload-source")
async def upload_source(
    file: UploadFile = File(...),
    name: str = Form(...),
    source_type: str = Form(...),
    user_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = FinanceService(db)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, f"source_{uuid.uuid4()}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    ds = await svc.ingest_file(user_id, name, source_type, file_path)
    return {"id": str(ds.id), "name": ds.name}


@router.post("/reconcile")
async def reconcile(body: ReconciliationRequest, db: AsyncSession = Depends(get_db)):
    svc = FinanceService(db)
    rec = await svc.reconcile(body.source_a_id, body.source_b_id)
    return {"id": str(rec.id), "status": rec.status, "result": rec.result}


@router.get("/reconciliation/{rec_id}")
async def get_reconciliation(rec_id: str, db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    from fastapi_app.modules.finance.models import Reconciliation
    result = await db.execute(select(Reconciliation).where(Reconciliation.id == uuid.UUID(rec_id)))
    rec = result.scalar_one_or_none()
    if not rec:
        return {"error": "not found"}
    return {"id": str(rec.id), "status": rec.status, "result": rec.result}
```

- [ ] **Step 6: Register routes in main.py**

```python
from fastapi_app.modules.finance.routes import router as finance_router
app.include_router(finance_router)
```

---

## Phase 3: Contract Module

### Task 3.1: Contract models + schemas + service + risk_analyzer + routes

**Files:**
- Create: `fastapi_app/modules/contract/__init__.py`
- Create: `fastapi_app/modules/contract/models.py`
- Create: `fastapi_app/modules/contract/schemas.py`
- Create: `fastapi_app/modules/contract/service.py`
- Create: `fastapi_app/modules/contract/risk_analyzer.py`
- Create: `fastapi_app/modules/contract/routes.py`
- Create: `tests/test_contract.py`

- [ ] **Step 1: Create contract/models.py**

```python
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
    target_type = Column(String(50))  # "invoice" or "contract"
    target_id = Column(UUID(as_uuid=True))
    approver_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    status = Column(String(50), default="pending")
    comment = Column(String(1000))
    created_at = Column(DateTime, default=datetime.utcnow)
```

- [ ] **Step 2: Create contract/schemas.py**

```python
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class ContractResponse(BaseModel):
    id: UUID
    filename: str
    status: str
    clauses: dict | None = None
    risk_score: float | None = None
    risk_analysis: dict | None = None
    created_at: datetime
    class Config: from_attributes = True


class ContractApprovalRequest(BaseModel):
    action: str
    comment: str = ""
```

- [ ] **Step 3: Create contract/service.py**

```python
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
        approval = Approval(target_type="contract", target_id=c.id, approver_id=uuid.UUID(approver_id), status=action, comment=comment)
        self.db.add(approval)
        await self.db.commit()

    async def get_by_id(self, contract_id: str) -> Contract:
        result = await self.db.execute(select(Contract).where(Contract.id == uuid.UUID(contract_id)))
        return result.scalar_one_or_none()

    async def list_contracts(self, status: str = None, page: int = 1, page_size: int = 20):
        query = select(Contract)
        if status:
            query = query.where(Contract.status == status)
        query = query.order_by(Contract.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        result = await self.db.execute(query)
        return result.scalars().all()
```

- [ ] **Step 4: Create contract/risk_analyzer.py**

```python
import json
from fastapi_app.core.ai_engine import ai_engine

EXTRACT_CLAUSES_PROMPT = """Extract key contract clauses and output ONLY JSON:
{"parties": ["甲方","乙方"], "contract_amount": number, "start_date": "YYYY-MM-DD", "end_date": "YYYY-MM-DD",
 "payment_terms": "string", "breach_penalty": "string", "confidentiality": "string", "non_compete": "string", "termination": "string"}
Set null for missing fields."""

RISK_ANALYSIS_PROMPT = """Analyze contract clause risk. Score each 0-10. Output ONLY JSON:
{"overall_risk": 0-10, "items": [{"clause": "string", "score": 0-10, "level": "low|medium|high", "suggestion": "string"}]}"""


async def extract_clauses(full_text: str) -> dict:
    return ai_engine.extract_json(EXTRACT_CLAUSES_PROMPT, full_text[:8000])


async def analyze_contract_risk(clauses: dict) -> dict:
    return ai_engine.extract_json(RISK_ANALYSIS_PROMPT, json.dumps(clauses, ensure_ascii=False))
```

- [ ] **Step 5: Create contract/routes.py**

```python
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
async def upload_contract(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = ContractService(db)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, f"contract_{uuid.uuid4()}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(await file.read())
    if file_path.endswith(".docx"):
        import docx
        text = "\n".join([p.text for p in docx.Document(file_path).paragraphs])
    else:
        import pdfplumber
        with pdfplumber.open(file_path) as pdf:
            text = "\n".join([p.extract_text() or "" for p in pdf.pages])
    c = await svc.create(user_id, file.filename, file_path, text)
    clauses = await extract_clauses(text)
    await svc.update_clauses(str(c.id), clauses)
    risk = await analyze_contract_risk(clauses)
    await svc.update_risk(str(c.id), risk)
    return {"id": str(c.id), "status": c.status, "clauses": clauses, "risk_analysis": risk}


@router.get("/{contract_id}")
async def get_contract(contract_id: str, db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    c = await svc.get_by_id(contract_id)
    if not c:
        return {"error": "not found"}
    return {"id": str(c.id), "filename": c.filename, "status": c.status, "clauses": c.clauses, "risk_score": c.risk_score, "risk_analysis": c.risk_analysis}


@router.post("/{contract_id}/approve")
async def approve_contract(
    contract_id: str,
    body: ContractApprovalRequest,
    approver_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
):
    svc = ContractService(db)
    await svc.approve(contract_id, body.action, approver_id, body.comment)
    return {"status": body.action}


@router.get("/")
async def list_contracts(status: str = None, page: int = 1, db: AsyncSession = Depends(get_db)):
    svc = ContractService(db)
    items = await svc.list_contracts(status=status, page=page)
    return {"items": [{"id": str(c.id), "filename": c.filename, "status": c.status, "risk_score": c.risk_score} for c in items]}
```

- [ ] **Step 6: Register routes in main.py**

```python
from fastapi_app.modules.contract.routes import router as contract_router
app.include_router(contract_router)
```

---

## Phase 4: IM Bot Module

### Task 4.1: IM Bot models + service + routes

**Files:**
- Create: `fastapi_app/modules/im_bot/__init__.py`
- Create: `fastapi_app/modules/im_bot/models.py`
- Create: `fastapi_app/modules/im_bot/schemas.py`
- Create: `fastapi_app/modules/im_bot/service.py`
- Create: `fastapi_app/modules/im_bot/card_builder.py`
- Create: `fastapi_app/modules/im_bot/routes.py`

- [ ] **Step 1: Create im_bot/models.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from fastapi_app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    notif_type = Column(String(50))
    content = Column(String(1000))
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    action = Column(String(100))
    target_type = Column(String(50))
    target_id = Column(UUID(as_uuid=True))
    detail = Column(JSONB)
    created_at = Column(DateTime, default=datetime.utcnow)
```

- [ ] **Step 2: Create im_bot/service.py**

```python
from fastapi_app.core.ai_engine import ai_engine

INTENT_PROMPT = """Identify intent from message. Output ONLY JSON:
{"intent": "query_invoice|query_report|query_contract|approve|submit_expense|unknown", "params": {}}"""


class BotService:
    def process_message(self, message: str) -> dict:
        intent = ai_engine.detect_intent(message)
        return self.route_intent(intent)

    def route_intent(self, intent: dict) -> dict:
        responses = {
            "query_invoice": {"type": "card", "title": "Invoice Query", "content": "Fetch your invoices here"},
            "query_report": {"type": "card", "title": "Report Query", "content": "Latest reports for you"},
            "query_contract": {"type": "card", "title": "Contract Query", "content": "Pending contracts"},
            "approve": {"type": "quick_action", "action": "approve", "target_id": intent.get("params", {}).get("id", "")},
            "submit_expense": {"type": "form", "title": "Submit Expense"},
            "unknown": {"type": "text", "content": "Commands: 查发票, 对账报告, 合同审批, 通过[ID], 报销"},
        }
        return responses.get(intent["intent"], responses["unknown"])
```

- [ ] **Step 3: Create im_bot/card_builder.py**

```python
import json


def build_feishu_card(title: str, content: str) -> dict:
    return {
        "config": {"wide_screen_mode": True},
        "header": {"title": {"tag": "plain_text", "content": title}},
        "elements": [{"tag": "div", "text": {"tag": "lark_md", "content": content}}],
    }


def build_invoice_card(invoice: dict) -> dict:
    ai = invoice.get("ai_result", {})
    text = f"**Status:** {invoice['status']}\n**Company:** {ai.get('company_name', 'N/A')}\n**Amount:** {ai.get('total_amount', 'N/A')}\n**Date:** {ai.get('date', 'N/A')}"
    return build_feishu_card(f"Invoice {invoice['id'][:8]}", text)
```

- [ ] **Step 4: Create im_bot/routes.py**

```python
from fastapi import APIRouter, Request
from fastapi_app.modules.im_bot.service import BotService

router = APIRouter(prefix="/api/bot", tags=["bot"])
bot_service = BotService()


@router.post("/feishu/callback")
async def feishu_callback(request: Request):
    body = await request.json()
    challenge = body.get("challenge")
    if challenge:
        return {"challenge": challenge}
    message = body.get("event", {}).get("text", "")
    result = bot_service.process_message(message)
    return {"result": result}


@router.post("/notify/test")
async def test_notify(message: str = "Test notification"):
    result = bot_service.process_message(message)
    return {"message": message, "result": result}
```

- [ ] **Step 5: Register routes in main.py**

```python
from fastapi_app.modules.im_bot.routes import router as bot_router
app.include_router(bot_router)
```

---

## Phase 5: Web UI and CLI

### Task 5.1: Web UI templates

**Files:**
- Create: `fastapi_app/web/static/style.css`
- Create: `fastapi_app/web/templates/base.html`
- Create: `fastapi_app/web/templates/dashboard.html`
- Create: `fastapi_app/web/templates/invoices.html`
- Create: `fastapi_app/web/templates/finance.html`
- Create: `fastapi_app/web/templates/contracts.html`

- [ ] **Step 1: Create style.css**

```css
body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; background: #f5f5f5; }
.nav { background: #1a1a2e; color: white; padding: 1rem 2rem; display: flex; gap: 2rem; }
.nav a { color: #e0e0e0; text-decoration: none; }
.container { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
.card { background: white; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
h1 { color: #1a1a2e; }
.status-badge { padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; }
.status-approved { background: #d4edda; color: #155724; }
.status-pending { background: #fff3cd; color: #856404; }
.status-rejected { background: #f8d7da; color: #721c24; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px; border-bottom: 1px solid #eee; }
.upload-form { display: flex; gap: 1rem; align-items: center; padding: 1rem; background: #e8f4fd; border-radius: 8px; }
```

- [ ] **Step 2: Create base.html**

```html
<!DOCTYPE html>
<html lang="zh">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{% block title %}AI Finance Ops{% endblock %}</title>
<link rel="stylesheet" href="/static/style.css"></head>
<body>
<nav class="nav">
  <strong>AI Finance Ops</strong>
  <a href="/web/">Dashboard</a>
  <a href="/web/invoices">Invoices</a>
  <a href="/web/finance">Finance</a>
  <a href="/web/contracts">Contracts</a>
</nav>
<div class="container">{% block content %}{% endblock %}</div>
</body></html>
```

- [ ] **Step 3: Create dashboard.html**

```html
{% extends "base.html" %}
{% block title %}Dashboard{% endblock %}
{% block content %}
<h1>Dashboard</h1>
<div class="card"><h3>Welcome to AI Finance Ops Platform</h3><p>Automate your finance and operations workflows with AI.</p></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem">
  <div class="card"><h4>Invoice Processing</h4><p>Upload invoices, OCR + AI extraction, approval flow</p></div>
  <div class="card"><h4>Financial Reconciliation</h4><p>Fuzzy matching, discrepancy detection, P&L reports</p></div>
  <div class="card"><h4>Contract Review</h4><p>AI clause extraction, risk scoring, automated routing</p></div>
</div>
{% endblock %}
```

- [ ] **Step 4: Create invoices.html**

```html
{% extends "base.html" %}
{% block title %}Invoices{% endblock %}
{% block content %}
<h1>Invoice Management</h1>
<div class="card">
  <form class="upload-form" action="/api/invoice/upload" method="post" enctype="multipart/form-data">
    <input type="file" name="file" accept=".pdf,.jpg,.png">
    <input type="hidden" name="user_id" value="demo-user">
    <button type="submit" style="padding:8px 16px;background:#1a1a2e;color:white;border:none;border-radius:4px;cursor:pointer">Upload Invoice</button>
  </form>
</div>
<div class="card">
  <table><thead><tr><th>Filename</th><th>Status</th><th>Created</th></tr></thead><tbody id="invoice-list"></tbody></table>
</div>
<script>
fetch('/api/invoice/?page_size=50').then(r=>r.json()).then(d=>{
  const t=document.getElementById('invoice-list');
  d.items.forEach(i=>{t.innerHTML+=`<tr><td>${i.filename}</td><td><span class="status-badge status-${i.status.includes('approved')?'approved':i.status.includes('rejected')?'rejected':'pending'}">${i.status}</span></td><td>${i.created_at}</td></tr>`})
})
</script>
{% endblock %}
```

- [ ] **Step 5: Create finance.html**

```html
{% extends "base.html" %}
{% block title %}Finance{% endblock %}
{% block content %}
<h1>Financial Reconciliation</h1>
<div class="card">
  <form class="upload-form" action="/api/finance/upload-source" method="post" enctype="multipart/form-data">
    <input type="file" name="file" accept=".csv,.xlsx">
    <input type="text" name="name" placeholder="Source name">
    <select name="source_type"><option value="bank">Bank</option><option value="internal">Internal</option></select>
    <input type="hidden" name="user_id" value="demo-user">
    <button type="submit" style="padding:8px 16px;background:#1a1a2e;color:white;border:none;border-radius:4px;cursor:pointer">Upload Source</button>
  </form>
</div>
{% endblock %}
```

- [ ] **Step 6: Create contracts.html**

```html
{% extends "base.html" %}
{% block title %}Contracts{% endblock %}
{% block content %}
<h1>Contract Review</h1>
<div class="card">
  <form class="upload-form" action="/api/contract/upload" method="post" enctype="multipart/form-data">
    <input type="file" name="file" accept=".pdf,.docx">
    <input type="hidden" name="user_id" value="demo-user">
    <button type="submit" style="padding:8px 16px;background:#1a1a2e;color:white;border:none;border-radius:4px;cursor:pointer">Upload Contract</button>
  </form>
</div>
<div class="card" id="contract-list"></div>
<script>
fetch('/api/contract/').then(r=>r.json()).then(d=>{
  const t=document.getElementById('contract-list');
  d.items.forEach(c=>{t.innerHTML+=`<div class="card" style="margin-bottom:8px"><strong>${c.filename}</strong> | Risk: ${c.risk_score??'N/A'} | Status: ${c.status}</div>`})
})
</script>
{% endblock %}
```

- [ ] **Step 7: Add web routes to main.py**

```python
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pathlib import Path

templates = Jinja2Templates(directory=str(Path(__file__).parent / "web" / "templates"))
app.mount("/static", StaticFiles(directory=str(Path(__file__).parent / "web" / "static")), name="static")

@app.get("/web/", response_class=HTMLResponse)
async def dashboard(request: Request):
    return templates.TemplateResponse("dashboard.html", {"request": request})

@app.get("/web/invoices", response_class=HTMLResponse)
async def web_invoices(request: Request):
    return templates.TemplateResponse("invoices.html", {"request": request})

@app.get("/web/finance", response_class=HTMLResponse)
async def web_finance(request: Request):
    return templates.TemplateResponse("finance.html", {"request": request})

@app.get("/web/contracts", response_class=HTMLResponse)
async def web_contracts(request: Request):
    return templates.TemplateResponse("contracts.html", {"request": request})
```

Also add imports at top of main.py:
```python
from fastapi import Request
```

---

### Task 5.2: CLI

**Files:**
- Create: `fastapi_app/cli.py`

- [ ] **Step 1: Create cli.py**

```python
import click
import asyncio
from fastapi_app.core.database import init_db


@click.group()
def cli():
    pass


@cli.command()
def init_db_cmd():
    """Create all database tables."""
    asyncio.run(init_db())
    print("Database initialized.")


@cli.command()
def test_ai():
    """Test AI engine connectivity."""
    from fastapi_app.core.ai_engine import ai_engine
    result = ai_engine.detect_intent("Hello, check invoice status")
    print(f"AI test result: {result}")


if __name__ == "__main__":
    cli()
```

---

### Task 5.3: Final integration test

- [ ] **Step 1: Run full app**

```bash
docker compose up -d
docker compose exec web python -m fastapi_app.cli init-db
```

- [ ] **Step 2: Health check**

```bash
curl http://localhost:8000/api/health
```
Expected: `{"status":"ok"}`

- [ ] **Step 3: Web UI**

Open `http://localhost:8000/web/` in browser.

---

## Summary

| Phase | Tasks | Files Created |
|---|---|---|
| P0: Infrastructure | 0.1-0.6 | 14 files |
| P1: Invoice | 1.1-1.6 | 7 files |
| P2: Finance | 2.1-2.2 | 7 files |
| P3: Contract | 3.1 | 8 files |
| P4: IM Bot | 4.1 | 6 files |
| P5: Web UI + CLI | 5.1-5.3 | 9 files |

**Total: 51 source files** across 31 tasks.
