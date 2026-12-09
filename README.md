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

## Admin: command center

**/admin** (behind Cloudflare Access) has two tabs, **Project** (a briefing: the story so far, what needs you,
what's been happening, every post and where it went, the facts every page should agree on) and **Screensaver**
(below), plus **Fournee settings** at the top right: Fournée's own four-step panel (Frosting, Fontdant, Spec, Expo)
in a drawer, exactly as Fournée's docs/app-reference.md describes. Publish saves the look as CSS in KV
(`fournee:custom`), scoped to `html[data-theme="custom"]`; every page loads it from `/fournee/look.css`. Visitors
always start on the built-in light look; the moon jellyfish cycles light → dark → custom (custom only when one is
published), and each visitor's pick is remembered in their browser. The panel and font library are
copied from Fournée by `node scripts/copy-fournee-panel.mjs <fournee checkout> <commit>` into `static/fournee/panel`
and `static/fonts` (commit recorded in `static/fournee/panel/manifest.json`); never edit the copies. Project data lives in Cloudflare KV (binding `ADMIN`); surface checks run on open and are
cached for six hours. Code: `src/lib/admin/` and `src/routes/api/admin/project/`. Plan:
https://claude.ai/artifact/4AD57uYPQfzCdKh5x4dFy3

## Hydra screensaver (Easter egg)

After a page sits idle, real *Hydra* from Hanson et al. 2024 (Scientific Reports; Dryad, CC0) drift across the
screen. Settings live in Cloudflare KV (binding `HYDRA`) and are edited at **/admin** (Screensaver tab), behind Cloudflare
Access. Publishing there changes the live site within a minute; no deploy needed. Off by default.

- `src/lib/hydra/settings.js`: every setting, its range and default
- `src/lib/hydra/engine.js`: drawing and motion (shared by the site and the admin preview)
- `src/lib/hydra/HydraDrift.svelte`: idle timer and site layer, mounted once in the root layout
- `static/hydra/*.mp4`: the clips, each a 2×2 grid (colour, transparency, flash map, flash halo) so brightness can
  change live in every browser
- `/api/hydra` (public, read-only) and `/api/admin/hydra` (Access-protected, also checked in code)

## Run it locally

```
npm install
npm run dev
```

## Licence

Code: MIT (see `LICENSE`). Text and figures: CC BY 4.0. Fonts and Fournée keep their own licences.
