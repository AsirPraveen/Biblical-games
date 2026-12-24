<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import Board from './Board.vue';
import Scene from './Scene.vue';
import { check, type Puzzle, reach, solve, tonight, type Step } from './puzzle';
import { pour, setSound, tick, wake, win } from './sound';
import { load, save } from './store';
import { CHAPTERS, HOME, NIGHT, TONIGHT_SKY } from './story';
const s = reactive(load()), at = ref<string | null>(null), said = ref(''), mark = ref<{ lamp: number; at?: [number, number] } | null>(null), past = ref<number[][]>([]), rule = ref(false), end = ref(false), head = ref<HTMLElement>();
watch(s, () => { setSound(s.sound); save(s); }, { deep: true, immediate: true });
const now = new Date(), day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5), night = `n${day}`; let made: Puzzle | null = null;
const chapter = computed(() => (at.value && at.value[0] !== 'n' ? +at.value[0] : -1)), level = computed(() => (chapter.value >= 0 ? +at.value![2] : -1)), ch = computed(() => CHAPTERS[chapter.value]);
const puzzle = computed<Puzzle | null>(() => (!at.value ? null : chapter.value >= 0 ? ch.value.levels[level.value] : (made ??= tonight(day)))), oil = computed(() => (at.value && puzzle.value ? s.oil[at.value] ?? puzzle.value.lamps.map(() => 0) : [])), state = computed(() => (puzzle.value ? check(puzzle.value, oil.value) : null)), won = ref(false);
const done = (c: number, i: number) => s.done.includes(`${c}-${i}`), count = (c: number) => CHAPTERS[c].levels.filter((_, i) => done(c, i)).length, free = (c: number, i: number) => i === 0 || done(c, i) || done(c, i - 1) || (i > 1 && done(c, i - 2));
const next = computed(() => { for (let c = 0; c < 5; c++) for (let i = 0; i < 8; i++) if (!done(c, i)) return `${c}-${i}`; return null; });
function start(id: string) { at.value = id; const p = puzzle.value!; if (s.oil[id] && s.oil[id].length !== p.lamps.length) delete s.oil[id]; won.value = !!s.oil[id] && check(p, s.oil[id]).done; if (won.value) { delete s.oil[id]; won.value = false; } past.value = []; said.value = ''; mark.value = null; end.value = false; rule.value = chapter.value >= 0 && level.value === 0 && !done(chapter.value, 0); scrollTo(0, 0); void nextTick(() => head.value?.focus({ preventScroll: true })); }
function home() { at.value = null; tick(); }
let base: number[] | null = null;
function set(i: number, n: number, last: boolean) {
  const id = at.value!, p = puzzle.value!, old = [...oil.value]; base ??= old; const woke = check(p, old).woken.length, fresh = old.map((v, k) => (k === i ? n : v)); if (n !== old[i]) { s.oil[id] = fresh; if (n) pour(n); else tick(); navigator.userActivation?.hasBeenActive && navigator.vibrate?.(8); said.value = ''; mark.value = null; if (check(p, fresh).woken.length > woke) { wake(); said.value = 'Shh! You have woken a child.'; } }
  if (!last) return; if (base.some((v, k) => v !== s.oil[id]?.[k])) past.value.push(base); base = null; if (s.oil[id] && check(p, s.oil[id]).done) finish(id);
}
function finish(id: string) { won.value = true; win(); said.value = ''; if (id[0] === 'n') { if (!s.nights.includes(day)) s.nights.push(day); } else { if (!s.done.includes(id)) s.done.push(id); end.value = count(chapter.value) === 8 && level.value === 7; } }
const undo = () => { const v = past.value.pop(); if (v) { s.oil[at.value!] = v; mark.value = null; said.value = ''; tick(); } }, clear = () => { past.value.push([...oil.value]); s.oil[at.value!] = puzzle.value!.lamps.map(() => 0); mark.value = null; said.value = ''; tick(); };
const drops = (n: number) => (n === 1 ? '1 drop' : `${n} drops`);
function hint() {
  const p = puzzle.value!, o = oil.value, st = solve(p, reach(p)).steps.find((x) => o[x.lamp] < x.low || o[x.lamp] > x.high) as Step | undefined; if (!st) return; const low = o[st.lamp] < st.low, n = low ? st.low : st.high; mark.value = { lamp: st.lamp, at: st.at }; tick();
  said.value = st.why === 'only' ? `No other lamp can light this place, so this one needs at least ${drops(n)}.` : st.why === 'sleeper' ? (n ? `With more than ${drops(n)} this lamp wakes the child.` : 'Any light from this lamp wakes the child. Leave it empty.') : st.why === 'post-full' ? `This post has all the light it wants. ${n ? `Keep this lamp to ${drops(n)} or fewer.` : 'Leave this lamp empty.'}` : st.why === 'post-need' ? `This post needs every lamp that can still reach it. Give this one at least ${drops(n)}.` : st.why === 'oil' ? `The other lamps need their share of the oil. ${n ? `This one can have ${drops(n)} at the most.` : 'Leave this one empty.'}` : low ? `Imagine this lamp with fewer than ${drops(n)}, and follow it through. It goes wrong, so it needs at least ${n}.` : `Imagine this lamp with more than ${drops(n)}, and follow it through. It goes wrong, so ${n ? `${n} is the most` : 'leave it empty'}.`;
}
function forward() { const c = chapter.value, i = level.value; if (c < 0) return home(); if (i < 7) start(`${c}-${i + 1}`); else if (c < 4) start(`${c + 1}-0`); else home(); }
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (rule.value) rule.value = false; else if (at.value) home(); });
const sky = computed(() => (chapter.value >= 0 ? ch.value.sky : TONIGHT_SKY)), name = computed(() => (chapter.value >= 0 ? `${ch.value.name}, ${level.value + 1}` : 'Tonight')), streak = computed(() => { let n = 0; while (s.nights.includes(day - n - (s.nights.includes(day) ? 0 : 1))) n++; return n; });
const rules = computed(() => CHAPTERS.slice(0, chapter.value < 0 ? 4 : Math.min(4, chapter.value + 1)));
</script>
<template>
  <main v-if="!puzzle" class="home">
    <header class="hero"><Scene id="night" :sky="TONIGHT_SKY" /><div class="over"><h1>Ten Lamps</h1><p>{{ '\u201c' }}{{ HOME.quote }}{{ '\u201d' }} <cite>{{ HOME.ref }}</cite></p><div class="go"><button v-if="next" class="gold" @click="start(next)">{{ s.done.length ? 'Continue' : 'Light the first lamp' }}</button><button class="glass" @click="start(night)">{{ s.nights.includes(day) ? 'Tonight\u2019s puzzle is lit' : 'Tonight\u2019s puzzle' }}<small v-if="streak > 1">{{ streak }} nights in a row</small></button></div></div></header>
    <section v-for="(c, k) in CHAPTERS" :key="c.id" class="band"><Scene :id="c.id" :sky="c.sky" :glow="count(k) === 8" /><div class="over"><h2>{{ c.name }}</h2><p>{{ c.ref }}<template v-if="count(k)">. {{ count(k) }} of 8 lit</template></p><ol><li v-for="(_, i) in c.levels" :key="i"><button :class="{ lit: done(k, i) }" :disabled="!free(k, i)" :aria-label="`${c.name}, puzzle ${i + 1}${done(k, i) ? ', lit' : ''}`" @click="start(`${k}-${i}`)"><svg viewBox="0 0 40 40" aria-hidden="true"><path v-if="done(k, i)" d="M20 17C13 11 15 6 20 0c5 6 7 11 0 17z" class="fl" /><path d="M5 22q5-4 13-4h5q6 0 11-3l3 3q-3 11-12 12l2 4H13l2-4q-6-1-8-4-6 0-2-4z" /></svg><span>{{ i + 1 }}</span></button></li></ol></div></section>
    <footer><button class="glass" :aria-pressed="s.sound" @click="s.sound = !s.sound">{{ s.sound ? 'Sound is on' : 'Sound is off' }}</button><p>Verses are from the King James Version. Your progress stays on this device.</p></footer>
  </main>
  <main v-else class="play" :class="{ won }"><Scene :id="chapter < 0 ? 'night' : ch.id" :sky="sky" :glow="won" />
    <header class="bar"><button class="round" aria-label="Back to all puzzles" @click="home"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" /></svg></button><h1 ref="head" tabindex="-1">{{ name }}</h1><button class="round" aria-label="Rules" @click="rule = !rule"><svg viewBox="0 0 24 24"><path d="M9 9.500a3 3 0 1 1 4.200 2.800c-.9.400-1.200 1-1.200 2M12 17.600v.2" /></svg></button></header>
    <div class="jar" role="status" :aria-label="`${puzzle.oil - state!.used} of ${puzzle.oil} drops left in the jar`"><b>Oil</b><span><i v-for="n in puzzle.oil" :key="n" :class="{ on: n <= puzzle.oil - state!.used }" /></span></div>
    <div class="field"><Board :puzzle="puzzle" :oil="oil" :won="won" :mark="mark" :coins="chapter === 0" @set="set" @dry="said = 'The jar is empty. Take oil from another lamp first.'" /></div>
    <div class="foot">
      <div v-if="won" class="card" role="status"><template v-if="end"><h2>{{ ch.name }}</h2><p class="q">{{ '\u201c' }}{{ ch.end.quote }}{{ '\u201d' }} <cite>{{ ch.end.ref }}</cite></p><p>{{ ch.end.think }}</p></template><template v-else-if="chapter < 0"><p class="q">{{ '\u201c' }}{{ NIGHT.quote }}{{ '\u201d' }} <cite>{{ NIGHT.ref.replace('Psalms', 'Psalm') }}</cite></p></template><button class="gold" @click="forward">{{ chapter < 0 ? 'Good night' : level < 7 ? 'Next' : chapter < 4 ? 'The next parable' : 'Go home' }}</button></div>
      <template v-else><p class="say" role="status">{{ said || (chapter === 0 && level < 2 && !state!.used ? 'Drag the light out of a lamp, or tap to add a drop.' : '') }}</p><div class="tools"><button class="glass" :disabled="!past.length" @click="undo">Undo</button><button class="glass" :disabled="!state!.used" @click="clear">Empty all</button><button class="glass" @click="hint">Hint</button></div></template>
    </div>
    <div v-if="rule" class="veil" @click.self="rule = false"><section class="card" role="dialog" aria-label="Rules"><template v-if="chapter >= 0"><h2>{{ ch.name }}</h2><p class="q">{{ '\u201c' }}{{ ch.quote }}{{ '\u201d' }} <cite>{{ ch.ref }}</cite></p></template><h2 v-else>Tonight</h2><ul><li v-for="(r, i) in rules" :key="r.id" :class="{ new: i === chapter }">{{ r.rule }}</li><li v-if="chapter === 4" class="new">{{ ch.rule }}</li></ul><button class="gold" @click="rule = false; tick()">Begin</button></section></div>
  </main>
</template>
