// Writes the no-JS copy of the 2026 experience: each chapter's markup(), from the compiled
// modules in dist/assets/js/2026, goes between its <!-- gen:id --> markers in
// src/2026/index.html, with data-gen set to the hash the controllers compare against. The music
// and Film & TV media (src/2026/data/media.music.json, media.screen.json) are inlined as one
// <script type="application/json" data-media> block between <!-- media --> markers.
// The same changes are applied to dist/2026/index.html, so a build always ships HTML that
// matches content.ts. Every module main.js imports, directly or not, is listed as a
// <link rel="modulepreload"> between <!-- modulepreload --> markers, so the browser fetches them
// all at once instead of one import level at a time. Runs after tsc in `npm run build` and `npm run dev`; also by hand:
//   node scripts/prerender-2026.mjs

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHAPTERS = ['opening', 'music', 'watching', 'screen', 'fitness', 'built', 'work', 'writing', 'rabbit-holes', 'closing'];

/** Every list on the page is unnumbered by design: no ranks ("No. 3", "01") and no chapter
 * numbers ("CH 02"). The build fails if one comes back. */
const RANKS = [
  [/\bNo\.\s*\d/, 'a "No. N" rank'],
  [/\bCH\s*\d/, 'a "CH 0x" label'],
  [/\bNumber\s+\d/, 'a "Number N" label'],
  [/class="[^"]*\bmu-rank\b/, 'the "01" rank'],
];

/** main.js's static imports, all the way down, in the order they're first reached. */
function moduleGraph(js) {
  const seen = [];
  const visit = (name) => {
    const source = readFileSync(join(js, name), 'utf8');
    for (const [, dep] of source.matchAll(/\b(?:from|import)\s*['"]\.\/([\w-]+\.js)['"]/g)) {
      if (!seen.includes(dep)) { seen.push(dep); visit(dep); }
    }
  };
  visit('main.js');
  return seen;
}

function apply(html, sections, mediaBlock, preloadBlock) {
  let out = html;
  for (const [id, markup, gen] of sections) {
    const re = new RegExp(String.raw`(<section id="${id}"[^>]*?)(?: data-gen="[^"]*")?>\r?\n<!-- gen:${id} -->[\s\S]*?<!-- /gen:${id} -->`);
    if (!re.test(out)) throw new Error(`src/2026/index.html has no <!-- gen:${id} --> slot`);
    out = out.replace(re, (_, open) => `${open} data-gen="${gen}">\n<!-- gen:${id} -->\n${markup}\n<!-- /gen:${id} -->`);
  }
  const media = /<!-- media -->[\s\S]*?<!-- \/media -->/;
  if (!media.test(out)) throw new Error('src/2026/index.html has no <!-- media --> slot');
  out = out.replace(media, () => mediaBlock);
  const preload = /<!-- modulepreload -->[\s\S]*?<!-- \/modulepreload -->/;
  if (!preload.test(out)) throw new Error('src/2026/index.html has no <!-- modulepreload --> slot');
  return out.replace(preload, () => preloadBlock);
}

export async function prerender2026() {
  const js = join(root, 'dist/assets/js/2026');
  if (!existsSync(join(js, 'ui.js'))) throw new Error('Compile the TypeScript before prerendering the 2026 page');
  // A query string defeats Node's module cache when dev runs this more than once.
  const load = (name) => import(`${pathToFileURL(join(js, `${name}.js`)).href}?t=${Date.now()}`);

  const read = (name) => {
    const file = join(root, `src/2026/data/media.${name}.json`);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  };
  const music = read('music');
  const screen = read('screen');
  const youtube = read('youtube');
  const fitness = read('fitness');
  const pageMedia = {
    music: music && { tracks: music.tracks, albums: music.albums, artists: music.artists, asake: music.asake, liked: music.liked ?? [] },
    screen: screen && { titles: screen.titles, watch: screen.watch ?? {} },
    youtube: youtube && { channels: youtube.channels },
    fitness: fitness && { clips: fitness.clips },
  };
  // Loaded without the cache-buster: the chapters import this same module instance.
  (await import(pathToFileURL(join(js, 'media.js')).href)).setMedia(pageMedia);

  const { hash } = await load('ui');
  const sections = [];
  for (const id of CHAPTERS) {
    const chapter = await load(id);
    const markup = chapter.markup();
    for (const [pattern, what] of RANKS) {
      if (pattern.test(markup)) throw new Error(`The ${id} chapter renders ${what}: lists on the 2026 page are unnumbered`);
    }
    sections.push([id, markup, hash(markup)]);
  }
  // "<" is escaped so the JSON can never close its script element.
  const mediaBlock = `<!-- media -->\n  <script type="application/json" data-media>${JSON.stringify(pageMedia).replace(/</g, '\\u003c')}</script>\n  <!-- /media -->`;

  const preloads = moduleGraph(js).map((f) => `  <link rel="modulepreload" href="/assets/js/2026/${f}">`);
  const preloadBlock = ['<!-- modulepreload -->', ...preloads, '  <!-- /modulepreload -->'].join('\n');

  const written = [];
  for (const file of [join(root, 'src/2026/index.html'), join(root, 'dist/2026/index.html')]) {
    if (!existsSync(file)) continue;
    const before = readFileSync(file, 'utf8');
    const after = apply(before, sections, mediaBlock, preloadBlock);
    if (after !== before) {
      writeFileSync(file, after);
      written.push(file.slice(root.length + 1).replace(/\\/g, '/'));
    }
  }
  console.log(`[2026] prerendered ${sections.length} chapters${written.length ? `, updated ${written.join(', ')}` : ', already current'}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await prerender2026();
  } catch (error) {
    console.error(`prerender-2026: ${error.message}`);
    process.exit(1);
  }
}
