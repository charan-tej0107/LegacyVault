import { DOCUMENT_CATEGORIES } from '../config/constants.js';
import { env } from '../config/env.js';
import { contactRepository, documentRepository, reminderRepository } from '../repositories/index.js';
import { activityService } from './activityService.js';
import { readinessService } from './readinessService.js';
import { reminderService } from './reminderService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS_IN_CHART = 6;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const daysUntil = (date, now) => Math.ceil((new Date(date).getTime() - now.getTime()) / DAY_MS);

/** Zero-filled upload counts for the last N months, oldest first. */
async function monthlyUploads(userId, now) {
  const start = new Date(now.getFullYear(), now.getMonth() - (MONTHS_IN_CHART - 1), 1);
  const rows = await documentRepository.monthlyUploads(userId, start);
  const lookup = new Map(rows.map((r) => [`${r._id.year}-${r._id.month}`, r.count]));

  return Array.from({ length: MONTHS_IN_CHART }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    return { month: MONTH_LABELS[d.getMonth()], count: lookup.get(`${d.getFullYear()}-${d.getMonth() + 1}`) ?? 0 };
  });
}

async function categoryChart(userId) {
  const rows = await documentRepository.categoryBreakdown(userId);
  const lookup = new Map(rows.map((r) => [r.category, r.count]));
  return DOCUMENT_CATEGORIES.map((category) => ({ category, count: lookup.get(category) ?? 0 }));
}

/** Buckets documents by how soon they expire, plus the next few expiries for the widget. */
async function expiryOverview(userId, now) {
  const docs = await documentRepository.find(
    { user: userId, expiryDate: { $ne: null } },
    { sort: { expiryDate: 1 }, select: 'title category expiryDate' },
  );

  const buckets = { Expired: 0, '≤ 30 days': 0, '31–90 days': 0, '90+ days': 0 };
  const upcoming = [];
  for (const doc of docs) {
    const days = daysUntil(doc.expiryDate, now);
    if (days < 0) buckets.Expired += 1;
    else if (days <= 30) buckets['≤ 30 days'] += 1;
    else if (days <= 90) buckets['31–90 days'] += 1;
    else buckets['90+ days'] += 1;

    if (days >= 0 && upcoming.length < 5) upcoming.push({ ...doc, daysLeft: days });
  }

  return {
    chart: Object.entries(buckets).map(([label, count]) => ({ label, count })),
    upcoming,
    expiredCount: buckets.Expired,
  };
}

export const dashboardService = {
  async summary(user) {
    const userId = user._id;
    const now = new Date();

    const [readiness, documents, contacts, pendingReminders, usedBytes, categories, uploads, expiry, reminders, activity] =
      await Promise.all([
        readinessService.calculate(user),
        documentRepository.count({ user: userId }),
        contactRepository.count({ user: userId }),
        reminderRepository.count({ user: userId, status: 'pending' }),
        documentRepository.totalStorage(userId),
        categoryChart(userId),
        monthlyUploads(userId, now),
        expiryOverview(userId, now),
        reminderService.upcoming(userId),
        activityService.recent(userId),
      ]);

    return {
      readiness,
      stats: {
        documents,
        contacts,
        pendingReminders,
        expiredDocuments: expiry.expiredCount,
        storage: { usedBytes, quotaBytes: env.storageQuotaMb * 1024 * 1024 },
      },
      upcomingExpiries: expiry.upcoming,
      upcomingReminders: reminders.map((r) => ({ ...r, daysLeft: daysUntil(r.dueDate, now) })),
      recentActivity: activity,
      charts: { categories, monthlyUploads: uploads, expiring: expiry.chart },
    };
  },
};
