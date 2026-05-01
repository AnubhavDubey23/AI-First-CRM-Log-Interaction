import traceback
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from app.schemas.schemas import ChatMessage, ChatResponse
from app.agent.graph import run_agent

router = APIRouter(prefix="/chat", tags=["Chat Agent"])


@router.post("/", response_model=ChatResponse)
async def chat(payload: ChatMessage):
    try:
        result = await run_agent(payload.message)
        return ChatResponse(
            reply=result["reply"],
            interaction_data=result.get("interaction_data"),
            action=result.get("action"),
        )
    except Exception as e:
        error_detail = traceback.format_exc()
        print("CHAT ERROR:\n", error_detail)
        return JSONResponse(
            status_code=500,
            content={"detail": str(e)}
        )
