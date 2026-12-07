// Shared build helpers used by build.mjs and dev.mjs; use the existing TypeScript dependency for the list.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectListMarkup } from './projects.mjs';
import { postListMarkup } from './posts.mjs';
import { writeDiscoveryFiles } from './discovery.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const src = join(root, 'src');
export const dist = join(root, 'dist');

// Run the tools' JS entry points with the current Node binary. This avoids shell
// quoting problems on Windows (the project folder name contains a space).
const entries = {
  sass: join(root, 'node_modules', 'sass', 'sass.js'),
  tsc: join(root, 'node_modules', 'typescript', 'bin', 'tsc'),
};

export function clean() {
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
}

// Source-only files that live in src/assets for editing but must never ship:
// unused desktop font formats (.otf/.ttf), design files, placeholder
// .gitkeep files, and the full-size PNG exports in images/ (the site serves optimised
// .webp versions). PNGs at the assets root — og-image, touch icon — do ship.
const SOURCE_ONLY = /(\.(otf|ttf|psd|fig)|\.gitkeep|[\\/]images[\\/].*\.png)$/i;
// The official personal-use package supplies only OTF; ship only the Regular face used at CSS 400 and 500.
const SERVED_OTF = /[\\/]fonts[\\/]PPNeueMontreal-Regular\.otf$/;

// Shared by production, development and preview. Every generated HTML page gets
// the official Google tag; source documents stay free of duplicated snippets.
const GOOGLE_TAG = `
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-PBVPJTHMK6"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-PBVPJTHMK6');
  </script>`;

/** Copies every .html file under `from` into `to`, adding analytics in its head. */
function copyPages(from, to, workList, postList) {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    if (entry.isDirectory()) {
      copyPages(source, join(to, entry.name), workList, postList);
    } else if (entry.name.endsWith('.html')) {
      mkdirSync(to, { recursive: true });
      const html = readFileSync(source, 'utf8').replace(
        '<ul class="work" data-work-list></ul>',
        `<ul class="work" data-work-list data-work-rendered>${workList}</ul>`,
      ).replace(
        '<ol class="posts" data-post-list></ol>',
        `<ol class="posts" data-post-list data-posts-rendered>${postList}</ol>`,
      );
      writeFileSync(join(to, entry.name), html.replace(/<head\b[^>]*>/i, (head) => head + GOOGLE_TAG));
    }
  }
}

/** Copies static files, including the official Regular OTF face, from src/ into dist/. */
export function copyStatic() {
  mkdirSync(dist, { recursive: true });
  copyPages(src, dist, projectListMarkup(join(src, 'ts', 'projects.ts')), postListMarkup(join(src, 'ts', 'posts.ts')));
  writeDiscoveryFiles(dist);
  const assets = join(src, 'assets');
  if (existsSync(assets)) {
    cpSync(assets, join(dist, 'assets'), {
      recursive: true,
      filter: (path) => SERVED_OTF.test(path) || !SOURCE_ONLY.test(path),
    });
  }
}

/** Runs a local binary (sass, tsc). Resolves on exit code 0, rejects otherwise. */
export function run(name, args, { wait = true } = {}) {
  if (!existsSync(entries[name])) {
    throw new Error(`${name} is not installed. Run "npm install" first.`);
  }
  const child = spawn(process.execPath, [entries[name], ...args], { cwd: root, stdio: 'inherit' });
  if (!wait) return child;
  return new Promise((resolvePromise, reject) => {
    child.on('exit', (code) =>
      code === 0 ? resolvePromise() : reject(new Error(`${name} exited with code ${code}`))
    );
  });
}

export const sassArgs = [
  'src/scss/main.scss:dist/assets/css/main.css',
  'src/scss/home.scss:dist/assets/css/home.css',
  'src/scss/2026.scss:dist/assets/css/2026.css',
];
