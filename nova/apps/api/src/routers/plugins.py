from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class PluginInfo(BaseModel):
    id: str
    name: str
    description: str
    status: str
    version: str
    docs_url: str = ""


BUILTIN_PLUGINS: list[PluginInfo] = [
    PluginInfo(
        id="filesystem",
        name="Filesystem",
        description="Read, write, edit, list, and delete files in the workspace",
        status="active",
        version="1.0.0",
    ),
    PluginInfo(
        id="terminal",
        name="Terminal",
        description="Execute commands and scripts in the workspace terminal",
        status="active",
        version="1.0.0",
    ),
    PluginInfo(
        id="search",
        name="Search",
        description="Search file contents with ripgrep and glob patterns",
        status="active",
        version="1.0.0",
    ),
    PluginInfo(
        id="git",
        name="Git",
        description="Git operations: commit, diff, log, status, and more",
        status="active",
        version="1.0.0",
    ),
    PluginInfo(
        id="web_search",
        name="Web Search",
        description="Search the web for up-to-date information",
        status="active",
        version="1.0.0",
    ),
]

EXTERNAL_PLUGINS: list[PluginInfo] = [
    PluginInfo(
        id="github",
        name="GitHub",
        description="Manage repositories, issues, pull requests, and gists",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://docs.github.com/en/rest",
    ),
    PluginInfo(
        id="gitlab",
        name="GitLab",
        description="Manage repositories, CI/CD pipelines, and merge requests",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://docs.gitlab.com/ee/api/",
    ),
    PluginInfo(
        id="docker",
        name="Docker",
        description="Build, run, and manage containers and services",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://docs.docker.com/engine/api/",
    ),
    PluginInfo(
        id="aws",
        name="AWS",
        description="Manage EC2, S3, Lambda, and other AWS services",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://docs.aws.amazon.com/",
    ),
    PluginInfo(
        id="supabase",
        name="Supabase",
        description="Manage databases, auth, storage, and realtime subscriptions",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://supabase.com/docs/reference",
    ),
    PluginInfo(
        id="vercel",
        name="Vercel",
        description="Deploy and manage frontend applications and serverless functions",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://vercel.com/docs/rest-api",
    ),
    PluginInfo(
        id="cloudflare",
        name="Cloudflare",
        description="Manage DNS, workers, CDN, and security settings",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://developers.cloudflare.com/api/",
    ),
    PluginInfo(
        id="slack",
        name="Slack",
        description="Send messages, manage channels, and integrate with Slack workspace",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://api.slack.com/",
    ),
    PluginInfo(
        id="notion",
        name="Notion",
        description="Manage pages, databases, and workspace content",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://developers.notion.com/",
    ),
    PluginInfo(
        id="figma",
        name="Figma",
        description="Access design files, components, and collaborate on designs",
        status="coming_soon",
        version="0.1.0",
        docs_url="https://www.figma.com/developers/api",
    ),
]


@router.get("/")
async def list_plugins():
    return {
        "builtin": [p.model_dump() for p in BUILTIN_PLUGINS],
        "external": [p.model_dump() for p in EXTERNAL_PLUGINS],
    }
