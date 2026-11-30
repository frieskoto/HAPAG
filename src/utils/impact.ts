import type { Donation } from '../types';

const dayFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' });

function datedValue(value: string): Date | null {
  const datePart = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!datePart) return null;
  const calendar = new Date(Date.UTC(Number(datePart[1]), Number(datePart[2]) - 1, Number(datePart[3])));
  if (calendar.toISOString().slice(0, 10) !== datePart[0]) return null;
  const legacy = /^(\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value);
  let normalized = value;
  if (legacy) {
    const hour = Number(legacy[2]);
    if (hour < 1 || hour > 12 || Number(legacy[3]) > 59) return null;
    const hour24 = (hour % 12) + (legacy[4].toUpperCase() === 'PM' ? 12 : 0);
    normalized = `${legacy[1]}T${String(hour24).padStart(2, '0')}:${legacy[3]}:00+08:00`;
  } else if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?$/.test(value)) {
    normalized = value.replace(' ', 'T') + '+08:00';
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    normalized = value + 'T00:00:00+08:00';
  }
  const date = new Date(normalized);
  return Number.isFinite(date.getTime()) ? date : null;
}

export function calculateImpact(donations: Donation[], period: string, now = new Date()) {
  const today = dayFormatter.format(now);
  let excludedUndated = 0;
  let listingDateFallbacks = 0;
  const included = donations.filter((donation) => {
    if (donation.status !== 'Distributed') return false;
    const distributionDates = donation.timeline
      .filter((event) => /distribut/i.test(event.status))
      .map((event) => datedValue(event.time))
      .filter((date): date is Date => date !== null)
      .sort((a, b) => b.getTime() - a.getTime());
    const date = distributionDates[0] ?? datedValue(donation.createdAt);
    if (!date) { excludedUndated++; return false; }
    if (date > now) return false;
    const day = dayFormatter.format(date);
    const dayDifference = (Date.parse(today) - Date.parse(day)) / 86_400_000;
    const inPeriod = period === 'Daily' ? day === today
      : period === 'Weekly' ? dayDifference >= 0 && dayDifference < 7
      : period === 'Yearly' ? day.slice(0, 4) === today.slice(0, 4)
      : day.slice(0, 7) === today.slice(0, 7);
    if (inPeriod && distributionDates.length === 0) listingDateFallbacks++;
    return inPeriod;
  });
  const counts = new Map<string, number>();
  included.forEach((donation) => counts.set(donation.category, (counts.get(donation.category) ?? 0) + 1));
  const safeValue = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
  return {
    completed: included.length,
    servings: included.reduce((sum, donation) => sum + safeValue(donation.estimatedServings), 0),
    valuePhp: included.reduce((sum, donation) => sum + safeValue(donation.estimatedValuePhp), 0),
    organizations: new Set(included.map((donation) => donation.matchedOrgId).filter(Boolean)).size,
    categories: [...counts].map(([label, count]) => ({ label, count, percent: Math.round(count / included.length * 100) })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    excludedUndated,
    listingDateFallbacks,
  };
}
