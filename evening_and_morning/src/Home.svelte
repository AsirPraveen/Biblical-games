<script lang="ts">
  import Icon from './Icon.svelte';
  import { PSALMS, breathe, hourOf, linkTo, nameOf, prayerFor } from './psalms';
  let now = $state(new Date());
  $effect(() => { const t = setInterval(() => (now = new Date()), 60_000); return () => clearInterval(t); });
  const today = $derived(prayerFor(now));
  const first = $derived(breathe(PSALMS[today.psalm - 1][today.from - 1].replace(/ ?Selah\.?/g, '')).slice(0, 2));
</script>

<main class="home">
  <header><h1>Evening and Morning</h1><a class="round" href="#/settings" aria-label="Settings"><Icon name="settings" /></a></header>
  <section>
    <p class="when">{hourOf(now)} <span>{nameOf(today)}</span></p>
    <p class="first">{#each first as line}<span>{line}</span> {/each}</p>
    <a class="main" href={linkTo(today)}>Pray this psalm</a>
  </section>
  <nav>
    <a href="#/heart">How is your heart?</a>
    <a href="#/psalms">All 150 psalms</a>
    <a href="#/kept">Words you kept</a>
  </nav>
</main>

<style>
  .home { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
  header { display: flex; justify-content: space-between; align-items: center; }
  h1 { font: 400 1.3rem/1.2 var(--serif); margin: 0; }
  section { align-self: center; padding: 4vh 0; max-width: 38rem; }
  .when { margin: 0 0 1rem; font-size: 1.1rem; } .when span { margin-left: .6em; opacity: .86; }
  .first { font: 400 clamp(1.9rem, 1.2rem + 3.4vw, 3.3rem)/1.2 var(--serif); margin: 0 0 1.8rem; text-wrap: balance; } .first span { display: block; } .first span + span { margin-top: .3em; }
  nav { display: flex; flex-wrap: wrap; gap: 0 1.8rem; }
  nav a { padding: .8rem 0; color: inherit; text-decoration: underline; text-decoration-color: #fbf4e680; text-underline-offset: .32em; text-decoration-thickness: 1px; }
  nav a:hover { text-decoration-color: currentColor; }
</style>
