/** Does the slow thinking away from the screen, so nothing stutters. */
import type { Cell, Level } from './rules';
import { daily } from './generate';
import { hint } from './solver';

export type Ask = { id: number } & ({ what: 'hint'; level: Level; placing: [number, Cell][] } | { what: 'daily'; date: [number, number, number] });
onmessage = ({ data }: MessageEvent<Ask>) => {
  const answer = data.what === 'hint' ? hint(data.level, new Map(data.placing)) : daily(...data.date);
  postMessage({ id: data.id, answer });
};
