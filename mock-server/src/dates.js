// Dates as text in the laptop's own time zone: 2027-01-01.
const pad = (n) => String(n).padStart(2, '0');

export const dateText = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => dateText(new Date());

export function addDays(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return dateText(new Date(y, m - 1, d + days));
}

export const compact = (date) => date.replaceAll('-', ''); // 2027-01-01 -> 20270101

// 2027-01-01 -> Fri, 1 Jan
export const dayText = (date) => {
  const d = new Date(`${date}T00:00:00`);
  return `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}`;
};
