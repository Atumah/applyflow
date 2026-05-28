import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { computeMatchForJob } from '../services/matchService.js';
import { parseResumeFile } from '../services/resumeParseService.js';

const resumeSchema = z.object({
  title: z.string().min(1),
  summary: z.string(),
  skills: z.array(z.string()),
  experienceText: z.string(),
  educationText: z.string(),
  rawText: z.string(),
  isPrimary: z.boolean().optional(),
});

export async function listResumes(req, res) {
  const resumes = await prisma.resumeProfile.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ resumes });
}

export async function createResume(req, res) {
  const body = resumeSchema.parse(req.body);
  if (body.isPrimary) {
    await prisma.resumeProfile.updateMany({
      where: { userId: req.userId },
      data: { isPrimary: false },
    });
  }

  const resume = await prisma.resumeProfile.create({
    data: { userId: req.userId, ...body, isPrimary: body.isPrimary ?? false },
  });
  res.status(201).json({ resume });
}

export async function updateResume(req, res) {
  const body = resumeSchema.partial().parse(req.body);
  const existing = await prisma.resumeProfile.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) throw new AppError('Resume not found', 404);

  if (body.isPrimary) {
    await prisma.resumeProfile.updateMany({
      where: { userId: req.userId },
      data: { isPrimary: false },
    });
  }

  const resume = await prisma.resumeProfile.update({
    where: { id: req.params.id },
    data: body,
  });
  res.json({ resume });
}

export async function matchJob(req, res) {
  const result = await computeMatchForJob(req.userId, req.params.jobId);
  res.json(result);
}

export async function uploadResume(req, res) {
  if (!req.file) {
    throw new AppError('Resume file is required', 400);
  }

  let parsed;
  try {
    parsed = await parseResumeFile(req.file.path, req.file.mimetype);
  } catch (err) {
    throw new AppError(err.message || 'Failed to parse resume', 422);
  }

  const isPrimary = req.body?.isPrimary !== 'false';

  if (isPrimary) {
    await prisma.resumeProfile.updateMany({
      where: { userId: req.userId },
      data: { isPrimary: false },
    });
  }

  const resume = await prisma.resumeProfile.create({
    data: {
      userId: req.userId,
      title: parsed.title,
      summary: parsed.summary,
      skills: parsed.skills,
      experienceText: parsed.experienceText,
      educationText: parsed.educationText,
      rawText: parsed.rawText,
      fileName: req.file.originalname,
      fileMime: req.file.mimetype,
      filePath: req.file.path,
      isPrimary,
    },
  });

  res.status(201).json({ resume });
}
