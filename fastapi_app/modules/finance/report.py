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
