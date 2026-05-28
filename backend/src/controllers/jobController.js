import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { updateApplicationMatch } from '../services/matchService.js';

const jobSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(10),
  url: z.string().url().optional().or(z.literal('')),
  location: z.string().optional(),
  salaryRange: z.string().optional(),
  source: z.string().optional(),
  status: z.enum(['WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']).optional(),
});

export async function listJobs(req, res) {
  const jobs = await prisma.job.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
    include: {
      applications: { select: { id: true, status: true, matchScore: true } },
    },
  });
  res.json({ jobs });
}

export async function createJob(req, res) {
  const body = jobSchema.parse(req.body);
  const job = await prisma.job.create({
    data: {
      userId: req.userId,
      company: body.company,
      title: body.title,
      description: body.description,
      url: body.url || null,
      location: body.location,
      salaryRange: body.salaryRange,
      source: body.source,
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

export async function getJob(req, res) {
  const job = await prisma.job.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: { applications: true },
  });
  if (!job) throw new AppError('Job not found', 404);
  res.json({ job });
}

export async function updateJob(req, res) {
  const body = jobSchema.partial().parse(req.body);
  const existing = await prisma.job.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) throw new AppError('Job not found', 404);

  const job = await prisma.job.update({
    where: { id: req.params.id },
    data: {
      company: body.company,
      title: body.title,
      description: body.description,
      url: body.url === '' ? null : body.url,
      location: body.location,
      salaryRange: body.salaryRange,
      source: body.source,
    },
  });
  res.json({ job });
}

export async function deleteJob(req, res) {
  const existing = await prisma.job.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) throw new AppError('Job not found', 404);
  await prisma.job.delete({ where: { id: req.params.id } });
  res.status(204).send();
}
