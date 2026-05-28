import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { buildFieldMap } from '../services/fieldMappingService.js';
import { generateMotivation } from '../services/aiWritingService.js';
import { textToPdf } from '../services/documentService.js';
import { parsePageText } from '../services/jobParseService.js';

const analyzeSchema = z.object({
  pageText: z.string().min(20),
  url: z.string().url().optional(),
  fields: z.array(z.string()).default([]),
  jobId: z.string().optional(),
});

const motivationSchema = z.object({
  pageText: z.string().min(20),
  url: z.string().url().optional(),
  jobId: z.string().optional(),
});

async function resolveJobContext(userId, { pageText, url, jobId }) {
  if (jobId) {
    const job = await prisma.job.findFirst({ where: { id: jobId, userId } });
    if (!job) throw new AppError('Job not found', 404);
    return job;
  }
  const parsed = parsePageText(pageText, url);
  return {
    id: null,
    company: parsed.company,
    title: parsed.title,
    description: parsed.description,
    sourceUrl: url || null,
  };
}

export async function analyze(req, res) {
  const body = analyzeSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const resume = await prisma.resumeProfile.findFirst({
    where: { userId: req.userId, isPrimary: true },
  });
  if (!resume) throw new AppError('Upload a primary resume first', 400);

  const job = await resolveJobContext(req.userId, body);
  const { map, source } = await buildFieldMap({
    resume,
    job,
    fields: body.fields,
    userName: user?.name,
    pageText: body.pageText,
  });

  res.json({
    fieldMap: map,
    source,
    job: {
      id: job.id,
      company: job.company,
      title: job.title,
    },
  });
}

export async function motivationPdf(req, res) {
  const body = motivationSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const resume = await prisma.resumeProfile.findFirst({
    where: { userId: req.userId, isPrimary: true },
  });
  if (!resume) throw new AppError('Upload a primary resume first', 400);

  const job = await resolveJobContext(req.userId, body);
  const letter = await generateMotivation({
    candidateName: user?.name,
    job,
    resume,
    pageText: body.pageText,
  });

  const pdf = await textToPdf(letter.body, letter.title);
  const safeCompany = (job.company || 'company').replace(/[^\w.-]+/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="motivation-${safeCompany}.pdf"`,
  );
  res.send(pdf);
}
