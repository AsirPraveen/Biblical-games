// For testing in the dev server's page: plays rooms with real pointer moves.
// (0, eval)(await (await fetch('/tools/selfplay.js')).text()); await selfplay(3)
window.selfplay = async (count, fast = true) => {
  const { solve } = await import('/src/solver.ts'), R = await import('/src/rules.ts');
  const levels = (await import('/src/levels.json?import')).default, log = [];
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (f, ms = 5000) => { for (let t = 0; t < ms; t += 40) { const v = f(); if (v) return v; await nap(40); } throw new Error(`waited for ${f}`); };
  for (let n = 0; n < count; n++) {
    await until(() => document.querySelector('.skip, .stage'));
    document.querySelector('.skip')?.click();
    const stage = await until(() => document.querySelector('.stage'));
    await until(() => stage.querySelector('.piece').getBoundingClientRect().width > 0 && stage.querySelector('.board').getBoundingClientRect().width > 0);
    await nap(420);
    const i = Number(document.querySelector('h1').textContent.replace(/\D/g, '')) - 1, level = levels[i];
    const seen = []; const answer = solve(level).answers[0], buttons = [...stage.querySelectorAll('.piece')];
    const box = stage.querySelector('.board').getBoundingClientRect(), c = box.width / (level.room[0].length + 0.48);
    for (const p of R.piecesOf(level)) {
      const [sx, sy] = R.shapeOf(p)[0], from = buttons[p.id].getBoundingClientRect(), to = answer.get(p.id);
      const k = from.width / R.widthOf(p.kind), a = [from.x + (sx + 0.5) * k, from.y + (sy + 0.5) * k];
      const b = [box.x + 0.24 * c + (to[0] + sx + 0.5) * c, box.y + 0.54 * c + (to[1] + sy + 0.5) * c];
      const fire = (type, [x, y]) => stage.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true, cancelable: true, pointerType: 'mouse' }));
      seen.push([p.id, Math.round(from.x), Math.round(from.y), Math.round(from.width), stage.isConnected]);
      fire('pointerdown', a); fire('pointermove', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); fire('pointermove', b); fire('pointerup', b);
      if (!fast) await nap(250);
    }
    if (!stage.classList.contains('won')) throw new Error(`room ${i + 1} was not won: ${document.querySelector('.say').textContent} ${JSON.stringify(seen)} now ${JSON.stringify(buttons.map((b) => [b.className, Math.round(b.getBoundingClientRect().x), b.isConnected]))}`);
    log.push(i + 1);
    const next = await until(() => document.querySelector('.result .main'));
    if (n < count - 1) { next.click(); await until(() => !stage.isConnected); }
  }
  return `won ${log.join(' ')}`;
};
