import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const SITE_ORIGIN = 'https://www.balogunoluwasogo.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Folders served on their own subdomain by middleware.js at the repo root. Their pages use the
 * subdomain as canonical and are listed in that folder's own sitemap.xml and robots.txt
 * (which the middleware serves at the subdomain root), never in the main sitemap: a sitemap may
 * only list URLs on its own host. A page is listed only once its config says 'live' and its
 * robots noindex meta is gone; until then it is left out.
 */
const SUBDOMAINS = {
  '2026': { origin: 'https://2026.balogunoluwasogo.com', config: 'src/ts/2026/config.ts' },
};

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)]
    .map(([, name, , value]) => [name.toLowerCase(), value]));
}

const escapeXml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character]);

/** Reads `config.status` from a TypeScript config module, as posts.mjs reads its registry. */
function status(file) {
  const source = join(root, file);
  const { outputText } = ts.transpileModule(readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  runInNewContext(outputText, { exports }, { filename: source });
  return exports.config?.status;
}

function sitemap(urls) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...urls].sort().map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

/** Regenerate discovery files from the canonical URLs in the built HTML pages. */
export function writeDiscoveryFiles(directory) {
  const urls = new Set();
  const subUrls = Object.fromEntries(Object.keys(SUBDOMAINS).map((folder) => [folder, new Set()]));

  function visit(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = join(folder, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'assets') visit(file);
      } else if (entry.name.endsWith('.html')) {
        const html = readFileSync(file, 'utf8');
        const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
        const meta = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag));
        const noindex = meta.some((tag) => /^(robots|googlebot)$/i.test(tag.name ?? '')
          && /\b(noindex|none)\b/i.test(tag.content ?? ''));
        const top = relative(directory, file).split(/[\\/]/)[0];
        const sub = top in SUBDOMAINS && top !== entry.name ? SUBDOMAINS[top] : null;
        if (noindex) continue;

        const canonical = [...head.matchAll(/<link\b[^>]*>/gi)]
          .map(([tag]) => attributes(tag))
          .find((tag) => /\bcanonical\b/i.test(tag.rel ?? ''));
        if (!canonical?.href) throw new Error(`Missing canonical URL in ${file}`);
        const url = new URL(canonical.href);
        if (url.origin !== (sub ? sub.origin : SITE_ORIGIN) || url.search || url.hash) {
          throw new Error(`Unexpected canonical URL in ${file}: ${canonical.href}`);
        }
        if (!sub) {
          urls.add(url.href);
        } else if (status(sub.config) === 'live') {
          subUrls[top].add(url.href);
        } else {
          console.warn(`[discovery] ${relative(directory, file)} has no noindex but ${sub.config} is not 'live': left out of the sitemap`);
        }
      }
    }
  }

  visit(directory);
  writeFileSync(join(directory, 'sitemap.xml'), sitemap(urls));
  writeFileSync(join(directory, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
  for (const [folder, found] of Object.entries(subUrls)) {
    if (!found.size) continue;
    const { origin } = SUBDOMAINS[folder];
    mkdirSync(join(directory, folder), { recursive: true });
    writeFileSync(join(directory, folder, 'sitemap.xml'), sitemap(found));
    writeFileSync(join(directory, folder, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
  }
}
