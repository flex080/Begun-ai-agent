from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import json
import uuid
import time
from pathlib import Path

router = APIRouter()

DATA_DIR = Path(__file__).resolve().parent.parent.parent / 'data'
CONVERSATIONS_DIR = DATA_DIR / 'conversations'


class ConversationMeta(BaseModel):
    id: str
    title: str
    message_count: int
    created_at: float
    updated_at: float


class Conversation(BaseModel):
    id: str
    title: str
    messages: list[dict]
    created_at: float
    updated_at: float


def ensure_dir():
    CONVERSATIONS_DIR.mkdir(parents=True, exist_ok=True)


def list_conversation_files():
    ensure_dir()
    files = sorted(CONVERSATIONS_DIR.glob("*.json"), key=lambda f: f.stat().st_mtime, reverse=True)
    return files


@router.get("/")
async def list_conversations(limit: int = 50):
    files = list_conversation_files()
    result = []
    for f in files[:limit]:
        try:
            data = json.loads(f.read_text())
            result.append(ConversationMeta(
                id=data["id"],
                title=data.get("title", "Untitled"),
                message_count=len(data.get("messages", [])),
                created_at=data.get("created_at", 0),
                updated_at=data.get("updated_at", 0),
            ))
        except (json.JSONDecodeError, KeyError):
            continue
    return result


@router.get("/{conversation_id}")
async def get_conversation(conversation_id: str):
    ensure_dir()
    filepath = CONVERSATIONS_DIR / f"{conversation_id}.json"
    if not filepath.exists():
        raise HTTPException(status_code=404, detail="Conversation not found")
    data = json.loads(filepath.read_text())
    return Conversation(**data)


@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: str):
    ensure_dir()
    filepath = CONVERSATIONS_DIR / f"{conversation_id}.json"
    if filepath.exists():
        filepath.unlink()
    return {"status": "deleted"}


def save_conversation(conversation_id: str, title: str, messages: list[dict]):
    ensure_dir()
    filepath = CONVERSATIONS_DIR / f"{conversation_id}.json"
    now = time.time()
    if filepath.exists():
        data = json.loads(filepath.read_text())
        data["messages"] = messages
        data["updated_at"] = now
        if not data.get("title") or data["title"] == "Untitled":
            data["title"] = title
    else:
        data = {
            "id": conversation_id,
            "title": title,
            "messages": messages,
            "created_at": now,
            "updated_at": now,
        }
    filepath.write_text(json.dumps(data, indent=2))
