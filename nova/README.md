# NOVA — Autonomous AI Workspace

> **NOVA** is a next-generation AI workspace that combines the power of an autonomous coding agent, intelligent browser automation, project management, and modern workspace design into a single application.

---

## Quick Start

```bash
# Install dependencies
./scripts/install.sh

# Start development servers
./scripts/dev.sh
```

- **Web:** http://localhost:3000
- **API:** http://localhost:8000

---

## Project Structure

```
nova/
├── apps/
│   ├── web/          # Next.js frontend
│   └── api/          # FastAPI backend
├── packages/
│   ├── ui/           # Shared UI components
│   ├── agent/        # AI agent controller
│   ├── browser/      # Browser automation
│   ├── memory/       # Long-term memory
│   ├── planner/      # Task planner
│   ├── tools/        # Tool implementations
│   ├── llm/          # LLM providers
│   └── shared/       # Types & utilities
├── docker/           # Container configs
├── scripts/          # Dev scripts
└── README.md
```

## Features

- **AI Agent** — Autonomous planning, multi-step reasoning, tool calling
- **Coding Agent** — Read, edit, search, refactor, test code
- **Browser Agent** — Web navigation, data extraction, form filling
- **Workspace** — Dashboard, projects, terminal, file explorer
- **Memory** — Long-term storage for preferences and context
- **Plugins** — Extensible via standardized Tool API

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, TanStack Query
- **Backend:** FastAPI, Python, WebSockets
- **Browser:** Playwright
- **Search:** Ripgrep
- **LLM:** Grok (primary), OpenAI, Anthropic, Gemini (future)

## Configuration

Create `.env.local` in `apps/web/`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Create `.env` in `apps/api/`:
```
GROK_API_KEY=your_key_here
```

## License

MIT
