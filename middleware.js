// Vercel Routing Middleware: serves the 2026 page at 2026.balogunoluwasogo.com.
//
// A rewrite in vercel.json can't do this: Vercel serves a matching static file before it applies
// rewrites, so "/" on the subdomain got the home page's index.html, and /sitemap.xml and
// /robots.txt got the main site's. Middleware runs before the filesystem. On the subdomain every
// path except /assets/ and /2026 is served from /2026 (so "/" is the page and /sitemap.xml,
// /robots.txt are dist/2026's); the address bar keeps the subdomain. Every other host passes
// straight through. No dependencies: the two response headers are what @vercel/functions'
// rewrite() and next() set.

const HOST = '2026.balogunoluwasogo.com';

export const config = { matcher: '/((?!assets/).*)' };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.hostname !== HOST || url.pathname === '/2026' || url.pathname.startsWith('/2026/')) {
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }
  const target = new URL(`/2026${url.pathname === '/' ? '' : url.pathname}${url.search}`, url);
  return new Response(null, { headers: { 'x-middleware-rewrite': target.toString() } });
}
