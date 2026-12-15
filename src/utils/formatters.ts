export function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatShortDate(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function formatTimeOnly(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatRelativeTime(
  targetMs: number,
  nowMs: number = Date.now()
): string {
  const diffMs = targetMs - nowMs;
  const absMs = Math.abs(diffMs);
  const isFuture = diffMs >= 0;

  if (absMs < 60_000) {
    const secs = Math.max(1, Math.round(absMs / 1000));
    return isFuture ? `in ${secs}s` : `${secs}s ago`;
  }
  if (absMs < 3_600_000) {
    const mins = Math.round(absMs / 60_000);
    return isFuture ? `in ${mins}m` : `${mins}m ago`;
  }
  if (absMs < 86_400_000) {
    const hours = Math.floor(absMs / 3_600_000);
    const mins = Math.round((absMs % 3_600_000) / 60_000);
    const label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    return isFuture ? `in ${label}` : `${label} ago`;
  }
  const days = Math.round(absMs / 86_400_000);
  return isFuture ? `in ${days}d` : `${days}d ago`;
}

export function toLocalDateTimeInputValue(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}
