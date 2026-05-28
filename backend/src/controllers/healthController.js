import { env } from '../config/env.js';
import * as ollama from '../services/ollamaService.js';

export async function ollamaHealth(_req, res) {
  const ok = await ollama.isAvailable();
  const installedModels = ok ? await ollama.listModels() : [];

  res.json({
    ok,
    mode: env.ollamaMode,
    baseUrl: env.ollamaBaseUrl,
    model: env.ollamaModel,
    installedModels,
    extensionPath: env.extensionPath,
  });
}
