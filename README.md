# ApplyFlow

Job application tracker with resume matching, dossier export, and a Chrome extension for on-page autofill and motivation letters. JavaScript full stack; local LLM via Ollama (no cloud API key).

## Features

| Surface | What it does |
|---------|----------------|
| **Web** | Pipeline (wishlist → offer), resume profile, import jobs by URL or pasted text, dossier ZIP (CV + cover + motivation in PDF/DOCX), auto-apply rules and audit log |
| **Extension** | Read the active tab, suggest form values, download a motivation PDF (unpacked install only) |

## Stack

- React 19, Vite, Tailwind CSS 4
- Node.js, Express, Prisma, PostgreSQL, Redis
- Ollama for cover/motivation text and field mapping (template fallback if Ollama is offline)

## Quick start

```bash
npm run setup
```

| URL | Service |
|-----|---------|
| http://localhost:5176 | Web |
| http://localhost:4005 | API |

**Demo:** `alex@applyflow.demo` / `Password123!`

### Ollama

| `OLLAMA_MODE` | Use when |
|---------------|----------|
| `docker` | Default in Compose; Ollama runs in a container (`http://ollama:11434`) |
| `host` | API on your machine or Compose API reaching the host (`http://localhost:11434` or `host.docker.internal`) |

Ollama in Docker works but is slower. For daily use, install [Ollama](https://ollama.com) on your Mac/PC, set `OLLAMA_MODE=host`, and run `ollama pull llama3.2`.

### Chrome extension (unpacked)

1. `chrome://extensions` → Developer mode → **Load unpacked** → this repo’s `extension/` folder  
2. Sign in on the web app; copy `applyflow_token` from DevTools → Application → Local Storage  
3. Paste the token in the extension popup  
4. On a job page: **Analyze** → **Fill form** / **Download motivation PDF**

The web app **Install extension** button (every page) shows the folder path and steps.

## Local dev (API on host)

```bash
docker compose up -d postgres redis

cd backend && cp .env.example .env && npm install
npx prisma db push && npm run db:seed && npm run dev

cd frontend && npm install && npm run dev
```

## Smoke test

```bash
npm run smoke
```

## Ports

| Service | Port |
|---------|------|
| Web | 5176 |
| API | 4005 |
| PostgreSQL | 5436 |
| Redis | 6383 |
| Ollama | 11434 |

## Scripts

```bash
cd backend && npm test
cd frontend && npm test
```
