from fastapi import APIRouter
from pydantic import BaseModel
import json
from pathlib import Path

router = APIRouter()

DATA_DIR = Path(__file__).resolve().parent.parent.parent / 'data'
SETTINGS_FILE = DATA_DIR / 'settings.json'


class Settings(BaseModel):
    provider: str = 'ollama'
    model: str = 'llama3.2:1b'
    api_key: str = ''
    auto_save: bool = True
    dark_mode: bool = True
    auto_execute: bool = False
    stream_responses: bool = True


def load_settings() -> dict:
    if SETTINGS_FILE.exists():
        return json.loads(SETTINGS_FILE.read_text())
    return {}


def write_settings(data: dict):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    SETTINGS_FILE.write_text(json.dumps(data, indent=2))


@router.get("/")
async def get_settings():
    data = load_settings()
    defaults = Settings().model_dump()
    defaults.update(data)
    return defaults


@router.put("/")
async def update_settings(settings: Settings):
    write_settings(settings.model_dump())
    return settings
