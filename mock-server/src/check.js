// Small helpers the routes share. An error thrown here becomes the server's answer (see app.js).

export function stop(status, message) {
  throw Object.assign(new Error(message), { status });
}

export const hasText = (value) => typeof value === 'string' && value.trim() !== '';

// Every driver update carries the time it was tapped, not the time it arrived.
export function tappedAt(body) {
  const time = new Date(body?.tapped_at);
  if (!hasText(body?.tapped_at) || Number.isNaN(time.getTime())) stop(422, 'tapped_at is missing or wrong');
  return time.toISOString();
}

export function addHistory(record, status, { at, by, remarks = '' }) {
  record.status = status;
  record.history.push({ status, at, by, source: 'mobile', remarks });
}
