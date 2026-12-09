// Builds data/border-geo.json (the lightweight map for demo 08) from the full source file geo.json.
// Run:  node scripts/build-border-geo.mjs path/to/geo.json
// Keeps: border, rivers, places, main roads (class >= 3), contours every 100 m. Drops: elevation grid, images, minor roads.
// Coordinates are metres east/south of (33.2N, 35.45E); stored in units of 10 m to keep the file small.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const src = process.argv[2]; if (!src) { console.error('usage: node scripts/build-border-geo.mjs geo.json'); process.exit(1); }
const g = JSON.parse(readFileSync(src, 'utf8')), S = 10, q = a => a.map(v => Math.round(v / S));
const out = {
  meta: { lat0: 33.2, lon0: 35.45, scale: S, x0: Math.round(g.meta.X0 / S), y0: Math.round(g.meta.Y0 / S), x1: Math.round(g.meta.X1 / S), y1: Math.round(g.meta.Y1 / S),
    source: 'OpenStreetMap contributors (ODbL); SRTM contours', note: 'x east, y south; multiply by scale for metres' },
  border: q(g.border),
  rivers: g.rivers.map(q),
  places: g.places.filter(p => p[1] <= 3).map(([n, r, x, y]) => [n, r, Math.round(x / S), Math.round(y / S)]),
  roads: g.roads.filter(r => r[0] >= 3).map(([k, a]) => [k, q(a)]),
  contours: g.contours.filter(c => c[0] % 100 === 0).map(([l, a]) => [l, q(a)])
};
mkdirSync('data', { recursive: true });
writeFileSync('data/border-geo.json', JSON.stringify(out));
console.log('roads', out.roads.length, 'contours', out.contours.length, 'places', out.places.length);
