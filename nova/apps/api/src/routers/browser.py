from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class BrowserAction(BaseModel):
    action: str
    url: str | None = None
    selector: str | None = None
    value: str | None = None
    script: str | None = None


class BrowserResult(BaseModel):
    success: bool
    data: str | None = None
    screenshot: str | None = None
    url: str | None = None
    title: str | None = None
    error: str | None = None


@router.post("/action")
async def browser_action(action: BrowserAction):
    return BrowserResult(
        success=True,
        data=f"Browser action '{action.action}' queued",
        url=action.url,
    )
