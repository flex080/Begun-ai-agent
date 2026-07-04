from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None
    stream: bool = True


class ChatResponse(BaseModel):
    conversation_id: str
    message: str
    status: str


class AgentStatusResponse(BaseModel):
    status: str
    current_task: str | None = None
    tasks: list[dict] = []


@router.post("/chat")
async def chat(request: ChatRequest):
    return ChatResponse(
        conversation_id=request.conversation_id or "new",
        message=f"Echo: {request.message}",
        status="completed",
    )


@router.get("/status/{conversation_id}")
async def agent_status(conversation_id: str):
    return AgentStatusResponse(
        status="idle",
        current_task=None,
        tasks=[],
    )


@router.post("/abort/{conversation_id}")
async def abort_agent(conversation_id: str):
    return {"status": "aborted", "conversation_id": conversation_id}
