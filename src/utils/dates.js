const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// '2027-01-01' is read as a day here, not as midnight in London.
function toDate(value) {
  if (value instanceof Date) return value;
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return new Date(value);
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysFromToday = (d) => Math.round((dayStart(d) - dayStart(new Date())) / 86400000);

// Fri, 1 Jan
export function shortDate(value) {
  const d = toDate(value);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

// Today, Tomorrow, Yesterday, or Fri, 1 Jan
export function dayName(value) {
  const names = { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
  return names[daysFromToday(toDate(value))] ?? shortDate(value);
}

export const isToday = (value) => daysFromToday(toDate(value)) === 0;

// 1:30 PM, from a time like '13:30' or a full date
export function clock(value) {
  const [h, m] = /^\d\d:\d\d$/.test(value)
    ? value.split(':').map(Number)
    : [toDate(value).getHours(), toDate(value).getMinutes()];
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export const dayAndTime = (value) => `${dayName(value)}, ${clock(value)}`;

// Today, 8:05 AM, or only the day when the trip has no start time yet
export const tripTime = ({ date, start_time }) => (start_time ? `${dayName(date)}, ${clock(start_time)}` : dayName(date));

// Mon 28 – Sun 3 Jan
export function thisWeek() {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  return `Mon ${monday.getDate()} – Sun ${sunday.getDate()} ${MONTHS[sunday.getMonth()]}`;
}
