import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { authenticate } from '../middleware/auth.js';

import * as auth from '../controllers/authController.js';
import * as jobs from '../controllers/jobController.js';
import * as applications from '../controllers/applicationController.js';
import * as resumes from '../controllers/resumeController.js';
import * as coverLetters from '../controllers/coverLetterController.js';
import * as followUps from '../controllers/followUpController.js';
import * as interviews from '../controllers/interviewController.js';
import * as autoApply from '../controllers/autoApplyController.js';
import * as dashboard from '../controllers/dashboardController.js';
import * as rules from '../controllers/ruleController.js';
import * as jobImport from '../controllers/importController.js';
import * as dossier from '../controllers/dossierController.js';
import * as extension from '../controllers/extensionController.js';
import * as health from '../controllers/healthController.js';
import { resumeUpload } from '../middleware/upload.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'applyflow-api', timestamp: new Date().toISOString() });
});

router.get('/health/ollama', asyncHandler(health.ollamaHealth));

router.post('/auth/register', asyncHandler(auth.register));
router.post('/auth/login', asyncHandler(auth.login));
router.get('/auth/me', authenticate, asyncHandler(auth.me));

router.get('/dashboard/stats', authenticate, asyncHandler(dashboard.getStats));

router.get('/jobs', authenticate, asyncHandler(jobs.listJobs));
router.post('/jobs', authenticate, asyncHandler(jobs.createJob));
router.post('/jobs/import', authenticate, asyncHandler(jobImport.importJob));
router.get('/jobs/:id', authenticate, asyncHandler(jobs.getJob));
router.patch('/jobs/:id', authenticate, asyncHandler(jobs.updateJob));
router.delete('/jobs/:id', authenticate, asyncHandler(jobs.deleteJob));

router.get('/applications', authenticate, asyncHandler(applications.listApplications));
router.get('/applications/pipeline', authenticate, asyncHandler(applications.getPipeline));
router.get('/applications/:id', authenticate, asyncHandler(applications.getApplication));
router.patch('/applications/:id/status', authenticate, asyncHandler(applications.updateStatus));
router.post('/applications/:id/match', authenticate, asyncHandler(applications.refreshMatch));

router.post(
  '/applications/:applicationId/dossier',
  authenticate,
  asyncHandler(dossier.generate),
);
router.get(
  '/applications/:applicationId/dossier/:exportId',
  authenticate,
  asyncHandler(dossier.download),
);

router.get('/resumes', authenticate, asyncHandler(resumes.listResumes));
router.post('/resumes', authenticate, asyncHandler(resumes.createResume));
router.post(
  '/resumes/upload',
  authenticate,
  resumeUpload.single('file'),
  asyncHandler(resumes.uploadResume),
);
router.patch('/resumes/:id', authenticate, asyncHandler(resumes.updateResume));
router.get('/resumes/match/:jobId', authenticate, asyncHandler(resumes.matchJob));

router.post(
  '/applications/:applicationId/cover-letters/generate',
  authenticate,
  asyncHandler(coverLetters.generateDraft),
);
router.patch('/cover-letters/:id', authenticate, asyncHandler(coverLetters.updateLetter));

router.get('/follow-ups', authenticate, asyncHandler(followUps.listFollowUps));
router.post('/follow-ups', authenticate, asyncHandler(followUps.createFollowUp));
router.patch('/follow-ups/:id/complete', authenticate, asyncHandler(followUps.completeFollowUp));

router.get(
  '/applications/:applicationId/interview',
  authenticate,
  asyncHandler(interviews.getPrep),
);
router.put(
  '/applications/:applicationId/interview',
  authenticate,
  asyncHandler(interviews.upsertPrep),
);

router.get('/auto-apply/consent', authenticate, asyncHandler(autoApply.getConsent));
router.put('/auto-apply/consent', authenticate, asyncHandler(autoApply.setConsent));
router.get('/auto-apply/audits', authenticate, asyncHandler(autoApply.listAudits));
router.post('/auto-apply/queue/:applicationId', authenticate, asyncHandler(autoApply.queue));
router.post('/auto-apply/approve/:auditId', authenticate, asyncHandler(autoApply.approve));
router.post('/auto-apply/reject/:auditId', authenticate, asyncHandler(autoApply.reject));

router.get('/apply-rules', authenticate, asyncHandler(rules.listRules));
router.post('/apply-rules', authenticate, asyncHandler(rules.createRule));
router.patch('/apply-rules/:id', authenticate, asyncHandler(rules.updateRule));

router.post('/extension/analyze', authenticate, asyncHandler(extension.analyze));
router.post('/extension/motivation', authenticate, asyncHandler(extension.motivationPdf));

export default router;
