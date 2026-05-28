/**
 * Priority sort for follow-up reminders.
 * Higher score = more urgent (due sooner, higher-value application).
 */

const STATUS_WEIGHT = {
  APPLIED: 1,
  INTERVIEW: 1.4,
  WISHLIST: 0.6,
  OFFER: 0.3,
  REJECTED: 0.1,
};

export function followUpPriorityScore(reminder, application = {}) {
  const now = Date.now();
  const dueMs = new Date(reminder.dueAt).getTime();
  const hoursUntilDue = (dueMs - now) / (1000 * 60 * 60);

  let urgency = 0;
  if (hoursUntilDue <= 0) urgency = 100;
  else if (hoursUntilDue <= 24) urgency = 80;
  else if (hoursUntilDue <= 72) urgency = 50;
  else urgency = Math.max(10, 40 - hoursUntilDue / 24);

  const statusBoost = (STATUS_WEIGHT[application.status] || 1) * 20;
  const matchBoost = (application.matchScore || 0) * 15;
  const overdueBoost = hoursUntilDue < 0 ? Math.min(50, Math.abs(hoursUntilDue) / 2) : 0;

  return urgency + statusBoost + matchBoost + overdueBoost;
}

export function sortFollowUps(reminders, applicationById = {}) {
  return [...reminders]
    .map((r) => {
      const app = applicationById[r.applicationId] || r.application || {};
      const priorityScore = followUpPriorityScore(r, app);
      return { ...r, priorityScore };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}
