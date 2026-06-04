from fastapi_app.core.ai_engine import ai_engine


class BotService:
    def process_message(self, message: str) -> dict:
        intent = ai_engine.detect_intent(message)
        return self.route_intent(intent)

    def route_intent(self, intent: dict) -> dict:
        resp = {
            "query_invoice": {"type": "card", "title": "Invoice", "content": "Invoice details here"},
            "query_report": {"type": "card", "title": "Report", "content": "Report details here"},
            "query_contract": {"type": "card", "title": "Contract", "content": "Contract details here"},
            "approve": {"type": "action", "action": "approve"},
            "submit_expense": {"type": "form", "title": "Submit Expense"},
            "unknown": {"type": "text", "content": "Commands: invoice, report, contract, approve, expense"},
        }
        return resp.get(intent["intent"], resp["unknown"])
