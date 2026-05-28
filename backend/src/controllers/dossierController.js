import path from 'path';
import { buildDossier, getDossierExport } from '../services/dossierService.js';

export async function generate(req, res) {
  const result = await buildDossier(req.userId, req.params.applicationId);
  res.status(201).json({
    export: {
      id: result.export.id,
      applicationId: result.export.applicationId,
      expiresAt: result.export.expiresAt,
      createdAt: result.export.createdAt,
    },
    cover: { title: result.cover.title, source: result.cover.source },
    motivation: { title: result.motivation.title, source: result.motivation.source },
    match: result.match,
    downloadUrl: `/api/applications/${req.params.applicationId}/dossier/${result.export.id}`,
  });
}

export async function download(req, res) {
  const record = await getDossierExport(
    req.userId,
    req.params.applicationId,
    req.params.exportId,
  );

  const filename = path.basename(record.zipPath);
  res.download(record.zipPath, filename);
}
