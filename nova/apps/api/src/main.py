from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import agent, workspace, browser, memory, health, settings, conversations, plugins, dashboard
from .ws import agent_ws

app = FastAPI(
    title="BEGUN API",
    description="Autonomous AI Workspace Backend",
    version="0.1.0-alpha",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(agent.router, prefix="/api/agent", tags=["agent"])
app.include_router(workspace.router, prefix="/api/workspace", tags=["workspace"])
app.include_router(browser.router, prefix="/api/browser", tags=["browser"])
app.include_router(memory.router, prefix="/api/memory", tags=["memory"])
app.include_router(settings.router, prefix="/api/settings", tags=["settings"])
app.include_router(conversations.router, prefix="/api/conversations", tags=["conversations"])
app.include_router(plugins.router, prefix="/api/plugins", tags=["plugins"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(agent_ws.router, prefix="/ws", tags=["websocket"])
