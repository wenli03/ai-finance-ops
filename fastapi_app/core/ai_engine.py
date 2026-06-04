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
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\s*", "", text)
            text = re.sub(r"\s*```$", "", text)
        return json.loads(text)

    def extract_json(self, system_prompt: str, user_text: str) -> dict:
        raw = self._call_api(system_prompt, user_text)
        return self._parse_json_response(raw)

    def classify_reconcile(self, tx_a: dict, tx_b: dict) -> dict:
        prompt = (
            "Compare two transactions. Return only JSON: "
            "{\"match\": bool, \"confidence\": 0-1, \"reason\": \"str\"}"
        )
        msg = f"A: amt={tx_a['amount']} date={tx_a['date']} party={tx_a['counterparty']} desc={tx_a['description']}\nB: amt={tx_b['amount']} date={tx_b['date']} party={tx_b['counterparty']} desc={tx_b['description']}"
        return self.extract_json(prompt, msg)

    def analyze_risk(self, clauses: dict) -> dict:
        prompt = (
            "Analyze contract clause risk. Score each 0-10. Return JSON: "
            "{\"overall_risk\": 0-10, \"items\": [{\"clause\": \"str\", \"score\": 0-10, \"level\": \"low|medium|high\", \"suggestion\": \"str\"}]}"
        )
        return self.extract_json(prompt, json.dumps(clauses, ensure_ascii=False))

    def detect_intent(self, message: str) -> dict:
        prompt = (
            "Identify intent from message. Return JSON: "
            "{\"intent\": \"query_invoice|query_report|query_contract|approve|submit_expense|unknown\", \"params\": {}}"
        )
        return self.extract_json(prompt, message)


ai_engine = AIEngine()