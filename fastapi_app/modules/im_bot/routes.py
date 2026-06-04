from fastapi import APIRouter, Request, Body
from fastapi_app.modules.im_bot.service import BotService

router = APIRouter(prefix="/api/bot", tags=["bot"])
bot_service = BotService()


@router.post("/feishu/callback")
async def feishu_callback(request: Request):
    body = await request.json()
    challenge = body.get("challenge")
    if challenge:
        return {"challenge": challenge}
    msg = body.get("event", {}).get("text", "")
    result = bot_service.process_message(msg)
    return {"result": result}


@router.post("/notify/test")
async def test_notify(message: str = Body(..., embed=True)):
    result = bot_service.process_message(message)
    return {"message": message, "result": result}
