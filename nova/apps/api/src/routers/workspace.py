from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pathlib import Path
import json
import uuid
import time

router = APIRouter()

DATA_DIR = Path(__file__).resolve().parent.parent.parent / 'data'
WORKSPACES_FILE = DATA_DIR / 'workspaces.json'


def load_workspaces() -> dict[str, dict]:
    if WORKSPACES_FILE.exists():
        return json.loads(WORKSPACES_FILE.read_text())
    return {}


def save_workspaces(data: dict[str, dict]):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    WORKSPACES_FILE.write_text(json.dumps(data, indent=2))


class WorkspaceCreate(BaseModel):
    name: str
    root_path: str


class WorkspaceResponse(BaseModel):
    id: str
    name: str
    root_path: str
    created_at: float


@router.post("/")
async def create_workspace(ws: WorkspaceCreate):
    path = Path(ws.root_path).expanduser().resolve()
    if not path.exists():
        raise HTTPException(status_code=400, detail=f"Path does not exist: {path}")

    workspaces = load_workspaces()
    ws_id = uuid.uuid4().hex[:12]
    entry = {
        "id": ws_id,
        "name": ws.name,
        "root_path": str(path),
        "created_at": time.time(),
    }
    workspaces[ws_id] = entry
    save_workspaces(workspaces)
    return WorkspaceResponse(**entry)


@router.get("/")
async def list_workspaces():
    workspaces = load_workspaces()
    return [WorkspaceResponse(**ws) for ws in workspaces.values()]


@router.get("/{workspace_id}")
async def get_workspace(workspace_id: str):
    workspaces = load_workspaces()
    ws = workspaces.get(workspace_id)
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return WorkspaceResponse(**ws)


@router.delete("/{workspace_id}")
async def delete_workspace(workspace_id: str):
    workspaces = load_workspaces()
    if workspace_id not in workspaces:
        raise HTTPException(status_code=404, detail="Workspace not found")
    del workspaces[workspace_id]
    save_workspaces(workspaces)
    return {"status": "deleted"}


@router.get("/{workspace_id}/files")
async def list_workspace_files(workspace_id: str):
    workspaces = load_workspaces()
    ws = workspaces.get(workspace_id)
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")

    path = Path(ws["root_path"])
    if not path.exists():
        return {"files": []}

    files = []
    for entry in sorted(path.iterdir(), key=lambda e: (not e.is_dir(), e.name.lower())):
        files.append({
            "name": entry.name,
            "path": str(entry),
            "is_dir": entry.is_dir(),
            "size": entry.stat().st_size if entry.is_file() else 0,
            "modified": entry.stat().st_mtime,
        })
    return {"files": files}
