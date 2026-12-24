<script setup lang="ts">
/** Black paper cut out and held in front of a coloured light. */
import { computed } from 'vue';
const p = defineProps<{ id: string; sky: [string, string, string]; glow?: boolean }>();
const gid = computed(() => `g-${p.id}`);
const woman = 'M-9-86C-13-101 13-102 10-86 15-74 17-52 23 0H-23C-17-48-17-72-9-86Z', palm = 'M-4 0C-2-50-8-90 2-150L8-150C0-90 6-50 6 0Z';
const leaf = (a: number, l: number) => `M0 0Q${Math.cos(a) * l * 0.5} ${Math.sin(a) * l * 0.5 - 26} ${Math.cos(a) * l} ${Math.sin(a) * l + 14}Q${Math.cos(a) * l * 0.5} ${Math.sin(a) * l * 0.5 - 8} 0 0Z`;
const leaves = [-0.1, -0.55, -1.1, -1.6, -2.1, -2.6, -3.05].map((a) => leaf(a, 74));
const walk = computed(() => (p.id === 'virgins' ? [90, 170, 250, 330, 410] : p.id === 'servants' ? [250, 330, 830] : p.id === 'coin' ? [300] : p.id === 'friend' ? [420] : []));
const stars = Array.from({ length: 46 }, (_, i) => ({ x: (i * 211.7) % 1200, y: (i * 97.3) % 230, r: 0.8 + ((i * 7) % 5) * 0.4 }));
</script>
<template>
  <svg class="scene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" :stop-color="sky[0]" /><stop offset=".55" :stop-color="sky[1]" /><stop offset="1" :stop-color="sky[2]" /></linearGradient><radialGradient :id="gid + 'l'"><stop offset="0" stop-color="#fff2b8" /><stop offset=".25" stop-color="#ffc85a" stop-opacity=".75" /><stop offset="1" stop-color="#ff9a30" stop-opacity="0" /></radialGradient></defs>
    <rect x="-800" y="-1400" width="2800" height="1402" :fill="sky[0]" /><rect x="-800" width="2800" height="420" :fill="`url(#${gid})`" />
    <g v-if="id !== 'coin'" fill="#fff"><circle v-for="(s, i) in stars" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :opacity="0.35 + (i % 4) * 0.15" /></g>
    <template v-if="id === 'friend' || id === 'night'"><path d="M905 46a42 42 0 1 0 36 64a37 37 0 0 1-36-64z" fill="#fff6d8" /></template>
    <g v-if="id === 'coin'"><path d="M-800-400H2000V420H1000V230C1000 90 760 90 760 230V420H-800Z" :fill="sky[0]" opacity=".72" /><path d="M-800-400H2000V420H1036V236C1036 46 724 46 724 236V420H-800Z" :fill="sky[0]" opacity=".6" /><g fill="#0b0408"><path d="M-800-400H2000V34H-800Z" /><path d="M150 34v66m300-66v40m620-40v74" stroke="#0b0408" stroke-width="5" /><path d="M126 100h48l-8 34h-32zM430 74q20-14 40 0l6 40q-26 18-52 0zM1046 108h48l-9 30h-30z" /><path d="M-800 420V372H2000V420Z" /><path d="M520 372v-62h170v62h-16v-46H536v46zM556 310q-4-34 22-34t22 34zM622 310v-26h44v26zM120 372q-22-90 34-96v-18h26v18q56 6 34 96zM232 372q-12-50 20-54v-12h18v12q32 4 20 54z" /></g></g>
    <g v-else><path d="M-800 420V300Q-300 210 60 282T520 236 900 280 1300 226 2000 290V420Z" :fill="sky[0]" opacity=".42" /><path d="M-800 420V340Q-200 286 180 330T700 312 1200 330 2000 310V420Z" :fill="sky[0]" opacity=".7" /></g>
    <g fill="#08050d">
      <g v-if="id === 'stand'"><path d="M250 420Q440 350 560 214H740Q850 350 1080 420Z" /><path d="M548 230v-52h40v-30l22-20 22 20v-32h34v24l16-14 16 14v38h40v60z" /><path d="M592 150h36v-34q-18-20-36 0zM700 178h34v-24q-17-18-34 0zM420 330v-52h44v-22h40v30h30v60zM770 330v-64h34v-22h46v44h40v60z" /><g fill="#ffd27a"><path v-for="[x, y] in [[566,196],[606,136],[606,176],[650,150],[676,186],[714,170],[566,220],[640,214],[440,296],[480,272],[512,304],[786,284],[826,262],[866,302],[700,214]]" :key="`${x}`+y" :d="`M${x} ${y}v-9q5-7 10 0v9z`" /></g></g>
      <g v-if="id === 'friend' || id === 'night'"><path d="M560 390V250h60v-34q56-62 112 0v34h148v140z" /><path d="M860 390v-96h150v96zM850 294h170v-14H850z" /><path d="M596 390v-70q24-28 48 0v70z" :fill="sky[1]" opacity=".55" /><path d="M690 300v-22q12-14 24 0v22zM770 300v-22q12-14 24 0v22z" fill="#ffc65c" /></g>
      <g v-if="id === 'servants'"><path d="M470 390V176h330v214h-46V250q-119-100-238 0v140zM452 176h366v-22H452zM500 154q135-70 270 0z" /><path d="M516 390V252q119-98 238 0v138z" fill="#ffcf73" opacity=".85" /><path d="M560 390v-34h150v34zM546 356h178v-9H546z" /></g>
      <g v-if="id === 'virgins'"><path d="M700 392V170h36v-26q20-30 40 0v26h70q74-110 148 0h70v-26q20-30 40 0v26h36v222z" /><path d="M862 392V262q58-74 116 0v130z" fill="#ffe08a" /><path d="M762 300v-40q14-18 28 0v40zM1050 300v-40q14-18 28 0v40z" fill="#ffcf73" /><g transform="translate(918 392) scale(1.05)"><path :d="woman" /></g></g>
      <template v-if="id !== 'coin'"><g v-for="[x, y, s] in id === 'virgins' ? [[560, 396, 0.9], [30, 398, 0.85]] : [[90, 398, 0.85], [160, 400, 0.62], [1110, 398, 1.2]]" :key="x" :transform="`translate(${x} ${y}) scale(${s})`"><path :d="palm" /><g transform="translate(5 -148)"><path v-for="(l, i) in leaves" :key="i" :d="l" /></g></g><path d="M-800 420V394Q-200 376 260 392T900 386 2000 396V420Z" /></template>
      <g v-for="(x, i) in walk" :key="x" :transform="`translate(${x} ${id === 'coin' ? 374 : 392})`"><circle cx="35" cy="-68" :r="glow ? 78 : 46" :fill="`url(#${gid}l)`" class="flick" :style="{ animationDelay: `${i * -0.7}s` }" /><path :d="woman" /><path d="M6-64L30-58" stroke="#08050d" stroke-width="8" stroke-linecap="round" /><path d="M24-60h22l-5 9H29z" /><path d="M35-62q-7-9 0-19 7 10 0 19z" fill="#fff0b0" /></g>
    </g>
  </svg>
</template>
