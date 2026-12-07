<script>
  /* Small stroke icons. kind: right | out | copy | mail | menu | close */
  let { kind = 'right', size = 16 } = $props();
</script>
<svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if kind === 'right'}<path d="M3 8h10M9 4l4 4-4 4" />
  {:else if kind === 'out'}<path d="M5 11L11 5M6 5h5v5" />
  {:else if kind === 'copy'}<rect x="5" y="5" width="8" height="9" rx="1" /><path d="M3 11V3a1 1 0 0 1 1-1h6" />
  {:else if kind === 'mail'}<rect x="2" y="3.5" width="12" height="9" rx="1" /><path d="M2.5 4.5L8 9l5.5-4.5" />
  {:else if kind === 'menu'}<path d="M2 4h12M2 8h12M2 12h12" />
  {:else if kind === 'close'}<path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
  {/if}
</svg>
