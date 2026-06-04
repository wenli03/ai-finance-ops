import json
from fastapi_app.core.ai_engine import ai_engine

EXTRACT_CLAUSES = "Extract contract clauses. Output ONLY JSON: {\"parties\": [\"a\",\"b\"], \"contract_amount\": 0, \"start_date\": \"YYYY-MM-DD\", \"end_date\": \"YYYY-MM-DD\", \"payment_terms\": \"str\", \"breach_penalty\": \"str\", \"confidentiality\": \"str\", \"non_compete\": \"str\", \"termination\": \"str\"}. Null for missing."

RISK_PROMPT = "Analyze clause risk 0-10. Output JSON: {\"overall_risk\": 0-10, \"items\": [{\"clause\": \"str\", \"score\": 0-10, \"level\": \"low|medium|high\", \"suggestion\": \"str\"}]}"


async def extract_clauses(full_text: str) -> dict:
    return ai_engine.extract_json(EXTRACT_CLAUSES, full_text[:8000])


async def analyze_contract_risk(clauses: dict) -> dict:
    return ai_engine.extract_json(RISK_PROMPT, json.dumps(clauses, ensure_ascii=False))
