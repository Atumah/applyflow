import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { draftCoverLetter } from '../services/coverLetterService.js';
import { computeMatchForJob } from '../services/matchService.js';

export async function generateDraft(req, res) {
  const app = await prisma.jobApplication.findFirst({
    where: { id: req.params.applicationId, userId: req.userId },
    include: { job: true },
  });
  if (!app) throw new AppError('Application not found', 404);

  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const resume = await prisma.resumeProfile.findFirst({
    where: { userId: req.userId, isPrimary: true },
  });

  const match = await computeMatchForJob(req.userId, app.jobId);
  const draft = draftCoverLetter({
    candidateName: user?.name,
    jobTitle: app.job.title,
    company: app.job.company,
    resumeSummary: resume?.summary,
    matchedTerms: match.matchedTerms,
  });

  const count = await prisma.coverLetter.count({ where: { applicationId: app.id } });
  const letter = await prisma.coverLetter.create({
    data: {
      applicationId: app.id,
      title: draft.title,
      body: draft.body,
      version: count + 1,
    },
  });

  res.status(201).json({ coverLetter: letter });
}

export async function updateLetter(req, res) {
  const body = z.object({ title: z.string().optional(), body: z.string().min(1) }).parse(req.body);
  const letter = await prisma.coverLetter.findFirst({
    where: { id: req.params.id },
    include: { application: true },
  });
  if (!letter || letter.application.userId !== req.userId) {
    throw new AppError('Cover letter not found', 404);
  }

  const updated = await prisma.coverLetter.update({
    where: { id: req.params.id },
    data: body,
  });
  res.json({ coverLetter: updated });
}
