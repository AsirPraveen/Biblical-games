/** How long do pretend players take? npx vite-node tools/balance.ts */
import { careful, casual } from '../src/bots';
import { type State, newGame, nextDay } from '../src/rules';

for (const [name, bot] of [['careful', careful], ['casual', casual], ['no plan', (s: State) => { if (s.day % 8 === 1) casual(s); }]] as const) for (const hard of [false, true]) {
  const days: number[] = [], harm: number[] = [], heart: number[] = [];
  for (let seed = 1; seed <= 300; seed++) {
    const s = newGame(seed * 7919);
    while (!s.finished && s.day < 200) { bot(s); if (s.day === 24 && name !== 'no plan') s.spears = false; nextDay(s, hard); }
    days.push(s.finished || 200); harm.push(s.harm); heart.push(s.heart);
  }
  days.sort((a, b) => a - b);
  const avg = (l: number[]) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1);
  console.log(name.padEnd(8), hard ? 'hard ' : 'plain', 'days', days[3], days[75], days[150], days[225], days[296], ' harm', avg(harm), 'heart', avg(heart), `in time ${Math.round(days.filter((d) => d <= 52).length / 3)}%`);
}
