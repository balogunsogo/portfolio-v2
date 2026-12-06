// Turns the recording of the run on the Fitness card (a TCX from the watch, or a GPX) into
// src/ts/2026/run-route.ts, the route and pace data the card draws. Run by hand (not in the build):
//   node scripts/run-2026.mjs path/to/run.tcx
// The constants below describe the run: change them with the file when the card moves to a new
// run. The script prints the moving time, splits and best efforts for content.ts.
//
// What ships is a shape, not coordinates: the route is projected into SVG units here, and no
// latitude or longitude reaches the page. The first and last TRIM metres are left off the drawn
// line so it doesn't show where the run started and ended; the clock, distance and pace still
// cover the whole run.
//
// Cleaning: a point reached faster than MAX_SPEED from the last kept one is a GPS jump and is
// dropped, from the route and from the distance. The rest is smoothed (a moving average of SMOOTH
// points each side) and scaled to KM, the device's own distance. A stretch counts as moving when
// its speed is at least STILL m/s, so stops drop out of the clock; MOVING, when set, scales that
// to a published moving time. SPLITS, when set, fits each kilometre to a published split (the
// recording still shapes the pace inside it). Pace at each sample is taken over ±WINDOW metres.
//
// The 6 December 2026 run: Strava's copy (from a recording with a point every ~5 s) read 14.31 km
// at 4:34 /km, but 4.5 km of it was jumps. The watch's TCX records every second; it's the source.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'src/ts/2026/run-route.ts');
const DATE = '6 December 2026';
const KM = 11.8;          // the watch's lap distance, 11,803 m
const MOVING = null;      // seconds, or null to keep the recording's own moving time
const SPLITS = [];        // published km splits in seconds, or none
const MAX_SPEED = 6.5;    // m/s (2:34 /km): faster steps are GPS jumps
const STILL = 0.8;        // m/s
const SMOOTH = 0;         // points each side in the moving average (0: the watch's own positions)
const STEP = 20;          // metres between samples
const WINDOW = 100;       // pace window, ± metres
const TRIM = 200;         // metres left off each end of the drawn line
const HEIGHT = 600;       // SVG units for the route's north-south extent
const PAD = 16;

const file = process.argv[2];
if (!file) { console.error('Usage: node scripts/run-2026.mjs path/to/run.tcx'); process.exit(1); }
const xml = readFileSync(file, 'utf8');
const raw = /<TrainingCenterDatabase/.test(xml)
  ? [...xml.matchAll(/<Trackpoint>([\s\S]*?)<\/Trackpoint>/g)].flatMap((m) => {
    const lat = m[1].match(/<LatitudeDegrees>([^<]+)/), lon = m[1].match(/<LongitudeDegrees>([^<]+)/);
    return lat && lon ? [{ lat: Number(lat[1]), lon: Number(lon[1]), t: Date.parse(m[1].match(/<Time>([^<]+)/)[1]) / 1000 }] : [];
  })
  : [...xml.matchAll(/<trkpt lat="([-\d.]+)" lon="([-\d.]+)">[\s\S]*?<time>([^<]+)<\/time>/g)]
    .map((m) => ({ lat: Number(m[1]), lon: Number(m[2]), t: Date.parse(m[3]) / 1000 }));
if (raw.length < 10) { console.error('No track points found'); process.exit(1); }

const R = 6371008.8, rad = Math.PI / 180;
const hav = (a, b) => {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// Drop GPS jumps, then smooth.
const kept = [raw[0]];
let jumps = 0;
for (const p of raw.slice(1)) {
  const last = kept.at(-1);
  const s = hav(last, p);
  if (p.t > last.t && s / (p.t - last.t) <= MAX_SPEED) kept.push(p); else jumps += s;
}
const pts = kept.map((p, i) => {
  let lat = 0, lon = 0, n = 0;
  for (let j = Math.max(0, i - SMOOTH); j <= Math.min(kept.length - 1, i + SMOOTH); j++) { lat += kept[j].lat; lon += kept[j].lon; n++; }
  return { lat: lat / n, lon: lon / n, t: p.t };
});

// Distance, scaled to the device's; moving time.
const dist = [0];
for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + hav(pts[i - 1], pts[i]));
const measured = dist.at(-1);
for (let i = 0; i < dist.length; i++) dist[i] *= (KM * 1000) / measured;
const mov = [0];
for (let i = 1; i < pts.length; i++) {
  const dt = pts[i].t - pts[i - 1].t;
  mov.push(mov[i - 1] + ((dist[i] - dist[i - 1]) / dt >= STILL ? dt : 0));
}
if (MOVING) { const f = MOVING / mov.at(-1); for (let i = 0; i < mov.length; i++) mov[i] *= f; }

/** Position and moving time at a distance. */
const at = (d) => {
  const c = Math.min(Math.max(d, 0), dist.at(-1));
  const i = dist.findIndex((v) => v >= c);
  if (i <= 0) return { lat: pts[0].lat, lon: pts[0].lon, t: mov[0] };
  const f = (c - dist[i - 1]) / (dist[i] - dist[i - 1] || 1);
  return {
    lat: pts[i - 1].lat + (pts[i].lat - pts[i - 1].lat) * f,
    lon: pts[i - 1].lon + (pts[i].lon - pts[i - 1].lon) * f,
    t: mov[i - 1] + (mov[i] - mov[i - 1]) * f,
  };
};

// Fit to published splits, when there are any.
if (SPLITS.length) {
  const marks = [0, ...SPLITS.map((_, i) => (i + 1) * 1000), KM * 1000];
  const own = marks.map((d) => at(d).t);
  const pub = [0];
  SPLITS.forEach((s) => pub.push(pub.at(-1) + s));
  pub.push(mov.at(-1));
  for (let i = 0; i < mov.length; i++) {
    let j = marks.length - 2;
    while (j > 0 && dist[i] < marks[j]) j--;
    mov[i] = pub[j] + ((mov[i] - own[j]) / (own[j + 1] - own[j] || 1)) * (pub[j + 1] - pub[j]);
  }
}

// Project (equirectangular, north up) into SVG units.
const lats = pts.map((p) => p.lat), lons = pts.map((p) => p.lon);
const lat0 = Math.max(...lats), lat1 = Math.min(...lats), lon0 = Math.min(...lons), lon1 = Math.max(...lons);
const k = Math.cos(((lat0 + lat1) / 2) * rad);
const unit = HEIGHT / (lat0 - lat1);
const width = Math.ceil((lon1 - lon0) * k * unit + 2 * PAD);
const height = HEIGHT + 2 * PAD;
const project = (p) => [PAD + (p.lon - lon0) * k * unit, PAD + (lat0 - p.lat) * unit];

const total = KM * 1000;
const n = Math.round(total / STEP);
const xs = [], ys = [], ts = [], paces = [];
for (let s = 0; s <= n; s++) {
  const d = Math.min(s * STEP, total);
  const [x, y] = project(at(Math.min(Math.max(d, TRIM), total - TRIM)));
  xs.push(Math.round(x * 10) / 10);
  ys.push(Math.round(y * 10) / 10);
  ts.push(Math.round(at(d).t));
  const a = Math.max(0, d - WINDOW), b = Math.min(total, d + WINDOW);
  paces.push(Math.round((at(b).t - at(a).t) / ((b - a) / 1000)));
}

writeFileSync(OUT, `// Generated by scripts/run-2026.mjs from the recording of the ${DATE} run. Don't edit:
// re-run the script. A sample every ${STEP} m: x and y in the route's SVG units (north up; the first
// and last ${TRIM} m sit on the drawn line's ends), moving time in seconds and pace in seconds per km
// over ±${WINDOW} m.

export const RUN_ROUTE = {
  step: ${STEP},
  trim: ${TRIM},
  view: [${width}, ${height}] as const,
  x: [${xs.join(',')}],
  y: [${ys.join(',')}],
  t: [${ts.join(',')}],
  pace: [${paces.join(',')}],
};
`);

// Figures for content.ts.
const two = (v) => String(v).padStart(2, '0');
const fmt = (secs) => { const s = Math.round(secs); return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`; };
const moving = mov.at(-1);
const whole = Math.floor(KM);
const splits = Array.from({ length: whole }, (_, i) => fmt(at((i + 1) * 1000).t - at(i * 1000).t));
const rest = total - whole * 1000;
const best = (m) => {
  let b = Infinity, j = 0;
  for (let i = 0; i < dist.length; i++) {
    while (j < dist.length && dist[j] - dist[i] < m) j++;
    if (j < dist.length) b = Math.min(b, mov[j] - mov[i]);
  }
  return b === Infinity ? '—' : fmt(b);
};
console.log(`[run] ${raw.length} points, ${(jumps / 1000).toFixed(2)} km of jumps dropped, ${(measured / 1000).toFixed(2)} km measured → ${KM} km; ${n + 1} samples, view ${width} × ${height}`);
console.log(`[run] moving ${fmt(moving)}, average ${fmt(moving / KM)} /km, elapsed ${fmt(raw.at(-1).t - raw[0].t)}`);
console.log(`[run] splits ${splits.join(' ')}${rest > 0 ? `, last ${(rest / 1000).toFixed(2)} km at ${fmt((moving - at(whole * 1000).t) / (rest / 1000))} /km` : ''}`);
console.log(`[run] best 1 mile ${best(1609.34)}, 2 mile ${best(3218.69)}, 5K ${best(5000)}, 10K ${best(10000)}`);
