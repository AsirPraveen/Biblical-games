<script lang="ts">
  import Icon from './Icon.svelte';
  import * as sound from './sound';
  import { calendar, data, save } from './store.svelte';
  const SKIES = [['clock', 'Follow the time'], ['dawn', 'Dawn'], ['day', 'Day'], ['dusk', 'Dusk'], ['night', 'Night']] as const;
  const SIZES = [[0.85, 'Small'], [1, 'Medium'], [1.2, 'Large']] as const;
  function add() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([calendar(data.times, new Date())], { type: 'text/calendar' }));
    a.download = 'evening-and-morning.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
</script>

<main>
  <header><a class="round" href="#/" aria-label="Home"><Icon name="back" /></a><h1>Settings</h1></header>
  <section>
    <label class="row"><span>Sound of water and harp</span><input type="checkbox" role="switch" bind:checked={data.sound} onchange={() => { sound.play(data.sound); save(); }}></label>
    <fieldset><legend>Size of the words</legend>{#each SIZES as [v, name]}<label class={['chip', { on: data.size === v }]}><input type="radio" name="size" value={v} bind:group={data.size} onchange={save}>{name}</label>{/each}</fieldset>
    <fieldset><legend>Sky</legend>{#each SKIES as [v, name]}<label class={['chip', { on: data.sky === v }]}><input type="radio" name="sky" value={v} bind:group={data.sky} onchange={save}>{name}</label>{/each}</fieldset>
  </section>
  <section>
    <h2>Three times a day</h2>
    <p class="verse">Evening, and morning, and at noon, will I pray, and cry aloud: and he shall hear my voice. <cite>Psalm 55:17</cite></p>
    <p>Pick your times, then add them to the calendar you already use. It will remind you, even when this app is closed.</p>
    <div class="times">{#each ['Morning', 'Noon', 'Evening'] as name, i}<label>{name}<input type="time" required bind:value={data.times[i]} onchange={save}></label>{/each}</div>
    <button class="main" onclick={add} disabled={data.times.some((t) => !t)}>Add to my calendar</button>
  </section>
  <section>
    <h2>About</h2>
    <p>The psalms are the King James text, complete and unchanged. Line breaks were added at its own punctuation. The headings some Bibles print above a psalm are not included.</p>
    <p>The sky, water and sounds are made on your device as you pray. The moon you see is tonight&rsquo;s moon.</p>
    <p>What you write stays on this device. There are no accounts, ads or trackers, and it works without the internet.</p>
  </section>
</main>

<style>
  section { max-width: 38rem; margin: 0 auto 2.4rem; }
  .row { display: flex; justify-content: space-between; align-items: center; min-height: 52px; cursor: pointer; }
  fieldset { border: 0; padding: 0; margin: 1.1rem 0 0; display: flex; flex-wrap: wrap; gap: .5rem; } legend { padding: 0 0 .5rem; }
  fieldset input { position: absolute; opacity: 0; } .chip.on { background: var(--gold); color: var(--ink); } .chip:has(:focus-visible) { outline: 2px solid #fff; outline-offset: 3px; }
  .verse { font: 400 1.4rem/1.35 var(--serif); } cite { font: 400 1rem var(--sans); white-space: nowrap; }
  .times { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.3rem; } .times label { display: grid; gap: .3rem; }
  input[type=time] { font: 400 1.2rem var(--sans); padding: .5rem .7rem; border-radius: 6px; border: 0; background: #fbf4e6; color: var(--ink); min-height: 48px; }
</style>
