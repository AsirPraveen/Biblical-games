<script lang="ts">
  import Icon from './Icon.svelte';
  import { HEARTS, dayNumber, linkTo, nameOf } from './psalms';
  const day = dayNumber(new Date());
  // A different psalm each day, so the same heavy week is not met with the same page.
  const list = HEARTS.map((h) => ({ ...h, today: h.pick[day % h.pick.length] }));
</script>

<main>
  <header><a class="round" href="#/" aria-label="Home"><Icon name="back" /></a><h1>How is your heart?</h1></header>
  <ul>
    {#each list as h}
      <li><a href={`${linkTo(h.today)}?storm=${h.storm}`}><b>{h.name}</b><span>{nameOf(h.today)}</span></a></li>
    {/each}
  </ul>
</main>

<style>
  ul { list-style: none; margin: 0 auto; padding: 0 0 2rem; max-width: 46rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); column-gap: 2.5rem; }
  a:not(.round) { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: .72rem 0; color: inherit; text-decoration: none; border-bottom: 1px solid #fbf4e63d; }
  a:not(.round):hover { border-color: var(--gold); }
  b { font: 400 1.6rem/1.2 var(--serif); } span { opacity: .86; }
</style>
