<script lang="ts">
  import { onMount } from 'svelte';
  import Home from './Home.svelte';
  import Heart from './Heart.svelte';
  import Kept from './Kept.svelte';
  import Pray from './Pray.svelte';
  import Psalter from './Psalter.svelte';
  import Settings from './Settings.svelte';
  import { type Passage, passage } from './psalms';
  import { Sky } from './sky';
  import { HOUR, data } from './store.svelte';
  import * as sound from './sound';

  let canvas: HTMLCanvasElement;
  let sky = $state.raw<Sky | null>(null);
  let hash = $state(location.hash);
  let quiet = $state(false);
  const page = $derived(hash.split('/')[1] ?? '');
  const psalm = $derived<Passage | null>(page === 'pray' ? passage((hash.split('/')[2] ?? '').split('?')[0]) : null);
  const storm = $derived(Number(/storm=([\d.]+)/.exec(hash)?.[1] ?? 0));

  onMount(() => {
    sky = new Sky(canvas);
    const first = () => sound.play(data.sound);
    addEventListener('pointerup', first, { once: true });
    addEventListener('keydown', first, { once: true });
    return () => sky?.stop();
  });
  $effect(() => {
    if (!sky) return;
    sky.hour = HOUR[data.sky];
    if (page !== 'pray') sky.storm = 0;
    sky.bare = quiet ? 1 : 0;
    sound.setHour(sky.hour ?? new Date().getHours());
  });
  $effect(() => { document.documentElement.style.setProperty('--size', String(data.size)); });
  function moved() { hash = location.hash; quiet = false; scrollTo(0, 0); }
</script>

<svelte:window onhashchange={moved} />
<canvas bind:this={canvas} aria-hidden="true"></canvas>
<div class={['veil', { deep: !['', 'pray'].includes(page), quiet }]} aria-hidden="true"></div>
{#if psalm}
  {#key hash}<Pray passage={psalm} {storm} {sky} onquiet={(q) => (quiet = q)} />{/key}
{:else if page === 'heart'}<Heart />
{:else if page === 'psalms'}<Psalter />
{:else if page === 'kept'}<Kept />
{:else if page === 'settings'}<Settings />
{:else}<Home />{/if}
