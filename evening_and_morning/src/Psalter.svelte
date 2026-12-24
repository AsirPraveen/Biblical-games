<script lang="ts">
  import Icon from './Icon.svelte';
  import { PLAN, label, linkTo, nameOf, planFor, whole } from './psalms';
  import { data } from './store.svelte';
  const now = new Date(), half = planFor(now), day = Math.min(now.getDate(), 30);
  const morning = PLAN[day - 1][0] === half;
</script>

<main>
  <header><a class="round" href="#/" aria-label="Home"><Icon name="back" /></a><h1>All 150 psalms</h1></header>
  <section>
    <h2>Through the psalms in a month</h2>
    <p>The Book of Common Prayer reads every psalm in thirty days, morning and evening. Day {day}, {morning ? 'morning' : 'evening'}: {label(half)}.</p>
    <p class="half">{#each half as p}<a class="chip" href={linkTo(p)}>{nameOf(p)}</a>{/each}</p>
  </section>
  <section>
    <h2>Any psalm</h2>
    <p>{data.read.length === 0 ? 'Psalms you finish are marked in gold.' : data.read.length === 150 ? 'You have prayed every psalm.' : `You have prayed ${data.read.length} of 150 to the end.`}</p>
    <ol>
      {#each Array.from({ length: 150 }, (_, i) => i + 1) as n}
        <li><a href={linkTo(whole(n))} class={{ read: data.read.includes(n) }} aria-label={`Psalm ${n}${data.read.includes(n) ? ', prayed' : ''}`}>{n}</a></li>
      {/each}
    </ol>
  </section>
</main>

<style>
  section { max-width: 52rem; margin: 0 auto 2.2rem; }
  .half { display: flex; flex-wrap: wrap; gap: .5rem; }
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(52px, 1fr)); gap: 6px; }
  li a { display: grid; place-items: center; height: 50px; color: inherit; text-decoration: none; font: 400 1.25rem/1 var(--serif); border-radius: 6px; background: #fbf4e614; }
  li a:hover { background: #fbf4e633; } li a.read { background: var(--gold); color: var(--ink); }
</style>
