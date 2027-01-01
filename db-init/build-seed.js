// Generates seed_buildings.sql from osm-data/buildings.osm
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const xml = fs.readFileSync(path.join(root, 'osm-data', 'buildings.osm'), 'utf8');

const attr = (s, k) => {
  const m = s.match(new RegExp('\\b' + k + '=(["\'])(.*?)\\1'));
  return m ? m[2] : null;
};
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const nameOf = (body) => {
  for (const t of body.match(/<tag\b[^>]*>/g) || []) {
    if (attr(t, 'k') === 'name') return decode(attr(t, 'v') || '').trim();
  }
  return '';
};

const nodes = new Map();
for (const n of xml.match(/<node\b[^>]*>/g) || []) {
  nodes.set(attr(n, 'id'), attr(n, 'lon') + ' ' + attr(n, 'lat'));
}

const rows = [];
const ways = new Map();
for (const [all, body] of xml.matchAll(/<way\b[^>]*>([\s\S]*?)<\/way>/g)) {
  const refs = (body.match(/<nd\b[^>]*>/g) || []).map((n) => attr(n, 'ref'));
  const points = refs.map((r) => nodes.get(r)).filter(Boolean);
  const closed = points.length >= 4 && points[0] === points[points.length - 1];
  if (!closed) continue;
  ways.set(attr(all, 'id'), points);
  const name = nameOf(body);
  if (name) rows.push([name, points]);
}
for (const [, body] of xml.matchAll(/<relation\b[^>]*>([\s\S]*?)<\/relation>/g)) {
  const name = nameOf(body);
  const outer = (body.match(/<member\b[^>]*>/g) || [])
    .find((m) => attr(m, 'role') === 'outer' && ways.has(attr(m, 'ref')));
  if (name && outer) rows.push([name, ways.get(attr(outer, 'ref'))]);
}

const sql = rows.map(([name, pts]) =>
  "INSERT INTO buildings (name, geom) VALUES ('" + name.replace(/'/g, "''") +
  "', ST_GeomFromText('POLYGON((" + pts.join(', ') + "))', 4326));").join('\n');
fs.writeFileSync(path.join(__dirname, 'seed_buildings.sql'), sql + '\n');
console.log('Buildings exported: ' + rows.length);
