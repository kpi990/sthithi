// Browsers cannot reliably schedule a daily notification, so the web app offers a calendar event instead.
import { localDate } from './logic';
export const kind: 'notification' | 'calendar' = 'calendar';
export const setReminder = async (_time: string | null): Promise<boolean> => true;
export function calendarLink(time: string) {
  const d = localDate().replace(/-/g, ''), [h, m] = time.split(':').map(Number), p = (n: number) => String(n).padStart(2, '0');
  const end = Math.min(h * 60 + m + 15, 1439);
  const q = new URLSearchParams({ action: 'TEMPLATE', text: 'Daily practice', dates: `${d}T${p(h)}${p(m)}00/${d}T${p(Math.floor(end / 60))}${p(end % 60)}00`, recur: 'RRULE:FREQ=DAILY' });
  return `https://calendar.google.com/calendar/render?${q}`;
}
