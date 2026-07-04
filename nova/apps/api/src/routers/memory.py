from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class MemoryEntryCreate(BaseModel):
    type: str
    content: str
    metadata: dict = {}


class MemoryEntryResponse(BaseModel):
    id: str
    type: str
    content: str
    metadata: dict
    timestamp: float


entries: list[dict] = []


@router.post("/")
async def store_memory(entry: MemoryEntryCreate):
    import time
    import uuid

    mem = {
        "id": str(uuid.uuid4()),
        "type": entry.type,
        "content": entry.content,
        "metadata": entry.metadata,
        "timestamp": time.time(),
    }
    entries.append(mem)
    return MemoryEntryResponse(**mem)


@router.get("/")
async def list_memory(type: str | None = None, limit: int = 50):
    results = entries
    if type:
        results = [e for e in results if e["type"] == type]
    return results[:limit]


@router.get("/search")
async def search_memory(query: str, limit: int = 10):
    results = [
        e for e in entries
        if query.lower() in e["content"].lower()
    ]
    return results[:limit]


@router.delete("/{entry_id}")
async def delete_memory(entry_id: str):
    global entries
    entries = [e for e in entries if e["id"] != entry_id]
    return {"status": "deleted"}
