<script>
  import { site } from '$lib/data/site.js';
</script>
<footer style="background: var(--fr-surface); border-top: 1px solid var(--fr-border)">
  <div class="wrap" style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 32px; padding-top: 48px; padding-bottom: 40px">
    <div style="flex: 1 1 320px; display: flex; flex-direction: column; gap: 16px; max-width: 420px">
      <img class="only-light" src="/brand/dm-symbol-full-color.svg" alt="Distributed Mind" width="48" height="48" />
      <img class="only-dark" src="/brand/dm-symbol-full-color-on-dark.svg" alt="Distributed Mind" width="48" height="48" />
      <p class="fd-body-sm muted" style="margin: 0">Independent computational research on decentralized control: <em>Hydra</em> nerve nets, distributed agents, embodied models. Run by Ezra Shively-Stjarna.</p>
    </div>
    <nav aria-label="Footer" class="nav fd-ui--nav" style="flex: 1 1 360px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 24px; align-content: start">
      <a href="/program">Program</a><a href={site.substack}>Substack</a>
      <a href="/experiments/hydra-part-1">Experiments</a><a href={site.github}>GitHub</a>
      <a href="/notebook">Notebook</a><a href={site.osf}>OSF</a>
      <a href="/outputs">Outputs</a><a href={site.zenodo}>Zenodo</a>
      <a href="/about">About</a><a href={site.linkedin}>LinkedIn</a>
      <a href="/about#contact">Contact</a><a href={site.personal}>ezrashively.com</a>
    </nav>
  </div>
  <div class="wrap" style="padding-bottom: 32px">
    <div style="border-top: 1px solid var(--fr-border); padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px">
      <p class="fd-ui-sm muted" style="margin: 0">ORCID iD {#if site.orcid}<a class="fd-mono-inline" href={'https://orcid.org/' + site.orcid}>{site.orcid}</a>{:else}<span class="fd-mono-inline">coming soon</span>{/if}</p>
      <p class="fd-ui-sm muted" style="margin: 0">Text and figures CC BY 4.0. Code under open licences; see each repository. distributedmind.org</p>
    </div>
  </div>
</footer>
