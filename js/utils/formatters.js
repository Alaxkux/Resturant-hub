export function formatNaira(amount) {
  const value = Number(amount);
  return `₦${Math.round(Number.isFinite(value) ? value : 0).toLocaleString('en-US')}`;
}

export function formatDeliveryFee(fee) {
  return Number(fee) === 0 ? 'Free delivery' : `${formatNaira(fee)} delivery`;
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}, ${time}`;
}

export function formatRelativeTime(isoString, now = Date.now()) {
  const then = Date.parse(isoString);
  if (Number.isNaN(then)) return '';
  const minutes = Math.max(0, Math.round((now - then) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

/** "08:00" -> "8:00 am" */
export function formatClock(time) {
  const [hourText, minuteText] = String(time).split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return String(time);
  const normalised = hour % 24;
  const suffix = normalised >= 12 ? 'pm' : 'am';
  const twelve = normalised % 12 === 0 ? 12 : normalised % 12;
  return `${twelve}:${String(minute).padStart(2, '0')} ${suffix}`;
}
