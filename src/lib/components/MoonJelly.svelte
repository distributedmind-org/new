<!-- The light/dark switch icon: a moon jellyfish (Aurelia). In dark mode its bell glows. -->
<svg class="moon-jelly" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path class="bell" d="M3 13C3 7 7 3.5 12 3.5S21 7 21 13Q19.5 14.6 18 13Q16.5 14.6 15 13Q13.5 14.6 12 13Q10.5 14.6 9 13Q7.5 14.6 6 13Q4.5 14.6 3 13Z" />
  <circle cx="8.6" cy="9.6" r="1.4" /><circle cx="12" cy="8.2" r="1.4" /><circle cx="15.4" cy="9.6" r="1.4" />
  <path d="M10.5 14.5q-1 2.5 0 5M13.5 14.5q1 2.5 0 5M6 14.2q-.6 2 0 3.6M18 14.2q.6 2 0 3.6" />
</svg>
<style>
  .bell { fill: transparent; transition: fill .2s; }
  :global(:root[data-theme="dark"]) .bell { fill: var(--fr-accent-selected); }
  :global(:root[data-theme="dark"]) .moon-jelly { color: var(--fr-accent); }
  @media (prefers-color-scheme: dark) {
    :global(:root:not([data-theme="light"])) .bell { fill: var(--fr-accent-selected); }
    :global(:root:not([data-theme="light"])) .moon-jelly { color: var(--fr-accent); }
  }
</style>
