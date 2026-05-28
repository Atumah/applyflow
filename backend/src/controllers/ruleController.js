import { z } from 'zod';
import { prisma } from '../config/db.js';
import { AppError } from '../utils/errors.js';

const ruleSchema = z.object({
  name: z.string().min(1),
  enabled: z.boolean().optional(),
  maxPerDay: z.number().int().min(1).max(50).optional(),
  minMatch: z.number().min(0).max(1).optional(),
  allowedDomains: z.array(z.string()).optional(),
  blockedCompanies: z.array(z.string()).optional(),
  requireHumanApproval: z.boolean().optional(),
});

export async function listRules(req, res) {
  const rules = await prisma.applyRule.findMany({ where: { userId: req.userId } });
  res.json({ rules });
}

export async function createRule(req, res) {
  const body = ruleSchema.parse(req.body);
  const rule = await prisma.applyRule.create({ data: { userId: req.userId, ...body } });
  res.status(201).json({ rule });
}

export async function updateRule(req, res) {
  const body = ruleSchema.partial().parse(req.body);
  const existing = await prisma.applyRule.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!existing) throw new AppError('Rule not found', 404);
  const rule = await prisma.applyRule.update({ where: { id: req.params.id }, data: body });
  res.json({ rule });
}
