/** Private words and settings. They stay on this device. */
export interface Kept { at: number; ref: string; link: string; words: string }
export interface Data { kept: Kept[]; read: number[]; sound: boolean; size: number; sky: 'clock' | 'dawn' | 'day' | 'dusk' | 'night'; knowsSelah: boolean; times: [string, string, string] }
const KEY = 'evening_and_morning_v1';
const fresh = (): Data => ({ kept: [], read: [], sound: true, size: 1, sky: 'clock', knowsSelah: false, times: ['07:00', '12:30', '21:00'] });

export function parse(raw: string | null): Data {
  const d = fresh();
  try {
    const got: unknown = JSON.parse(raw ?? 'null');
    if (!got || typeof got !== 'object') return d;
    const g = got as Partial<Data>;
    if (Array.isArray(g.kept)) d.kept = g.kept.filter((k) => k && typeof k.words === 'string' && typeof k.at === 'number' && typeof k.ref === 'string' && /^#\/pray\//.test(k.link));
    if (Array.isArray(g.read)) d.read = [...new Set(g.read.filter((n) => Number.isInteger(n) && n > 0 && n < 151))];
    if (typeof g.sound === 'boolean') d.sound = g.sound;
    if (typeof g.knowsSelah === 'boolean') d.knowsSelah = g.knowsSelah;
    if (g.size === 0.85 || g.size === 1.2) d.size = g.size;
    if (['dawn', 'day', 'dusk', 'night'].includes(g.sky!)) d.sky = g.sky!;
    if (Array.isArray(g.times) && g.times.length === 3 && g.times.every((t) => /^\d\d:\d\d$/.test(t))) d.times = g.times;
  } catch { /* A damaged save starts fresh. */ }
  return d;
}
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const data = $state(parse(read()));
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
export const HOUR = { clock: null, dawn: 6.3, day: 11, dusk: 17.8, night: 23 } as const;

/** Three daily reminders for any calendar app. No server and no permission needed. */
export function calendar(times: readonly string[], from: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = `${from.getFullYear()}${two(from.getMonth() + 1)}${two(from.getDate())}`;
  const names = ['Morning prayer', 'Noon prayer', 'Evening prayer'];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Evening and Morning//EN',
    ...times.flatMap((t, i) => ['BEGIN:VEVENT', `UID:prayer-${i}@evening-and-morning`, `DTSTAMP:${day}T000000Z`, `DTSTART:${day}T${t.replace(':', '')}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      `SUMMARY:${names[i]}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${names[i]}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']),
    'END:VCALENDAR', ''].join('\r\n');
}
