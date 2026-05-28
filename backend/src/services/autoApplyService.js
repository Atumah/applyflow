import { prisma } from '../config/db.js';
import { evaluateApplyConstraints } from '../algorithms/applyRules.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { computeMatchForJob } from './matchService.js';

function startOfDay() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function getConsent(userId) {
  return prisma.autoApplyConsent.findUnique({ where: { userId } });
}

export async function setConsent(userId, mode, ipAddress) {
  if (!['OFF', 'ASSIST', 'AUTO'].includes(mode)) {
    throw new AppError('Invalid mode', 400);
  }
  const now = new Date();
  return prisma.autoApplyConsent.upsert({
    where: { userId },
    create: {
      userId,
      mode,
      consentedAt: mode !== 'OFF' ? now : null,
      revokedAt: mode === 'OFF' ? now : null,
      ipAddress,
    },
    update: {
      mode,
      consentedAt: mode !== 'OFF' ? now : undefined,
      revokedAt: mode === 'OFF' ? now : null,
      ipAddress,
    },
  });
}

export async function countApplicationsToday(userId) {
  return prisma.autoApplyAudit.count({
    where: {
      userId,
      action: 'SUBMITTED',
      createdAt: { gte: startOfDay() },
    },
  });
}

export async function queueAutoApply(userId, applicationId) {
  const consent = await getConsent(userId);
  const application = await prisma.jobApplication.findFirst({
    where: { id: applicationId, userId },
    include: { job: true },
  });
  if (!application) throw new AppError('Application not found', 404);

  const rules = await prisma.applyRule.findMany({ where: { userId, enabled: true } });
  const rule = rules[0] || {
    maxPerDay: env.autoApplyMaxPerDay,
    minMatch: env.autoApplyMinMatch,
    requireHumanApproval: true,
    allowedDomains: [],
    blockedCompanies: [],
  };

  let matchScore = application.matchScore;
  if (matchScore == null) {
    const m = await computeMatchForJob(userId, application.jobId);
    matchScore = m.score;
    await prisma.jobApplication.update({
      where: { id: applicationId },
      data: { matchScore },
    });
  }

  const applicationsToday = await countApplicationsToday(userId);
  const evaluation = evaluateApplyConstraints(
    {
      applicationsToday,
      matchScore,
      jobUrl: application.job.url || '',
      company: application.job.company,
      hasConsent: consent?.mode && consent.mode !== 'OFF',
      mode: consent?.mode || 'OFF',
      humanApproved: false,
      globalMaxPerDay: env.autoApplyMaxPerDay,
      globalMinMatch: env.autoApplyMinMatch,
    },
    rule,
  );

  const action = evaluation.satisfied ? 'QUEUED' : 'BLOCKED';
  const status = evaluation.satisfied ? 'PENDING' : 'FAILED';

  const audit = await prisma.autoApplyAudit.create({
    data: {
      userId,
      applicationId,
      action,
      status,
      reason: evaluation.violations.join('; ') || null,
      metadata: { matchScore, mode: consent?.mode, violations: evaluation.violations },
    },
  });

  return { audit, evaluation, requiresApproval: consent?.mode === 'ASSIST' || rule.requireHumanApproval };
}

export async function approveAutoApply(userId, auditId) {
  const audit = await prisma.autoApplyAudit.findFirst({
    where: { id: auditId, userId, status: 'PENDING' },
    include: { application: { include: { job: true } } },
  });
  if (!audit) throw new AppError('Pending audit not found', 404);

  const consent = await getConsent(userId);
  const rules = await prisma.applyRule.findMany({ where: { userId, enabled: true } });
  const rule = rules[0] || { requireHumanApproval: true };

  const evaluation = evaluateApplyConstraints(
    {
      applicationsToday: await countApplicationsToday(userId),
      matchScore: audit.metadata?.matchScore ?? 0,
      jobUrl: audit.application?.job?.url || '',
      company: audit.application?.job?.company || '',
      hasConsent: consent?.mode && consent.mode !== 'OFF',
      mode: consent?.mode || 'OFF',
      humanApproved: true,
      globalMaxPerDay: env.autoApplyMaxPerDay,
      globalMinMatch: env.autoApplyMinMatch,
    },
    { ...rule, requireHumanApproval: false },
  );

  if (!evaluation.satisfied) {
    await prisma.autoApplyAudit.update({
      where: { id: auditId },
      data: { action: 'BLOCKED', status: 'FAILED', reason: evaluation.violations.join('; ') },
    });
    throw new AppError(evaluation.violations[0], 400);
  }

  const updated = await prisma.autoApplyAudit.update({
    where: { id: auditId },
    data: { action: 'SUBMITTED', status: 'SUCCESS', reason: 'Human approved' },
  });

  if (audit.applicationId) {
    await prisma.jobApplication.update({
      where: { id: audit.applicationId },
      data: { status: 'APPLIED', appliedAt: new Date() },
    });
  }

  return updated;
}

export async function rejectAutoApply(userId, auditId, reason) {
  const audit = await prisma.autoApplyAudit.findFirst({
    where: { id: auditId, userId },
  });
  if (!audit) throw new AppError('Audit not found', 404);

  return prisma.autoApplyAudit.update({
    where: { id: auditId },
    data: { action: 'REJECTED', status: 'CANCELLED', reason: reason || 'Rejected by user' },
  });
}

export async function listAudits(userId, limit = 50) {
  return prisma.autoApplyAudit.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      application: { include: { job: { select: { company: true, title: true } } } },
    },
  });
}
