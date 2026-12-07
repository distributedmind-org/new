/* The site's look comes from two Fournée recipes (light and dark). No page names a colour or a font:
   pages use --fr-* colour roles and .fd-* type roles, and these recipes fill them in.
   Change a recipe here and the whole site follows. */
import { miseHead } from '$lib/fournee/svelte/index.mjs';
import light from './recipe-light.json';
import dark from './recipe-dark.json';

export const recipes = { light, dark };
export const FONT_BASE = '/fonts';

/* First paint: the light recipe as Fournée writes it, plus the dark recipe scoped so it applies when the
   visitor's system is dark (and they haven't chosen light) or when they've chosen dark. */
export function firstPaintHead() {
  const L = miseHead(light, { baseUrl: FONT_BASE });
  const D = miseHead(dark, { baseUrl: FONT_BASE });
  const darkVars = (D.style || D.css || '').match(/:root:root:root \{[\s\S]*?\n\}/);
  let darkCss = '';
  if (darkVars) {
    const body = darkVars[0].replace(':root:root:root', '').trim();
    darkCss =
      `@media (prefers-color-scheme: dark) { :root:root:root:not([data-theme="light"]) ${body} }\n` +
      `:root:root:root[data-theme="dark"] ${body}`;
  }
  return L.html + `<style id="mise-dark">${darkCss}</style>`;
}
