import fs from 'fs/promises';
import path from 'path';
import archiver from 'archiver';
import { createWriteStream } from 'fs';
import { prisma } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { generateCoverLetter, generateMotivation } from './aiWritingService.js';
import { textToDocx, textToPdf } from './documentService.js';
import { computeMatchForJob } from './matchService.js';

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

function writeZip(outputPath, files) {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve(outputPath));
    archive.on('error', reject);
    output.on('error', reject);

    archive.pipe(output);
    for (const { name, buffer } of files) {
      archive.append(buffer, { name });
    }
    archive.finalize();
  });
}

export async function buildDossier(userId, applicationId) {
  const application = await prisma.jobApplication.findFirst({
    where: { id: applicationId, userId },
    include: { job: true },
  });
  if (!application) throw new AppError('Application not found', 404);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const resume = await prisma.resumeProfile.findFirst({
    where: { userId, isPrimary: true },
  });
  if (!resume) throw new AppError('Upload or create a primary resume first', 400);

  const match = await computeMatchForJob(userId, application.jobId);
  const cover = await generateCoverLetter({
    candidateName: user?.name,
    job: application.job,
    resume,
    matchedTerms: match.matchedTerms,
  });
  const motivation = await generateMotivation({
    candidateName: user?.name,
    job: application.job,
    resume,
  });

  const dossierDir = path.join(env.uploadsDir, 'dossiers', applicationId);
  await ensureDir(dossierDir);

  const files = [];

  if (resume.filePath) {
    try {
      const cvBuffer = await fs.readFile(resume.filePath);
      const cvName = resume.fileName || `resume${path.extname(resume.filePath) || '.pdf'}`;
      files.push({ name: `cv/${cvName}`, buffer: cvBuffer });
    } catch {
      /* optional uploaded file */
    }
  }

  const coverPdf = await textToPdf(cover.body, cover.title);
  const coverDocx = await textToDocx(cover.body);
  const motivationPdf = await textToPdf(motivation.body, motivation.title);
  const motivationDocx = await textToDocx(motivation.body);

  files.push(
    { name: 'cover-letter/cover-letter.pdf', buffer: coverPdf },
    { name: 'cover-letter/cover-letter.docx', buffer: coverDocx },
    { name: 'motivation/motivation.pdf', buffer: motivationPdf },
    { name: 'motivation/motivation.docx', buffer: motivationDocx },
  );

  const zipName = `dossier-${applicationId}-${Date.now()}.zip`;
  const zipPath = path.join(dossierDir, zipName);
  await writeZip(zipPath, files);

  const expiresAt = new Date(Date.now() + env.dossierTtlHours * 60 * 60 * 1000);

  const docRecords = [
    { type: 'COVER', format: 'pdf', storagePath: path.join(dossierDir, 'cover-letter.pdf') },
    { type: 'COVER', format: 'docx', storagePath: path.join(dossierDir, 'cover-letter.docx') },
    { type: 'MOTIVATION', format: 'pdf', storagePath: path.join(dossierDir, 'motivation.pdf') },
    { type: 'MOTIVATION', format: 'docx', storagePath: path.join(dossierDir, 'motivation.docx') },
  ];

  await fs.writeFile(docRecords[0].storagePath, coverPdf);
  await fs.writeFile(docRecords[1].storagePath, coverDocx);
  await fs.writeFile(docRecords[2].storagePath, motivationPdf);
  await fs.writeFile(docRecords[3].storagePath, motivationDocx);

  await prisma.applicationDocument.deleteMany({ where: { applicationId } });
  await prisma.applicationDocument.createMany({
    data: docRecords.map((d) => ({
      applicationId,
      type: d.type,
      format: d.format,
      storagePath: d.storagePath,
    })),
  });

  const dossierExport = await prisma.dossierExport.create({
    data: { applicationId, zipPath, expiresAt },
  });

  return {
    export: dossierExport,
    cover,
    motivation,
    match,
  };
}

export async function getDossierExport(userId, applicationId, exportId) {
  const application = await prisma.jobApplication.findFirst({
    where: { id: applicationId, userId },
  });
  if (!application) throw new AppError('Application not found', 404);

  const record = await prisma.dossierExport.findFirst({
    where: { id: exportId, applicationId },
  });
  if (!record) throw new AppError('Dossier export not found', 404);

  if (record.expiresAt < new Date()) {
    throw new AppError('Dossier export has expired', 410);
  }

  try {
    await fs.access(record.zipPath);
  } catch {
    throw new AppError('Dossier file missing on disk', 404);
  }

  return record;
}
