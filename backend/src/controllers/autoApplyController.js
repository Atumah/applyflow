import { z } from 'zod';
import * as autoApply from '../services/autoApplyService.js';

export async function getConsent(req, res) {
  const consent = await autoApply.getConsent(req.userId);
  res.json({ consent: consent || { mode: 'OFF' } });
}

export async function setConsent(req, res) {
  const body = z.object({ mode: z.enum(['OFF', 'ASSIST', 'AUTO']) }).parse(req.body);
  const ip = req.ip || req.headers['x-forwarded-for'];
  const consent = await autoApply.setConsent(req.userId, body.mode, String(ip));
  res.json({ consent });
}

export async function queue(req, res) {
  const result = await autoApply.queueAutoApply(req.userId, req.params.applicationId);
  res.status(201).json(result);
}

export async function approve(req, res) {
  const audit = await autoApply.approveAutoApply(req.userId, req.params.auditId);
  res.json({ audit });
}

export async function reject(req, res) {
  const body = z.object({ reason: z.string().optional() }).parse(req.body);
  const audit = await autoApply.rejectAutoApply(req.userId, req.params.auditId, body.reason);
  res.json({ audit });
}

export async function listAudits(req, res) {
  const audits = await autoApply.listAudits(req.userId);
  res.json({ audits });
}
