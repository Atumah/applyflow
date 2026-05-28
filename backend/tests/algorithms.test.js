import { scoreResumeAgainstJob, tokenize, cosineSimilarity } from '../src/algorithms/resumeMatch.js';
import { evaluateApplyConstraints } from '../src/algorithms/applyRules.js';
import { sortFollowUps } from '../src/algorithms/followUpPriority.js';

describe('resumeMatch', () => {
  test('tokenize filters stop words', () => {
    expect(tokenize('The quick React developer')).toContain('react');
    expect(tokenize('The quick React developer')).not.toContain('the');
  });

  test('cosine similarity identical vectors', () => {
    expect(cosineSimilarity([1, 2], [1, 2])).toBeCloseTo(1);
  });

  test('higher score when resume matches job keywords', () => {
    const resume = 'react node postgresql express javascript senior engineer';
    const job = 'Looking for React Node PostgreSQL Express engineer';
    const weak = 'python django machine learning';
    expect(scoreResumeAgainstJob(resume, job)).toBeGreaterThan(scoreResumeAgainstJob(weak, job));
  });
});

describe('applyRules', () => {
  test('blocks when consent off', () => {
    const r = evaluateApplyConstraints({
      hasConsent: false,
      mode: 'OFF',
      matchScore: 0.9,
      applicationsToday: 0,
    });
    expect(r.satisfied).toBe(false);
    expect(r.violations.length).toBeGreaterThan(0);
  });

  test('passes with approval in assist after human approve', () => {
    const r = evaluateApplyConstraints(
      {
        hasConsent: true,
        mode: 'AUTO',
        humanApproved: true,
        matchScore: 0.8,
        applicationsToday: 1,
        jobUrl: 'https://nimbuslabs.io/jobs/1',
        company: 'Nimbus',
      },
      { maxPerDay: 5, minMatch: 0.5, requireHumanApproval: false, allowedDomains: ['nimbuslabs.io'] },
    );
    expect(r.satisfied).toBe(true);
  });
});

describe('followUpPriority', () => {
  test('overdue reminders sort first', () => {
    const now = Date.now();
    const reminders = [
      { id: '1', applicationId: 'a', dueAt: new Date(now + 7 * 86400000), message: 'later' },
      { id: '2', applicationId: 'b', dueAt: new Date(now - 86400000), message: 'overdue' },
    ];
    const sorted = sortFollowUps(reminders, {
      a: { status: 'APPLIED', matchScore: 0.5 },
      b: { status: 'INTERVIEW', matchScore: 0.8 },
    });
    expect(sorted[0].id).toBe('2');
  });
});
