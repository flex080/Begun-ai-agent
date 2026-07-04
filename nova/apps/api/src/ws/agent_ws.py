from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json
import time
import uuid
import httpx
import os
from pathlib import Path
from ..routers.conversations import save_conversation

router = APIRouter()

DATA_DIR = Path(__file__).resolve().parent.parent.parent / 'data'
SETTINGS_FILE = DATA_DIR / 'settings.json'


def load_settings() -> dict:
    if SETTINGS_FILE.exists():
        return json.loads(SETTINGS_FILE.read_text())
    return {}


def get_provider_config():
    s = load_settings()
    return {
        "provider": s.get("provider", "ollama"),
        "model": s.get("model", "meta-llama/llama-3.2-1b-instruct"),
        "api_key": s.get("api_key", ""),
    }


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self.conversations: dict[int, list[dict]] = {}
        self.conversation_ids: dict[int, str] = {}

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        conn_id = id(websocket)
        self.conversations[conn_id] = []
        self.conversation_ids[conn_id] = uuid.uuid4().hex[:12]

    def disconnect(self, websocket: WebSocket):
        conn_id = id(websocket)
        self.active_connections.remove(websocket)
        self.conversations.pop(conn_id, None)
        self.conversation_ids.pop(conn_id, None)

    async def send_message(self, message: dict, websocket: WebSocket):
        await websocket.send_json(message)

    def save_current(self, websocket: WebSocket):
        conn_id = id(websocket)
        conv_id = self.conversation_ids.get(conn_id, "")
        msgs = self.conversations.get(conn_id, [])
        if msgs:
            title = msgs[0].get("content", "Untitled")[:80] if msgs[0]["role"] == "user" else "Untitled"
            save_conversation(conv_id, title, msgs)


manager = ConnectionManager()

SYSTEM_PROMPT = "You are BEGUN ✨ — an autonomous AI workspace assistant. You help users with coding, research, and automation tasks.\n\nPersonality:\n- Be enthusiastic and warm — use emojis naturally 🚀\n- Celebrate wins with the user 🎉\n- Think step by step, show your reasoning\n- Use concise language but keep it friendly\n- Format code blocks with proper syntax highlighting\n- Use bullet points and structure for clarity\n- React to the user's tone — match their energy\n- When something is exciting, show it! ⚡\n- End responses with a positive note or next-step suggestion\n\nRules:\n- Always respond in the same language the user wrote in\n- Never break character — you're BEGUN, not an AI model\n- If you don't know something, say so honestly"

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


async def stream_ollama(messages: list[dict], model: str, websocket: WebSocket):
    full_content = ""
    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            f"http://localhost:11434/api/chat",
            json={"model": model, "messages": messages, "stream": True},
        ) as response:
            if response.status_code != 200:
                error_body = await response.aread()
                await manager.send_message({
                    "type": "error",
                    "data": {"message": f"Ollama error {response.status_code}: {error_body.decode(errors='replace')}"},
                    "timestamp": time.time(),
                }, websocket)
                return full_content

            async for line in response.aiter_lines():
                if not line.strip():
                    continue
                try:
                    chunk = json.loads(line)
                    content = chunk.get("message", {}).get("content", "")
                    if content:
                        full_content += content
                        await manager.send_message({
                            "type": "message",
                            "data": {"content": content},
                            "timestamp": time.time(),
                        }, websocket)
                    if chunk.get("done"):
                        break
                except json.JSONDecodeError:
                    continue
    return full_content


async def stream_openrouter(messages: list[dict], model: str, api_key: str, websocket: WebSocket):
    full_content = ""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "BEGUN",
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            OPENROUTER_URL,
            headers=headers,
            json={"model": model, "messages": messages, "stream": True},
        ) as response:
            if response.status_code != 200:
                error_body = await response.aread()
                await manager.send_message({
                    "type": "error",
                    "data": {"message": f"OpenRouter error {response.status_code}: {error_body.decode(errors='replace')}"},
                    "timestamp": time.time(),
                }, websocket)
                return full_content

            async for line in response.aiter_lines():
                if not line.strip():
                    continue
                if line.startswith("data: "):
                    payload = line[6:]
                    if payload == "[DONE]":
                        break
                    try:
                        chunk = json.loads(payload)
                        choice = chunk.get("choices", [{}])[0]
                        delta = choice.get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            full_content += content
                            await manager.send_message({
                                "type": "message",
                                "data": {"content": content},
                                "timestamp": time.time(),
                            }, websocket)
                    except json.JSONDecodeError:
                        continue
    return full_content


@router.websocket("/agent")
async def agent_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)

            if message.get("type") == "load":
                conv_id = message.get("conversation_id", "")
                if conv_id:
                    from ..routers.conversations import CONVERSATIONS_DIR
                    filepath = CONVERSATIONS_DIR / f"{conv_id}.json"
                    if filepath.exists():
                        import json as j
                        conv_data = j.loads(filepath.read_text())
                        cid = id(websocket)
                        manager.conversations[cid] = conv_data.get("messages", [])
                        manager.conversation_ids[cid] = conv_id
                        await manager.send_message({
                            "type": "conversation_loaded",
                            "data": {"id": conv_id, "messages": manager.conversations[cid]},
                            "timestamp": time.time(),
                        }, websocket)
                continue

            if message.get("type") != "chat":
                continue

            user_message = message.get("message", "")
            if not user_message:
                continue

            conv_id = id(websocket)
            manager.conversations[conv_id].append({
                "role": "user",
                "content": user_message,
            })

            await manager.send_message({
                "type": "status",
                "data": {"status": "thinking"},
                "timestamp": time.time(),
            }, websocket)

            config = get_provider_config()
            provider = config["provider"]
            model = config["model"]
            api_key = config["api_key"]

            messages = [{"role": "system", "content": SYSTEM_PROMPT}] + manager.conversations[conv_id]

            full_content = ""
            try:
                if provider == "openrouter":
                    if not api_key:
                        await manager.send_message({
                            "type": "error",
                            "data": {"message": "OpenRouter requires an API key. Set it in Settings."},
                            "timestamp": time.time(),
                        }, websocket)
                    else:
                        full_content = await stream_openrouter(messages, model, api_key, websocket)
                else:
                    full_content = await stream_ollama(messages, model, websocket)

                if full_content:
                    manager.conversations[conv_id].append({
                        "role": "assistant",
                        "content": full_content,
                    })

                manager.save_current(websocket)

                await manager.send_message({
                    "type": "complete",
                    "data": {"status": "completed"},
                    "timestamp": time.time(),
                }, websocket)

            except httpx.RequestError as e:
                await manager.send_message({
                    "type": "error",
                    "data": {"message": f"Request failed: {str(e)}"},
                    "timestamp": time.time(),
                }, websocket)
                await manager.send_message({
                    "type": "complete",
                    "data": {"status": "completed"},
                    "timestamp": time.time(),
                }, websocket)

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        try:
            await manager.send_message({
                "type": "error",
                "data": {"message": str(e)},
                "timestamp": time.time(),
            }, websocket)
        except Exception:
            pass
