import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export default function OllamaBadge() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.ollamaHealth().then(setHealth).catch(() => setHealth({ ok: false }));
    const id = setInterval(() => {
      api.ollamaHealth().then(setHealth).catch(() => setHealth({ ok: false }));
    }, 30000);
    return () => clearInterval(id);
  }, []);

  if (!health) {
    return (
      <span className="text-xs text-ink-muted px-2 py-1 rounded-full bg-paper-2 border border-paper-3">
        Ollama…
      </span>
    );
  }

  const ok = health.ok;
  const modelReady = health.installedModels?.some(
    (m) => m === health.model || m.startsWith(`${health.model}:`),
  );

  return (
    <span
      className={`text-xs px-2.5 py-1 rounded-full border ${
        ok && modelReady
          ? 'bg-accent-light text-accent border-accent/30'
          : ok
            ? 'bg-amber-50 text-brand border-brand/30'
            : 'bg-paper-2 text-ink-muted border-paper-3'
      }`}
      title={`${health.mode} · ${health.baseUrl} · model: ${health.model}`}
    >
      Ollama {ok && modelReady ? 'ready' : ok ? 'no model' : 'offline'}
    </span>
  );
}
