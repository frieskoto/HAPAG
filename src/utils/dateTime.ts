/** ISO timestamps are displayed in the service's Philippine timezone; legacy labels stay readable. */
export function formatDateTime(value?: string | null): string {
  if (!value) return 'Not scheduled';
  if (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return value;
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' }).format(date)
    : value;
}
