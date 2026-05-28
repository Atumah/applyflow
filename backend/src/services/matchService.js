import { prisma } from '../config/db.js';
import { matchBreakdown, scoreResumeAgainstJob } from '../algorithms/resumeMatch.js';
import { AppError } from '../utils/errors.js';

export async function getPrimaryResume(userId) {
  return prisma.resumeProfile.findFirst({
    where: { userId, isPrimary: true },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function computeMatchForJob(userId, jobId) {
  const job = await prisma.job.findFirst({ where: { id: jobId, userId } });
  if (!job) throw new AppError('Job not found', 404);

  const resume = await getPrimaryResume(userId);
  if (!resume) throw new AppError('Add a primary resume first', 400);

  const text = [resume.rawText, resume.summary, resume.skills.join(' '), resume.experienceText].join('\n');
  const breakdown = matchBreakdown(text, job.description);
  return { jobId, ...breakdown };
}

export async function updateApplicationMatch(userId, applicationId) {
  const app = await prisma.jobApplication.findFirst({
    where: { id: applicationId, userId },
    include: { job: true },
  });
  if (!app) throw new AppError('Application not found', 404);

  const resume = await getPrimaryResume(userId);
  if (!resume) return app;

  const text = [resume.rawText, resume.summary, resume.skills.join(' '), resume.experienceText].join('\n');
  const score = scoreResumeAgainstJob(text, app.job.description);

  return prisma.jobApplication.update({
    where: { id: applicationId },
    data: { matchScore: score },
    include: { job: true },
  });
}
