from fastapi import APIRouter
import json
import time
from pathlib import Path

router = APIRouter()

DATA_DIR = Path(__file__).resolve().parent.parent.parent / 'data'
CONVERSATIONS_DIR = DATA_DIR / 'conversations'
SETTINGS_FILE = DATA_DIR / 'settings.json'


def load_conversations():
    if not CONVERSATIONS_DIR.exists():
        return []
    convs = []
    for f in sorted(CONVERSATIONS_DIR.glob("*.json"), key=lambda f: f.stat().st_mtime, reverse=True):
        try:
            convs.append(json.loads(f.read_text()))
        except (json.JSONDecodeError, KeyError):
            continue
    return convs


def get_weekly_activity(convs):
    now = time.time()
    week_secs = 7 * 24 * 3600
    days = []
    for i in range(7):
        day_start = now - (6 - i) * 86400
        day_end = day_start + 86400
        count = 0
        for c in convs:
            ct = c.get("created_at", 0)
            if day_start <= ct < day_end:
                count += len(c.get("messages", [])) // 2
        days.append({"day": ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][int(time.localtime(day_start).tm_wday)], "count": count})
    return days


@router.get("/")
async def dashboard_stats():
    convs = load_conversations()
    total_messages = sum(len(c.get("messages", [])) for c in convs)
    total_convs = len(convs)
    total_words = sum(len(m.get("content", "").split()) for c in convs for m in c.get("messages", []) if m.get("role") == "assistant")

    settings = {}
    if SETTINGS_FILE.exists():
        settings = json.loads(SETTINGS_FILE.read_text())

    return {
        "projects": total_convs,
        "memory_entries": total_convs,
        "tasks_completed": total_convs,
        "total_messages": total_messages,
        "total_words": total_words,
        "provider": settings.get("provider", "ollama"),
        "model": settings.get("model", "llama3.2:1b"),
        "weekly_activity": get_weekly_activity(convs),
        "recent_conversations": [
            {"id": c["id"], "title": c.get("title", "Untitled")[:60], "message_count": len(c.get("messages", [])), "updated_at": c.get("updated_at", 0)}
            for c in convs[:5]
        ],
    }
