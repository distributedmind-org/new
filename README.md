# distributedmind.org

The website for **Distributed Mind**, an independent, open research program by Ezra Shively-Stjarna on how little
central control a system can have and still behave adaptively. First project: a model of the *Hydra* nerve net.

Live at **https://distributedmind.org** (short link: distmind.org). Lab notebook: https://distmind.substack.com

## How it's built

- **SvelteKit (Svelte 5)** on **Cloudflare Workers**. Every page is prerendered except Home and Notebook, which read
  the Substack feed on the server (cached for 15 minutes).
- **Fournée** for the look ([github.com/fournee/fournee](https://github.com/fournee/fournee)). No page names a colour
  or a font: pages use Frosting colour roles (`--fr-*`) and Fontdant type roles (`.fd-*`). The values come from two
  recipes, `src/lib/theme/recipe-light.json` and `recipe-dark.json`. Change a recipe and the whole site follows.
  Fournée is vendored in `src/lib/fournee/` and `static/fournee/` (MIT, see `LICENSE-fournee.txt`), so the site
  builds without the Fournée repo.
- Brand assets (logos, favicons, the bleed-in mark) come from the Distributed Mind brand kit. Fonts are Geist and
  Geist Mono (SIL Open Font License), self-hosted in `static/fonts/`.

## Common edits

| To change | Edit |
|---|---|
| Links (Substack, GitHub, LinkedIn, ORCID iD) | `src/lib/data/site.js` |
| Outputs (add a DOI when something is released) | `src/lib/data/outputs.js` |
| Page text | `src/routes/<page>/+page.svelte` |
| Colours or fonts | `src/lib/theme/recipe-*.json` |

Pushing to `main` redeploys the site.

## Run it locally

```
npm install
npm run dev
```

## Licence

Code: MIT (see `LICENSE`). Text and figures: CC BY 4.0. Fonts and Fournée keep their own licences.
