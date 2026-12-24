<script lang="ts">
  const PATHS = {
    settings: 'M5 8h9M20 8h7M5 16h3M14 16h13M5 24h13M24 24h3M14 5v6M11 13v6M21 21v6', back: 'M19 6L9 16l10 10', close: 'M8 8l16 16M24 8L8 24',
    sound: 'M6 13v6h4l6 5V8l-6 5zM20 12a6 6 0 0 1 0 8M23.500 8.500a11 11 0 0 1 0 15', mute: 'M6 13v6h4l6 5V8l-6 5zM21 13l6 6M27 13l-6 6', read: 'M4 7q7-2 12 2 5-4 12-2v18q-7-2-12 2-5-4-12-2zM16 9v18', voice: 'M12 7a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0zM7 15a9 9 0 0 0 18 0M16 24v4',
  };
  let { name }: { name: keyof typeof PATHS } = $props();
</script>
<svg viewBox="0 0 32 32" aria-hidden="true"><path d={PATHS[name]} /></svg>
<style>svg { width: 26px; height: 26px; display: block; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }</style>
