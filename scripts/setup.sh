#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "==> ApplyFlow setup"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

if [[ ! -f backend/.env ]]; then
  cp backend/.env.example backend/.env
  echo "Created backend/.env"
fi

# shellcheck disable=SC1091
set -a
source .env 2>/dev/null || true
set +a

OLLAMA_MODE="${OLLAMA_MODE:-docker}"
OLLAMA_MODEL="${OLLAMA_MODEL:-llama3.2}"

echo "==> Starting Docker services (postgres, redis, backend, frontend)"
if [[ "$OLLAMA_MODE" == "docker" ]]; then
  docker compose --profile ollama up -d --build
else
  docker compose up -d --build
fi

echo "==> Waiting for API..."
for i in $(seq 1 30); do
  if curl -sf http://localhost:4005/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

echo "==> Ollama check (mode=$OLLAMA_MODE)"
if [[ "$OLLAMA_MODE" == "docker" ]]; then
  echo "Pulling model $OLLAMA_MODEL in Docker Ollama (may take a while on first run)..."
  docker exec applyflow-ollama ollama pull "$OLLAMA_MODEL" || true
else
  if command -v ollama >/dev/null 2>&1; then
    if curl -sf http://localhost:11434/api/tags >/dev/null 2>&1; then
      echo "Host Ollama detected — pulling $OLLAMA_MODEL if needed..."
      ollama pull "$OLLAMA_MODEL" || true
    else
      echo "WARNING: Ollama not responding on localhost:11434. Install from https://ollama.com and run: ollama serve"
    fi
  else
    echo "WARNING: ollama CLI not found. Install Ollama for AI dossier/extension features."
  fi
fi

echo "==> Database seed"
docker exec applyflow-api npm run db:seed || {
  echo "Seed via container failed; trying local backend..."
  (cd backend && npm run db:seed)
}

echo ""
echo "ApplyFlow is ready:"
echo "  Web:  http://localhost:5176"
echo "  API:  http://localhost:4005"
echo "  Demo: alex@applyflow.demo / Password123!"
echo ""
echo "Load the Chrome extension from: $ROOT/extension"
echo "Set VITE_EXTENSION_PATH in frontend/.env for the install modal."
