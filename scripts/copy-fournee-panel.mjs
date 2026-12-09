// Copies Fournée's four-step panel and font library into the site, as docs/app-reference.md says:
// the copies are committed and never edited; the Fournée commit is recorded beside them.
// Usage: node scripts/copy-fournee-panel.mjs <path to a Fournée checkout> [commit]
import { cpSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2], commit = process.argv[3] || 'unknown';
if (!src) { console.error('usage: node scripts/copy-fournee-panel.mjs <fournee checkout> [commit]'); process.exit(1); }
const out = 'static/fournee/panel';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// scripts in load order, then the stylesheets (same flat names as Fournée's catalog)
export const SCRIPTS = [
  ['frosting/dist/tokens.js', 'tokens.js'], ['frosting/src/readability.js', 'readability.js'], ['frosting/src/gallery.js', 'gallery.js'],
  ['frosting/src/fills.js', 'fills.js'], ['frosting/dist/store.js', 'store.js'], ['frosting/src/panel.js', 'panel.js'],
  ['fontdant/dist/type-tokens.js', 'type-tokens.js'], ['fontdant/dist/library.js', 'library.js'], ['fontdant/src/fontface.js', 'fontface.js'],
  ['fontdant/src/typecheck.js', 'typecheck.js'], ['fontdant/src/licence.js', 'licence.js'], ['fontdant/src/gallery.js', 'fd-gallery.js'],
  ['fontdant/src/emit.js', 'emit.js'], ['kitchen/src/recipe.js', 'recipe.js'], ['fontdant/src/panel.js', 'fd-panel.js'],
  ['kitchen/src/sprinkles.js', 'sprinkles.js'], ['kitchen/src/standards.js', 'standards.js'], ['kitchen/src/pass.js', 'pass.js'],
  ['kitchen/src/passview.js', 'passview.js'], ['kitchen/src/shell.js', 'shell.js'], ['kitchen/src/steps.js', 'steps.js'],
  ['delivery/src/apply.js', 'apply.js']
];
const STYLES = [
  ['frosting/src/panel.css', 'panel.css'], ['fontdant/src/panel.css', 'fd-panel.css'], ['kitchen/src/shell.css', 'shell.css'], ['kitchen/src/passview.css', 'passview.css']
];
const OTHER = [['fontdant/dist/metrics.js', 'metrics.js'], ['kitchen/src/render.js', 'render.js'], ['kitchen/src/specimen.html', 'specimen.html'], ['fontdant/dist/fontdant-fonts.css', 'fontdant-fonts.css'], ['LICENSE', 'LICENSE-fournee.txt']];
for (const [from, to] of [...SCRIPTS, ...STYLES, ...OTHER]) copyFileSync(join(src, from), join(out, to));
// the library's @font-face rules point at ../fonts/; the site serves the library at /fonts/
const ff = join(out, 'fontdant-fonts.css');
writeFileSync(ff, readFileSync(ff, 'utf8').replace(/url\((['"]?)\.\.\/fonts\//g, 'url($1/fonts/'));
// the font library, each folder with its licence (same filter as Fournée's catalog build)
cpSync(join(src, 'fontdant/fonts'), 'static/fonts', { recursive: true, filter: (p) => !/\.(json|md)$/i.test(p) || /library/.test(p) });
writeFileSync(join(out, 'manifest.json'), JSON.stringify({ fournee: commit, copied: new Date().toISOString().slice(0, 10), scripts: SCRIPTS.map((s) => s[1]), styles: STYLES.map((s) => s[1]) }, null, 2));
console.log(`copied ${SCRIPTS.length} scripts, ${STYLES.length} stylesheets and the font library from Fournée ${commit}`);
