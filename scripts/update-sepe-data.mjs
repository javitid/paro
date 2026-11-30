// Downloads the latest SEPE "paro registrado por municipios" workbook and writes it as JSON.
// Names come from the INE municipality dictionary so they keep their accents.
// Usage: pnpm exec node scripts/update-sepe-data.mjs
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = resolve(root, 'public/data/sepe');
const SEPE = 'https://www.sepe.es';
const LISTING = `${SEPE}/HomeSepe/que-es-el-sepe/estadisticas/datos-estadisticos/municipios.html`;
const HEADERS = { 'User-Agent': 'Mozilla/5.0' };
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
/** Column order of every municipality row: total, men (<25, 25-44, 45+), women (same), sectors. */
const FIELDS = 12;

async function get(url, binary = false) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return binary ? Buffer.from(await response.arrayBuffer()) : response.text();
}

// The listing links to one page per month; the newest one holds the national workbook.
const listing = await get(LISTING);
const months = [...listing.matchAll(/municipios\/(\d{4})\/([a-z]+)\.html/g)]
  .map(([path, year, month]) => ({ path, year: Number(year), month: MONTHS.indexOf(month) + 1 }))
  .filter((item) => item.month > 0)
  .sort((a, b) => a.year - b.year || a.month - b.month);
const latest = months.at(-1);
if (!latest) throw new Error('No monthly page found in the SEPE listing');

const monthPage = await get(`${SEPE}/HomeSepe/que-es-el-sepe/estadisticas/datos-estadisticos/${latest.path}`);
const workbookPath = monthPage.match(/href="([^"]*ESTADISTICA_MUNICIPIOS\.xls)"/)?.[1];
if (!workbookPath) throw new Error('National workbook not found in the monthly page');
const workbookUrl = new URL(workbookPath, SEPE).href;
const workbook = XLSX.read(await get(workbookUrl, true));

async function loadNames() {
  const year = String(new Date().getFullYear()).slice(2);
  for (const suffix of [year, String(Number(year) - 1)]) {
    try {
      const dictionary = XLSX.read(await get(`https://www.ine.es/daco/daco42/codmun/diccionario${suffix}.xlsx`, true));
      const rows = XLSX.utils.sheet_to_json(dictionary.Sheets[dictionary.SheetNames[0]], { header: 1 });
      return new Map(rows.filter((row) => /^\d{2}$/.test(row[1])).map((row) => [`${row[1]}${row[2]}`, String(row[4])]));
    } catch {}
  }
  return new Map();
}

const ARTICLE = /^(.*), (A|As|O|Os|El|La|Los|Las|L'|Les|Els|Es|Ses|Sa|Illes)$/i;
const SMALL_WORDS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'a', 'al', 'o']);

/** "Coruña, A" -> "A Coruña". */
function readable(name) {
  const match = name.match(ARTICLE);
  if (!match) return name;
  return match[2].endsWith("'") ? `${match[2]}${match[1]}` : `${match[2]} ${match[1]}`;
}

/** Fallback when the INE dictionary has no entry: "BALBASES, LOS" -> "Los Balbases". */
function titleCase(name) {
  return readable(name)
    .toLowerCase()
    .split(/(\s+|-|\/)/)
    .map((part, index) => (index > 0 && SMALL_WORDS.has(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('');
}

const names = await loadNames();
const number = (cell) => (typeof cell === 'number' ? cell : null);
const provinces = {};
const municipalities = {};
let periodLabel = '';

for (const sheetName of workbook.SheetNames.filter((name) => name.startsWith('PARO '))) {
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: '' });
  periodLabel ||= rows.slice(0, 6).flat().find((cell) => /^[A-ZÁÉÍÓÚ]+ \d{4}$/.test(String(cell))) ?? '';
  let total = null;
  let province = null;
  for (const row of rows) {
    if (typeof row[0] === 'number') {
      const code = String(row[0]).padStart(5, '0');
      province = code.slice(0, 2);
      const name = names.get(code);
      (municipalities[province] ??= []).push([
        code,
        name ? readable(name) : titleCase(String(row[1])),
        ...row.slice(2, 2 + FIELDS).map(number),
      ]);
    } else if (!total && typeof row[2] === 'number' && String(row[1]).trim()) {
      total = row.slice(2, 2 + FIELDS).map(number);
    }
  }
  if (province && total) provinces[province] = { total, municipalities: municipalities[province].length };
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(resolve(outputDir, 'municipalities'), { recursive: true });

for (const [province, rows] of Object.entries(municipalities)) {
  rows.sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0) || a[1].localeCompare(b[1], 'es'));
  await writeFile(resolve(outputDir, 'municipalities', `${province}.json`), `${JSON.stringify(rows)}\n`);
}

const index = {
  updatedAt: new Date().toISOString(),
  period: { year: latest.year, month: latest.month, label: periodLabel },
  source: workbookUrl,
  provinces,
};
await writeFile(resolve(outputDir, 'index.json'), `${JSON.stringify(index)}\n`);
console.log(
  `SEPE ${periodLabel || `${latest.month}/${latest.year}`}: ${Object.keys(provinces).length} provinces, ` +
    `${Object.values(municipalities).reduce((sum, rows) => sum + rows.length, 0)} municipalities`,
);
