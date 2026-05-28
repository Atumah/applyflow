import { prisma } from '../config/db.js';
import { cacheGet, cacheSet } from '../config/redis.js';

export async function getStats(req, res) {
  const cacheKey = `dashboard:${req.userId}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json(cached);

  const applications = await prisma.jobApplication.findMany({
    where: { userId: req.userId },
    select: { status: true, matchScore: true },
  });

  const counts = {
    WISHLIST: 0,
    APPLIED: 0,
    INTERVIEW: 0,
    OFFER: 0,
    REJECTED: 0,
  };

  let matchSum = 0;
  let matchCount = 0;

  for (const a of applications) {
    counts[a.status]++;
    if (a.matchScore != null) {
      matchSum += a.matchScore;
      matchCount++;
    }
  }

  const pendingFollowUps = await prisma.followUpReminder.count({
    where: { application: { userId: req.userId }, completed: false, dueAt: { lte: new Date() } },
  });

  const pendingAudits = await prisma.autoApplyAudit.count({
    where: { userId: req.userId, status: 'PENDING' },
  });

  const stats = {
    total: applications.length,
    byStatus: counts,
    avgMatchScore: matchCount ? Math.round((matchSum / matchCount) * 100) / 100 : null,
    overdueFollowUps: pendingFollowUps,
    pendingAutoApply: pendingAudits,
  };

  await cacheSet(cacheKey, stats, 60);
  res.json(stats);
}
