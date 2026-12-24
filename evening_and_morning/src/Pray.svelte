<script lang="ts">
  import { onMount, tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { type Passage, linkTo, nameOf, steps, whole } from './psalms';
  import type { Sky } from './sky';
  import * as sound from './sound';
  import { data, save } from './store.svelte';

  let { passage, storm, sky, onquiet }: { passage: Passage; storm: number; sky: Sky | null; onquiet: (q: boolean) => void } = $props();
  const list = $derived(steps(passage));
  let i = $state(-1);
  const step = $derived(list[i]);
  const ended = $derived(i >= list.length);
  let firstSelah = $state(false);
  let words = $state(''), kept = $state(false), failed = $state(false);
  const canSpeak = 'speechSynthesis' in window;
  let speaking = $state(false);
  let stage: HTMLElement;

  $effect(() => { if (sky) sky.storm = storm * (1 - Math.max(0, i) / Math.max(1, list.length - 1)); });
  onMount(() => () => { if (canSpeak) speechSynthesis.cancel(); clearTimeout(timer); });

  let timer = 0;
  async function to(n: number) {
    if (n < -1 || n > list.length) return;
    i = n;
    const now = list[n];
    clearTimeout(timer);
    onquiet(now?.kind === 'selah');
    if (now?.kind === 'selah') { firstSelah = !data.knowsSelah; data.knowsSelah = true; save(); sound.bell(); }
    if (n === list.length && passage.from === 1 && passage.to === whole(passage.psalm).to && !data.read.includes(passage.psalm)) { data.read.push(passage.psalm); save(); }
    if (speaking) speak();
    await tick();
    stage?.focus({ preventScroll: true });
    stage?.scrollTo(0, 0);
  }
  function speak() {
    speechSynthesis.cancel();
    clearTimeout(timer);
    const now = list[i], at = i;
    if (!now) { if (ended) speaking = false; else timer = window.setTimeout(() => speaking && i === at && to(0), 1200); return; }
    if (now.kind === 'selah') { timer = window.setTimeout(() => speaking && i === at && to(at + 1), 10_000); return; }
    const u = new SpeechSynthesisUtterance(now.lines.join(' ').replaceAll('LORD', 'Lord'));
    u.rate = 0.82; u.lang = 'en-GB';
    u.onend = () => { if (speaking && i === at) timer = window.setTimeout(() => speaking && i === at && to(at + 1), 1700); };
    u.onerror = (e) => { if (e.error !== 'canceled' && e.error !== 'interrupted') speaking = false; };
    speechSynthesis.speak(u);
  }
  function voice() { speaking = !speaking; if (speaking) speak(); else { speechSynthesis.cancel(); clearTimeout(timer); } }
  function key(e: KeyboardEvent) {
    if (e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = e.target instanceof HTMLElement && e.target.closest('a, button');
    if (['ArrowRight', 'PageDown'].includes(e.key) || (!onButton && [' ', 'Enter'].includes(e.key))) { if (!ended) { e.preventDefault(); void to(i + 1); } }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); void to(i - 1); }
    else if (e.key === 'Escape') location.hash = '#/';
  }
  let sx = 0, sy = 0;
  function up(e: PointerEvent) {
    if (ended || (e.target as HTMLElement).closest('a, button, textarea')) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) return;
    if (getSelection()?.toString()) return;
    void to(dx > 50 || (Math.abs(dx) < 12 && e.clientX < innerWidth * 0.28) ? i - 1 : i + 1);
  }
  function keep() {
    const w = words.trim();
    if (!w) return;
    data.kept.unshift({ at: Date.now(), ref: nameOf(passage), link: linkTo(passage), words: w });
    if (save()) kept = true; else { data.kept.shift(); failed = true; }
  }
  function toggleSound() { data.sound = !data.sound; sound.play(data.sound); save(); }
</script>

<svelte:window onkeydown={key} />
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<main class={{ hush: step?.kind === 'selah' }} onpointerdown={(e) => { sx = e.clientX; sy = e.clientY; }} onpointerup={up}>
  <header>
    <a class="round" href="#/" aria-label="Leave this prayer"><Icon name="close" /></a>
    <p>{nameOf(passage)}</p>
    <span>
      {#if canSpeak && !ended}<button class="round" aria-pressed={speaking} aria-label="Read to me" onclick={voice}><Icon name="voice" /></button>{/if}
      <button class="round" aria-pressed={data.sound} aria-label="Sound" onclick={toggleSound}><Icon name={data.sound ? 'sound' : 'mute'} /></button>
    </span>
  </header>

  <div class="stage" bind:this={stage} tabindex="-1" aria-live="polite">
    {#key i}
      {#if i < 0}
        <div class="card"><h1>{nameOf(passage)}</h1><p class="soft">Take one slow breath. Tap when you are ready.</p></div>
      {:else if ended}
        <div class="card end">
          {#if kept}
            <h1>Kept</h1><p class="soft">Your words are on this device only.</p>
          {:else}
            <h1>Amen</h1>
            <label for="words">Say something back, in your own words</label>
            <textarea id="words" rows="4" bind:value={words} placeholder="LORD, today..."></textarea>
            {#if failed}<p role="alert">This browser isn&rsquo;t letting the app save. Copy your words before you leave.</p>{/if}
            <button class="main" disabled={!words.trim()} onclick={keep}>Keep these words</button>
          {/if}
          <p class="ways">
            {#if passage.from > 1 || passage.to < whole(passage.psalm).to}<a href={linkTo(whole(passage.psalm))}>Read all of Psalm {passage.psalm}</a>{/if}
            <a href="#/">Home</a>
          </p>
        </div>
      {:else if step.kind === 'selah'}
        <div class="card selah"><h1>Selah</h1>
          {#if firstSelah}<p class="soft">Nobody is certain what this word means. Many read it as a pause, so here the psalm stops for a moment. Stay as long as you like.</p>{/if}
        </div>
      {:else}
        <p class={['verse', { long: step.lines.join('').length > 210 }]}>{#each step.lines as line, n}<span style:animation-delay={`${n * 0.7}s`}>{line}</span>{' '}{/each}</p>
      {/if}
    {/key}
  </div>

  {#if !ended}
    <footer>
      <button class="quiet" onclick={() => to(i - 1)} disabled={i < 0}>Back</button>
      <p aria-hidden={step?.kind === 'selah'}>{step?.kind === 'verse' ? `Verse ${step.verse}` : ''}</p>
      <button class="quiet" onclick={() => to(i + 1)}>{i < 0 ? 'Begin' : step?.kind === 'selah' ? 'Go on' : 'Next'}</button>
    </footer>
    <div class="along" aria-hidden="true"><i style:width={`${(Math.max(0, i + 1) / list.length) * 100}%`}></i></div>
  {/if}
</main>

<style>
  main { height: 100dvh; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; touch-action: pan-y; cursor: default; }
  header { display: grid; grid-template-columns: 6.5rem 1fr 6.5rem; align-items: center; } header p { margin: 0; text-align: center; } header span { display: flex; justify-content: flex-end; }
  .stage { overflow-y: auto; display: grid; align-items: center; outline: none; scrollbar-width: none; }
  .verse, .card { width: min(44rem, 100%); margin: auto; padding: 1rem 0; }
  .verse { font: 400 calc(clamp(1.65rem, 1.1rem + 2.6vw, 2.9rem) * var(--size))/1.3 var(--serif); } .verse.long { font-size: calc(clamp(1.35rem, 1rem + 1.7vw, 2.2rem) * var(--size)); }
  .verse span { display: block; text-wrap: balance; animation: come 1.5s ease both; } .verse span + span { margin-top: .42em; }
  @keyframes come { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  .card { text-align: center; animation: come 1.2s ease both; } .card h1 { font: 400 clamp(2.6rem, 2rem + 4vw, 4.6rem)/1.1 var(--serif); margin: 0 0 1rem; }
  .soft { max-width: 26rem; margin: 0 auto; }
  .selah { animation-duration: 3.5s; } .selah h1 { font-style: italic; }
  .end { max-width: 32rem; text-align: left; } .end label { display: block; margin-bottom: .5rem; } .end .soft { margin: 0; }
  textarea { width: 100%; box-sizing: border-box; font: 400 1.3rem/1.45 var(--serif); color: var(--ink); background: #fbf4e6; border: 0; border-radius: 6px; padding: .8rem 1rem; resize: vertical; margin-bottom: 1rem; }
  textarea::placeholder { color: #5f6377; opacity: 1; }
  .ways { display: flex; flex-wrap: wrap; gap: .3rem 1.6rem; margin: 1.4rem 0 0; } .ways a { color: inherit; padding: .6rem 0; text-underline-offset: .3em; }
  footer { display: grid; grid-template-columns: 6rem 1fr 6rem; align-items: center; } footer p { margin: 0; text-align: center; } footer button:last-child { justify-self: end; }
  .quiet { background: none; border: 0; color: inherit; font: inherit; min-height: 48px; min-width: 48px; padding: 0 .2rem; cursor: pointer; } .quiet:hover:not(:disabled) { color: var(--gold); } .quiet:disabled { visibility: hidden; }
  header, footer, .along { transition: opacity 2.5s; } .hush header, .hush .along { opacity: 0; } .hush header:focus-within { opacity: 1; }
  .along { position: fixed; left: 0; right: 0; bottom: 0; height: 3px; background: #fbf4e62e; } .along i { display: block; height: 100%; background: var(--gold); transition: width .8s; }
</style>
