def build_feishu_card(title: str, content: str) -> dict:
    return {"config": {"wide_screen_mode": True}, "header": {"title": {"tag": "plain_text", "content": title}}, "elements": [{"tag": "div", "text": {"tag": "lark_md", "content": content}}]}


def build_invoice_card(invoice: dict) -> dict:
    ai = invoice.get("ai_result", {})
    text = f"**Status:** {invoice['status']}\n**Company:** {ai.get('company_name', 'N/A')}\n**Amount:** {ai.get('total_amount', 'N/A')}"
    return build_feishu_card(f"Invoice {invoice['id'][:8]}", text)
