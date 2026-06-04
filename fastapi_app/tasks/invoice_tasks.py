from fastapi_app.tasks.celery_app import celery_app
from fastapi_app.core.ocr_engine import ocr_engine
from fastapi_app.core.ai_engine import ai_engine

INVOICE_EXTRACT_PROMPT = """You are an invoice extraction expert. Output ONLY JSON:
{"invoice_number": "num", "company_name": "name", "date": "YYYY-MM-DD", "total_amount": 0, "tax_number": "num", "items": [{"name": "str", "quantity": 0, "unit_price": 0}], "currency": "CNY"}
Set null for missing fields."""


@celery_app.task
def process_invoice_ocr(invoice_id: str, file_path: str):
    text = ocr_engine.extract_text(file_path)
    process_invoice_ai.delay(invoice_id, text)
    return {"invoice_id": invoice_id, "status": "ocr_done"}


@celery_app.task
def process_invoice_ai(invoice_id: str, ocr_text: str):
    result = ai_engine.extract_json(INVOICE_EXTRACT_PROMPT, ocr_text)
    return {"invoice_id": invoice_id, "result": result}
