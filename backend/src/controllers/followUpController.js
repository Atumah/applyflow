import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { sortFollowUps } from '../algorithms/followUpPriority.js';

const reminderSchema = z.object({
  applicationId: z.string(),
  dueAt: z.string().datetime(),
  message: z.string().min(1),
});

export async function listFollowUps(req, res) {
  const reminders = await prisma.followUpReminder.findMany({
    where: {
      application: { userId: req.userId },
      completed: req.query.completed === 'true',
    },
    include: { application: { include: { job: true } } },
  });

  const appMap = Object.fromEntries(
    reminders.map((r) => [r.applicationId, { status: r.application.status, matchScore: r.application.matchScore }]),
  );

  const sorted = sortFollowUps(reminders, appMap);
  res.json({ reminders: sorted });
}

export async function createFollowUp(req, res) {
  const body = reminderSchema.parse(req.body);
  const app = await prisma.jobApplication.findFirst({
    where: { id: body.applicationId, userId: req.userId },
  });
  if (!app) throw new AppError('Application not found', 404);

  const reminder = await prisma.followUpReminder.create({
    data: {
      applicationId: body.applicationId,
      dueAt: new Date(body.dueAt),
      message: body.message,
      priorityScore: 0,
    },
    include: { application: { include: { job: true } } },
  });

  res.status(201).json({ reminder });
}

export async function completeFollowUp(req, res) {
  const reminder = await prisma.followUpReminder.findFirst({
    where: { id: req.params.id, application: { userId: req.userId } },
  });
  if (!reminder) throw new AppError('Reminder not found', 404);

  const updated = await prisma.followUpReminder.update({
    where: { id: req.params.id },
    data: { completed: true },
  });
  res.json({ reminder: updated });
}
