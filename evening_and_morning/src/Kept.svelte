<script lang="ts">
  import Icon from './Icon.svelte';
  import { type Kept, data, save } from './store.svelte';
  let gone = $state.raw<{ item: Kept; at: number } | null>(null);
  const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  function remove(at: number) { gone = { item: $state.snapshot(data.kept[at]), at }; data.kept.splice(at, 1); save(); }
  function undo() { if (gone) { data.kept.splice(gone.at, 0, gone.item); save(); gone = null; } }
  function download() {
    const text = data.kept.map((k) => `${when(k.at)}  ${k.ref}\n${k.words}\n`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = 'words-i-kept.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
</script>

<main>
  <header><a class="round" href="#/" aria-label="Home"><Icon name="back" /></a><h1>Words you kept</h1></header>
  <section>
    {#if gone}<p role="status">Removed. <button class="link" onclick={undo}>Undo</button></p>{/if}
    {#if data.kept.length === 0}
      <p>Nothing here yet. At the end of a psalm you can write a line back to God, and it will be kept here, on this device only.</p>
      <a class="main" href="#/">Pray a psalm</a>
    {:else}
      {#each data.kept as k, at (k.at)}
        <article><p class="meta">{when(k.at)} <a href={k.link}>{k.ref}</a></p><p class="words">{k.words}</p><button class="link" onclick={() => remove(at)} aria-label={`Remove words from ${when(k.at)}`}>Remove</button></article>
      {/each}
      <button class="chip" onclick={download}>Save a copy as text</button>
    {/if}
  </section>
</main>

<style>
  section { max-width: 40rem; margin: 0 auto; padding-bottom: 2rem; } article { padding: 0 0 1.1rem; margin-bottom: 1.4rem; border-bottom: 1px solid #fbf4e63d; }
  .meta { margin: 0 0 .4rem; opacity: .9; } .meta a { color: inherit; margin-left: .7em; } .words { font: 400 1.45rem/1.4 var(--serif); margin: 0 0 .3rem; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
