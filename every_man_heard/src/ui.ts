/* Small helpers every screen uses. */
import { LAW, say } from './laws';
import { bare, SOUNDS } from './play';
import type { Save } from './save';

export interface App { root: HTMLElement; save: Save; keep: () => void; go: (to: string) => void; onLeave: (f: () => void) => void }

export const el = <T extends HTMLElement>(html: string): T => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as T; };
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const calmed = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A line of words after these laws. Words that have changed are marked. */
export const speech = (text: string, laws: string[], sounds: Record<string, string[]> = SOUNDS) =>
  text.split(' ').map((w) => { const s = say(w, sounds[bare(w)], laws); return `<span class="w${s.same ? '' : ' odd'}">${esc(s.t)}</span>`; }).join(' ');

/** The face of a law card: how it was, how they say it. */
export const face = (id: string) => {
  const l = LAW[id];
  return `<span class="law"><b>${l.ours}</b><i aria-label="becomes">→</i><b class="${l.theirs === 'lost' ? 'gone' : ''}">${l.theirs}</b></span>${l.note ? `<small>${l.note}</small>` : ''}`;
};
export const spoken = (id: string) => `${LAW[id].ours} becomes ${LAW[id].theirs}${LAW[id].note ? `, ${LAW[id].note}` : ''}`;
export const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16.5 8.5q3 3.5 0 7M19 5.5q5.5 6.5 0 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="m16.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
};
