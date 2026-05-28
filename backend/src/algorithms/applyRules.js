/**
 * Constraint satisfaction for auto-apply rules.
 * Returns { satisfied, violations } — all constraints must pass.
 */

export function evaluateApplyConstraints(context, rules = {}) {
  const violations = [];
  const {
    applicationsToday = 0,
    matchScore = 0,
    jobUrl = '',
    company = '',
    hasConsent = false,
    mode = 'OFF',
    humanApproved = false,
    globalMaxPerDay = 5,
    globalMinMatch = 0.55,
  } = context;

  const maxPerDay = rules.maxPerDay ?? globalMaxPerDay;
  const minMatch = rules.minMatch ?? globalMinMatch;
  const requireApproval = rules.requireHumanApproval !== false;
  const allowedDomains = rules.allowedDomains || [];
  const blockedCompanies = (rules.blockedCompanies || []).map((c) => c.toLowerCase());

  if (mode === 'OFF') {
    violations.push('Auto-apply is disabled');
  }

  if (!hasConsent) {
    violations.push('User has not granted auto-apply consent');
  }

  if (applicationsToday >= maxPerDay) {
    violations.push(`Daily apply limit reached (${maxPerDay})`);
  }

  if (matchScore < minMatch) {
    violations.push(`Match score ${matchScore.toFixed(2)} below minimum ${minMatch}`);
  }

  if (blockedCompanies.includes(company.toLowerCase())) {
    violations.push(`Company "${company}" is blocked`);
  }

  if (allowedDomains.length > 0 && jobUrl) {
    try {
      const host = new URL(jobUrl).hostname.replace(/^www\./, '');
      const ok = allowedDomains.some((d) => host === d || host.endsWith(`.${d}`));
      if (!ok) violations.push(`Domain not in allowlist: ${host}`);
    } catch {
      violations.push('Invalid job URL');
    }
  }

  if (requireApproval && mode === 'AUTO' && !humanApproved) {
    violations.push('Human approval required before submit');
  }

  if (mode === 'ASSIST' && !humanApproved) {
    violations.push('Assist mode: queue for review (approval pending)');
  }

  return {
    satisfied: violations.length === 0,
    violations,
  };
}

export function pickApplicableRule(rules, job) {
  const enabled = rules.filter((r) => r.enabled);
  if (!enabled.length) return null;
  const company = (job.company || '').toLowerCase();
  return (
    enabled.find((r) => r.blockedCompanies?.some((c) => c.toLowerCase() === company)) ||
    enabled[0]
  );
}
