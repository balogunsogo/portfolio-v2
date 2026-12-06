// Turns the Strava GPX of the 22 November 2026 run into src/ts/2026/run-route.ts, the route
// and pace data the Fitness run card draws. Run by hand (not in the build):
//   node scripts/run-2026.mjs path/to/Morning_Run.gpx
//
// What ships is a shape, not coordinates: the route is projected into SVG units here, and no
// latitude or longitude reaches the page. The first and last TRIM metres are left off the drawn
// line so it doesn't show where the run started and ended; the clock, distance and pace still
// cover the whole run.
//
// The GPX is smoothed (a short moving average, as GPS jitter adds distance), then scaled to
// Strava's own figures: 5.03 km and 33:16 moving time. A second counts as moving when the
// smoothed speed is at least STILL m/s. Each kilometre's time is then fitted to Strava's split
// (the GPS still shapes the pace inside it), so the card's clock and splits always agree; the
// last 30 m take what's left of 33:16. Pace at each 10 m sample is taken over ±WINDOW metres.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'src/ts/2026/run-route.ts');
const KM = 5.03;          // Strava distance
const MOVING = 1996;      // Strava moving time, 33:16
const SPLITS = [336, 378, 385, 429, 452]; // Strava's km splits (5:36 … 7:32), as in content.ts
const STEP = 10;          // metres between samples
const TRIM = 200;         // metres left off each end of the drawn line
const WINDOW = 50;        // pace window, ± metres
const STILL = 1;          // m/s
const SMOOTH = 2;         // points each side in the moving average
const HEIGHT = 600;       // SVG units for the route's north-south extent
const PAD = 16;

const file = process.argv[2];
if (!file) { console.error('Usage: node scripts/run-2026.mjs path/to/run.gpx'); process.exit(1); }
const xml = readFileSync(file, 'utf8');
const raw = [...xml.matchAll(/<trkpt lat="([-\d.]+)" lon="([-\d.]+)">[\s\S]*?<time>([^<]+)<\/time>/g)]
  .map((m) => ({ lat: Number(m[1]), lon: Number(m[2]), t: Date.parse(m[3]) / 1000 }));
if (raw.length < 10) { console.error('No track points found'); process.exit(1); }

// Smooth, then measure.
const pts = raw.map((p, i) => {
  let lat = 0, lon = 0, n = 0;
  for (let j = Math.max(0, i - SMOOTH); j <= Math.min(raw.length - 1, i + SMOOTH); j++) { lat += raw[j].lat; lon += raw[j].lon; n++; }
  return { lat: lat / n, lon: lon / n, t: p.t };
});
const R = 6371008.8, rad = Math.PI / 180;
const hav = (a, b) => {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const dist = [0];
for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + hav(pts[i - 1], pts[i]));
const scale = (KM * 1000) / dist.at(-1);
for (let i = 0; i < dist.length; i++) dist[i] *= scale;

// Moving time, scaled to Strava's.
const mov = [0];
for (let i = 1; i < pts.length; i++) {
  const dt = pts[i].t - pts[i - 1].t;
  mov.push(mov[i - 1] + ((dist[i] - dist[i - 1]) / dt >= STILL ? dt : 0));
}
const tScale = MOVING / mov.at(-1);
for (let i = 0; i < mov.length; i++) mov[i] *= tScale;

// Fit each kilometre to Strava's split.
const gpsTime = (d) => { const i = dist.findIndex((v) => v >= d); if (i <= 0) return mov[0]; const f = (d - dist[i - 1]) / (dist[i] - dist[i - 1] || 1); return mov[i - 1] + (mov[i] - mov[i - 1]) * f; };
const marks = [0, 1000, 2000, 3000, 4000, 5000, KM * 1000];
const gpsAt = marks.map(gpsTime);
const strava = [0];
SPLITS.forEach((s) => strava.push(strava.at(-1) + s));
strava.push(MOVING);
for (let i = 0; i < mov.length; i++) {
  let k = marks.length - 2;
  while (k > 0 && dist[i] < marks[k]) k--;
  const f = (mov[i] - gpsAt[k]) / (gpsAt[k + 1] - gpsAt[k] || 1);
  mov[i] = strava[k] + f * (strava[k + 1] - strava[k]);
}

// Interpolate position and time at a distance.
const at = (d) => {
  const c = Math.min(Math.max(d, 0), dist.at(-1));
  let i = dist.findIndex((v) => v >= c);
  if (i <= 0) return { lat: pts[0].lat, lon: pts[0].lon, t: mov[0] };
  const f = (c - dist[i - 1]) / (dist[i] - dist[i - 1] || 1);
  return {
    lat: pts[i - 1].lat + (pts[i].lat - pts[i - 1].lat) * f,
    lon: pts[i - 1].lon + (pts[i].lon - pts[i - 1].lon) * f,
    t: mov[i - 1] + (mov[i] - mov[i - 1]) * f,
  };
};

// Project (equirectangular, north up) into SVG units.
const lats = pts.map((p) => p.lat), lons = pts.map((p) => p.lon);
const lat0 = Math.max(...lats), lat1 = Math.min(...lats), lon0 = Math.min(...lons), lon1 = Math.max(...lons);
const k = Math.cos(((lat0 + lat1) / 2) * rad);
const unit = HEIGHT / (lat0 - lat1);
const width = Math.ceil((lon1 - lon0) * k * unit + 2 * PAD);
const height = HEIGHT + 2 * PAD;
const project = (p) => [PAD + (p.lon - lon0) * k * unit, PAD + (lat0 - p.lat) * unit];

const n = Math.round((KM * 1000) / STEP);
const xs = [], ys = [], ts = [], paces = [];
for (let s = 0; s <= n; s++) {
  const d = Math.min(s * STEP, KM * 1000);
  const shown = at(Math.min(Math.max(d, TRIM), KM * 1000 - TRIM));
  const [x, y] = project(shown);
  xs.push(Math.round(x * 10) / 10);
  ys.push(Math.round(y * 10) / 10);
  ts.push(Math.round(at(d).t));
  const a = Math.max(0, d - WINDOW), b = Math.min(KM * 1000, d + WINDOW);
  paces.push(Math.round((at(b).t - at(a).t) / ((b - a) / 1000)));
}
ts[n] = MOVING;

const out = `// Generated by scripts/run-2026.mjs from the Strava GPX of the 22 November 2026 run. Don't
// edit: re-run the script. A sample every ${STEP} m: x and y in the route's SVG units (north up;
// the first and last ${TRIM} m sit on the drawn line's ends), moving time in seconds and pace in
// seconds per km over ±${WINDOW} m.

export const RUN_ROUTE = {
  step: ${STEP},
  trim: ${TRIM},
  view: [${width}, ${height}] as const,
  x: [${xs.join(',')}],
  y: [${ys.join(',')}],
  t: [${ts.join(',')}],
  pace: [${paces.join(',')}],
};
`;
writeFileSync(OUT, out);
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const splits = [1, 2, 3, 4, 5].map((km) => fmt(at(Math.min(km * 1000, KM * 1000)).t - at((km - 1) * 1000).t));
console.log(`[run] ${raw.length} points → ${n + 1} samples, view ${width} × ${height}, splits ${splits.join(' ')}, pace ${fmt(Math.min(...paces))}–${fmt(Math.max(...paces))} /km`);
