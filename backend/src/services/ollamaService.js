import { env } from '../config/env.js';

function timeoutSignal(ms) {
  return AbortSignal.timeout(ms);
}

export async function isAvailable() {
  try {
    const res = await fetch(`${env.ollamaBaseUrl}/api/tags`, {
      signal: timeoutSignal(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function listModels() {
  try {
    const res = await fetch(`${env.ollamaBaseUrl}/api/tags`, {
      signal: timeoutSignal(5000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || []).map((m) => m.name);
  } catch {
    return [];
  }
}

export async function chat(messages) {
  const res = await fetch(`${env.ollamaBaseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env.ollamaModel,
      messages,
      stream: false,
      options: { temperature: 0.3 },
    }),
    signal: timeoutSignal(env.ollamaTimeoutMs),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Ollama chat failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.message?.content?.trim() ?? '';
}

export async function complete(prompt) {
  return chat([{ role: 'user', content: prompt }]);
}
