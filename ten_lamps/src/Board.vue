<script setup lang="ts">
import { computed, ref } from 'vue';
import { check, FAR, key, lit, type Puzzle, reach } from './puzzle';
const p = defineProps<{ puzzle: Puzzle; oil: number[]; won: boolean; mark: { lamp: number; at?: [number, number] } | null; coins: boolean }>();
const emit = defineEmits<{ set: [i: number, n: number, last: boolean]; dry: [] }>();
const C = 100, map = computed(() => reach(p.puzzle)), light = computed(() => lit(p.puzzle, p.oil, map.value)), state = computed(() => check(p.puzzle, p.oil, map.value)), left = computed(() => p.puzzle.oil - state.value.used);
const cells = computed(() => Array.from({ length: p.puzzle.w * p.puzzle.h }, (_, i) => ({ x: i % p.puzzle.w, y: Math.floor(i / p.puzzle.w) }))), on = (x: number, y: number) => light.value.get(key(x, y)) ?? 0;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** How far the light of a lamp really goes on each side. */
const beams = computed(() => p.puzzle.lamps.flatMap((l, i) => [0, 1, 2, 3].flatMap((d) => { let n = 0; while (n < p.oil[i] && map.value.need[i].get(key(l.x + DX[d] * (n + 1), l.y + DY[d] * (n + 1))) === n + 1) n++; return n ? [{ k: `${i}.${d}`, d, n, x: l.x, y: l.y }] : []; })));
const svg = ref<SVGSVGElement>(), grab = ref(-1); let moved = false, from = 0;
const place = (e: PointerEvent) => { const r = svg.value!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * p.puzzle.w, ((e.clientY - r.top) / r.height) * p.puzzle.h]; };
function down(e: PointerEvent, i: number) { if (p.won) return; e.preventDefault(); grab.value = i; moved = false; from = p.oil[i]; try { svg.value!.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } }
function move(e: PointerEvent) { const i = grab.value; if (i < 0) return; const [x, y] = place(e), l = p.puzzle.lamps[i], d = Math.max(Math.abs(x - l.x - 0.5), Math.abs(y - l.y - 0.5)); if (!moved && d < 0.55) return; moved = true; give(i, Math.round(d), false); }
function up() { const i = grab.value; if (i < 0) return; grab.value = -1; if (moved) emit('set', i, p.oil[i], true); else tap(i); }
function give(i: number, n: number, last: boolean) { const most = Math.min(map.value.most[i], p.oil[i] + left.value); if (n > most && n <= map.value.most[i]) emit('dry'); n = Math.max(0, Math.min(n, most)); if (n !== p.oil[i] || last) emit('set', i, n, last); }
function tap(i: number) { const n = p.oil[i] + 1; if (n > map.value.most[i]) emit('set', i, 0, true); else if (left.value < 1) { emit('dry'); emit('set', i, 0, true); } else emit('set', i, n, true); void from; void FAR; }
function press(e: KeyboardEvent, i: number) { if (p.won) return; const k = e.key; if (k === ' ' || k === 'Enter' || k === '+' || k === '=') { e.preventDefault(); tap(i); } else if (k === '-' || k === 'Backspace') { e.preventDefault(); give(i, p.oil[i] - 1, true); } else if (/^[0-5]$/.test(k)) give(i, +k, true); }
const woken = (x: number, y: number) => on(x, y) > 0;
</script>
<template>
  <svg ref="svg" class="board" :class="{ won }" :viewBox="`-6 -6 ${puzzle.w * C + 12} ${puzzle.h * C + 12}`" :style="{ aspectRatio: `${puzzle.w} / ${puzzle.h}`, '--r': puzzle.w / puzzle.h }" @pointermove="move" @pointerup="up" @pointercancel="grab = -1">
    <defs><linearGradient v-for="d in 4" :id="`b${d - 1}`" :key="d" :x1="d === 4 ? 1 : 0" :y1="d === 1 ? 1 : 0" :x2="d === 2 ? 1 : 0" :y2="d === 3 ? 1 : 0"><stop offset="0" stop-color="#ffe9a0" /><stop offset=".35" stop-color="#ffc04e" stop-opacity=".82" /><stop offset="1" stop-color="#ff9d3a" stop-opacity=".5" /></linearGradient><radialGradient id="halo"><stop offset="0" stop-color="#fffbe0" /><stop offset=".3" stop-color="#ffd878" stop-opacity=".8" /><stop offset="1" stop-color="#ffa53a" stop-opacity="0" /></radialGradient></defs>
    <rect x="-6" y="-6" :width="puzzle.w * C + 12" :height="puzzle.h * C + 12" rx="20" fill="#0b0713" opacity=".62" />
    <rect v-for="c in cells" :key="`${c.x}.${c.y}`" :x="c.x * C + 3" :y="c.y * C + 3" width="94" height="94" rx="13" fill="#fff" :opacity="0.075 + ((c.x + c.y) % 2) * 0.03" />
    <g class="beams"><rect v-for="b in beams" :key="b.k" class="beam" :x="b.d === 3 ? (b.x - b.n) * C + 3 : b.x * C + (b.d === 1 ? 50 : 12)" :y="b.d === 0 ? (b.y - b.n) * C + 3 : b.y * C + (b.d === 2 ? 50 : 12)" :width="b.d % 2 ? b.n * C + 47 : 76" :height="b.d % 2 ? 76 : b.n * C + 47" rx="14" :fill="`url(#b${b.d})`" /></g>
    <g v-for="[x, y] in puzzle.walls" :key="`w${x}.${y}`" :transform="`translate(${x * C} ${y * C})`" class="wall"><path v-if="(x * 3 + y * 5) % 3 === 0" d="M8 94V44l42-34 42 34v50zM60 16h16v22H60z" /><path v-else-if="(x * 3 + y * 5) % 3 === 1" d="M8 94V38h8V26h14v12h12V26h16v12h12V26h14v12h8v56z" /><path v-else d="M8 94V50Q50-14 92 50V94z" /><path d="M42 94V72q8-12 16 0v22z" class="door" /></g>
    <g v-for="[x, y] in puzzle.marks" :key="`m${x}.${y}`" class="coin" :class="{ on: on(x, y) }" :transform="`translate(${x * C + 50} ${y * C + 50})`"><template v-if="coins"><circle r="25" /><path d="M-9 9V-6Q-9-13-2-13H9M0-13V9M9 9V-3" /></template><template v-else><circle r="25" /><path d="M0-15Q9-5 9 3A9 9 0 0 1-9 3Q-9-5 0-15Z" /></template></g>
    <g v-for="[x, y] in puzzle.sleepers" :key="`s${x}.${y}`" class="sleeper" :class="{ awake: woken(x, y) }" :transform="`translate(${x * C + 50} ${y * C + 50})`"><path d="M-36 34V4Q-36-6-26-6H26Q36-6 36 4V34Z" class="bed" /><circle cy="-10" r="22" class="face" /><path d="M-23-12Q-20-37 0-36T23-12Q8-22-23-12Z" class="hair" /><path v-if="!woken(x, y)" d="M-13-6q5 5 10 0M3-6q5 5 10 0" class="eyes" /><g v-else class="wide"><circle cx="-8" cy="-7" r="4" /><circle cx="8" cy="-7" r="4" /><circle cy="5" r="4" /></g><path d="M-36 34V10Q0 22 36 10V34Z" class="cover" /></g>
    <g v-for="([x, y, n], i) in puzzle.posts" :key="`p${x}.${y}`" class="post" :class="{ ok: state.posts[i], over: on(x, y) > n }" :transform="`translate(${x * C + 50} ${y * C + 50})`"><path d="M-40 40V30H-32V-26H-40V-40H40V-26H32V30H40V40Z" /><text y="15">{{ n }}</text></g>
    <g v-for="(l, i) in puzzle.lamps" :key="`l${i}`" class="lamp" :class="{ lit: oil[i], held: grab === i, hinted: mark?.lamp === i }" :transform="`translate(${l.x * C + 50} ${l.y * C + 50})`" role="slider" tabindex="0" :aria-label="`Lamp ${i + 1}, column ${l.x + 1}, row ${l.y + 1}`" aria-valuemin="0" :aria-valuemax="map.most[i]" :aria-valuenow="oil[i]" @pointerdown="down($event, i)" @keydown="press($event, i)">
      <rect x="-50" y="-50" width="100" height="100" fill="transparent" /><circle v-if="oil[i]" r="66" fill="url(#halo)" class="halo" />
      <circle r="42" class="plate" /><template v-if="l.open !== 15"><path v-for="d in 4" v-show="!(l.open & (1 << (d - 1)))" :key="d" d="M-31-34Q0-50 31-34" class="shut" :transform="`rotate(${(d - 1) * 90})`" /></template>
      <path v-if="oil[i]" d="M0-4C-13-15-9-25 0-37 9-25 13-15 0-4Z" class="flame" /><path d="M-29 4Q-20-4-6-4H8Q20-4 30-9L34-3Q28 18 10 20L13 25H-13L-10 20Q-22 17-26 11-35 12-29 4Z" class="clay" />
      <g><circle v-for="n in map.most[i]" :key="n" :cx="(n - (map.most[i] + 1) / 2) * 11" cy="33" r="3.700" class="drop" :class="{ on: n <= oil[i] }" /></g></g>
    <rect v-if="mark?.at" :x="mark.at[0] * C + 5" :y="mark.at[1] * C + 5" width="90" height="90" rx="14" class="ring" /><circle v-if="mark" :cx="puzzle.lamps[mark.lamp].x * C + 50" :cy="puzzle.lamps[mark.lamp].y * C + 50" r="47" class="ring" />
  </svg>
</template>
