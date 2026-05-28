import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';

const DEFAULT_QUESTIONS = [
  'Tell me about a challenging project and how you handled it.',
  'Why are you interested in this role and our company?',
  'Describe a time you collaborated across teams to ship something.',
  'What metrics do you use to measure success in your work?',
  'Where do you see yourself contributing in the first 90 days?',
];

const prepSchema = z.object({
  scheduledAt: z.string().datetime().optional(),
  questions: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export async function getPrep(req, res) {
  const app = await prisma.jobApplication.findFirst({
    where: { id: req.params.applicationId, userId: req.userId },
    include: { interview: true, job: true },
  });
  if (!app) throw new AppError('Application not found', 404);
  res.json({ application: app, prep: app.interview });
}

export async function upsertPrep(req, res) {
  const body = prepSchema.parse(req.body);
  const app = await prisma.jobApplication.findFirst({
    where: { id: req.params.applicationId, userId: req.userId },
  });
  if (!app) throw new AppError('Application not found', 404);

  const prep = await prisma.interviewPrep.upsert({
    where: { applicationId: app.id },
    create: {
      applicationId: app.id,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
      questions: body.questions?.length ? body.questions : DEFAULT_QUESTIONS,
      notes: body.notes,
    },
    update: {
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : undefined,
      questions: body.questions,
      notes: body.notes,
    },
  });

  if (app.status === 'APPLIED') {
    await prisma.jobApplication.update({
      where: { id: app.id },
      data: { status: 'INTERVIEW' },
    });
  }

  res.json({ prep });
}
