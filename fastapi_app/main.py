from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse
from pathlib import Path

app = FastAPI(title="AI Finance Ops Platform")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

from fastapi_app.modules.invoice.routes import router as invoice_router
from fastapi_app.modules.finance.routes import router as finance_router
from fastapi_app.modules.contract.routes import router as contract_router
from fastapi_app.modules.im_bot.routes import router as bot_router

app.include_router(invoice_router)
app.include_router(finance_router)
app.include_router(contract_router)
app.include_router(bot_router)

FRONTEND_DIR = Path(__file__).parent.parent / "frontend" / "dist"


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# Serve React SPA: catch-all routes go to index.html
@app.get("/{full_path:path}")
async def serve_spa(full_path: str, request: Request):
    file_path = FRONTEND_DIR / full_path
    if "." in full_path and file_path.exists():
        return FileResponse(file_path)
    return FileResponse(FRONTEND_DIR / "index.html")
