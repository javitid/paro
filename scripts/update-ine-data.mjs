import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'public/data/ine/series.json');
// Province series only need the latest quarters (value and year-over-year change).
const sources = [
  { file: 'src/app/app.routes.ts', history: 200 },
  { file: 'src/app/pages/dashboard/dashboard.ts', history: 200 },
  { file: 'src/app/pages/contracts/contracts.ts', history: 200 },
  { file: 'src/app/core/ine/provinces.ts', history: 5 },
  { file: 'src/app/core/ine/regions.ts', history: 5 },
];

const codes = new Map();
for (const { file, history } of sources) {
  const text = await readFile(resolve(root, file), 'utf8');
  for (const match of text.matchAll(/EPA\d+/g)) codes.set(match[0], Math.max(codes.get(match[0]) ?? 0, history));
}

const series = {};
for (const [code, history] of [...codes].sort(([a], [b]) => a.localeCompare(b))) {
  const url = `https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/${code}?nult=${history}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`INE ${code}: HTTP ${response.status}`);
  const serie = await response.json();
  series[code] = serie.Data.filter((p) => typeof p.Valor === 'number').map(
    ({ Fecha, Anyo, FK_Periodo, Valor }) => ({ Fecha, Anyo, FK_Periodo, Valor }),
  );
  console.log(`${code}: ${series[code].length} points`);
}

let previous = {};
try {
  previous = JSON.parse(await readFile(output, 'utf8'));
} catch {}

// Keep the file untouched when nothing changed, so the timestamp does not create noise.
if (JSON.stringify(previous.series) === JSON.stringify(series)) {
  console.log('No changes');
} else {
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify({ updatedAt: new Date().toISOString(), series })}\n`);
  console.log(`Written ${output}`);
}
