import { z } from 'zod';
import { prisma } from '../config/db.js';
import { importFromText, importFromUrl } from '../services/jobParseService.js';
import { updateApplicationMatch } from '../services/matchService.js';

const importSchema = z
  .object({
    url: z.string().url().optional(),
    text: z.string().min(40).optional(),
    status: z.enum(['WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']).optional(),
  })
  .refine((data) => data.url || data.text, {
    message: 'Provide either url or text',
  });

export async function importJob(req, res) {
  const body = importSchema.parse(req.body);
  const parsed = body.url ? await importFromUrl(body.url) : importFromText(body.text);

  const job = await prisma.job.create({
    data: {
      userId: req.userId,
      company: parsed.company,
      title: parsed.title,
      description: parsed.description,
      url: parsed.sourceUrl,
      sourceUrl: parsed.sourceUrl,
      importedFrom: parsed.importedFrom,
      location: parsed.location,
      salaryRange: parsed.salaryRange,
      source: parsed.importedFrom === 'url' ? 'import-url' : 'import-text',
    },
  });

  const application = await prisma.jobApplication.create({
    data: {
      userId: req.userId,
      jobId: job.id,
      status: body.status || 'WISHLIST',
    },
  });

  const updated = await updateApplicationMatch(req.userId, application.id);
  res.status(201).json({ job, application: updated });
}
