import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { updateApplicationMatch } from '../services/matchService.js';

const statusSchema = z.object({
  status: z.enum(['WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']),
  notes: z.string().optional(),
});

export async function listApplications(req, res) {
  const status = req.query.status;
  const where = { userId: req.userId };
  if (status) where.status = status;

  const applications = await prisma.jobApplication.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    include: { job: true, followUps: { where: { completed: false } } },
  });
  res.json({ applications });
}

export async function getPipeline(req, res) {
  const applications = await prisma.jobApplication.findMany({
    where: { userId: req.userId },
    include: { job: true },
  });

  const pipeline = {
    WISHLIST: [],
    APPLIED: [],
    INTERVIEW: [],
    OFFER: [],
    REJECTED: [],
  };

  for (const app of applications) {
    pipeline[app.status].push(app);
  }

  res.json({ pipeline });
}

export async function updateStatus(req, res) {
  const body = statusSchema.parse(req.body);
  const app = await prisma.jobApplication.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!app) throw new AppError('Application not found', 404);

  const data = { status: body.status, notes: body.notes };
  if (body.status === 'APPLIED' && !app.appliedAt) {
    data.appliedAt = new Date();
  }

  const updated = await prisma.jobApplication.update({
    where: { id: req.params.id },
    data,
    include: { job: true },
  });
  res.json({ application: updated });
}

export async function refreshMatch(req, res) {
  const updated = await updateApplicationMatch(req.userId, req.params.id);
  res.json({ application: updated });
}

export async function getApplication(req, res) {
  const app = await prisma.jobApplication.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: {
      job: true,
      coverLetters: { orderBy: { version: 'desc' } },
      followUps: true,
      interview: true,
    },
  });
  if (!app) throw new AppError('Application not found', 404);
  res.json({ application: app });
}
