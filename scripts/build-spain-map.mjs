// Builds the simplified maps used by the provinces and regions pages.
// Usage: node scripts/build-spain-map.mjs [provinces|communities]   (default: both)
// Source: https://github.com/codeforgermany/click_that_hood (IGN).
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1000;
const TOLERANCE = 1.2;
const LEVELS = {
  provinces: {
    output: 'public/assets/maps/spain-provinces.json',
    source: 'spain-provinces.geojson',
    codeKey: 'cod_prov',
    canaries: new Set(['35', '38']),
    tiny: new Set(['51', '52']),
  },
  communities: {
    output: 'public/assets/maps/spain-communities.json',
    source: 'spain-communities.geojson',
    codeKey: 'cod_ccaa',
    canaries: new Set(['05']),
    tiny: new Set(['18', '19']),
  },
};
const LOWERCASE_WORDS = /(?<=\s)(De|Del|La|Las|Los)\b/g;

// Equirectangular projection scaled by the cosine of the mean latitude.
const project = ([lon, lat]) => [lon * Math.cos((40 * Math.PI) / 180), -lat];

const polygonsOf = (geometry) =>
  geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

async function build({ output: outputPath, source, codeKey, canaries: CANARIES, tiny: TINY }) {
  const output = resolve(root, outputPath);
  const response = await fetch(`https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/${source}`);
  if (!response.ok) throw new Error(`Map source: HTTP ${response.status}`);
  const { features } = await response.json();
  const projected = features.map((feature) => ({
    code: feature.properties[codeKey],
    name: feature.properties.name.replace(LOWERCASE_WORDS, (word) => word.toLowerCase()),
    polygons: polygonsOf(feature.geometry).map((rings) => rings.map((ring) => ring.map(project))),
  }));

  const bounds = (items) => {
    const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    for (const item of items)
      for (const rings of item.polygons)
        for (const [x, y] of rings[0]) {
          box.minX = Math.min(box.minX, x);
          box.minY = Math.min(box.minY, y);
          box.maxX = Math.max(box.maxX, x);
          box.maxY = Math.max(box.maxY, y);
        }
    return box;
  };

  const mainland = bounds(projected.filter((item) => !CANARIES.has(item.code)));
  const canaries = bounds(projected.filter((item) => CANARIES.has(item.code)));
  const scale = WIDTH / (mainland.maxX - mainland.minX);
  const gap = 18 / scale;
  const dx = mainland.minX - canaries.minX;
  const dy = mainland.maxY + gap - canaries.minY;

  const place = (item, [x, y]) =>
    CANARIES.has(item.code) ? [(x + dx - mainland.minX) * scale, (y + dy - mainland.minY) * scale]
      : [(x - mainland.minX) * scale, (y - mainland.minY) * scale];

  function simplify(points, tolerance) {
    if (points.length <= 4) return points;
    const [ax, ay] = points[0];
    const [bx, by] = points[points.length - 1];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    let worst = 0;
    let index = 0;
    for (let i = 1; i < points.length - 1; i++) {
      const [px, py] = points[i];
      const distance = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
      if (distance > worst) {
        worst = distance;
        index = i;
      }
    }
    if (worst <= tolerance) return [points[0], points[points.length - 1]];
    return [
      ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
      ...simplify(points.slice(index), tolerance),
    ];
  }

  // Closed rings have no usable chord, so each half is simplified on its own.
  function simplifyRing(points, tolerance) {
    if (tolerance === 0 || points.length < 8) return points;
    const mid = Math.floor(points.length / 2);
    return [
      ...simplify(points.slice(0, mid + 1), tolerance),
      ...simplify(points.slice(mid), tolerance).slice(1),
    ];
  }

  const round = (value) => Math.round(value * 10) / 10;

  let maxY = 0;
  const areas = projected.map((item) => {
    const tolerance = TINY.has(item.code) ? 0 : TOLERANCE;
    const d = item.polygons
      .map((rings) =>
        rings
          .map((ring) => {
            const points = simplifyRing(ring.map((point) => place(item, point)), tolerance);
            for (const [, y] of points) maxY = Math.max(maxY, y);
            if (points.length < 4) return '';
            return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`;
          })
          .join(''),
      )
      .join('');
    return { code: item.code, name: item.name, d };
  });

  const height = Math.ceil(maxY) + 4;

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify({ width: WIDTH, height, areas })}\n`);
  console.log(`Written ${output} (${areas.length} areas, ${WIDTH}x${height})`);

}

const requested = process.argv[2];
for (const [level, config] of Object.entries(LEVELS)) if (!requested || requested === level) await build(config);
