# Estructura del proyecto

## Árbol principal

| Ruta | Responsabilidad |
| --- | --- |
| `src/app/` | componentes, routing y configuración Angular |
| `src/app/pages/` | páginas asociadas a rutas |
| `src/app/pages/dashboard/` | dashboard y visualizaciones Chart.js |
| `src/app/core/i18n/` | selección de idioma y carga de traducciones |
| `src/app/core/ine/` | acceso a la API pública de datos Tempus del INE y catálogos de provincias (`provinces.ts`) y comunidades autónomas (`regions.ts`) |
| `src/app/pages/provinces/` | mapa SVG interactivo y ranking de paro; sirve las rutas `/provinces` y `/regions` según `data.level` |
| `src/app/pages/contracts/` | tipo de contrato y jornada |
| `public/assets/maps/` | mapas de provincias y comunidades autónomas simplificados, generado con `scripts/build-spain-map.mjs` |
| `src/app/pages/placeholder/` | plantilla temporal para páginas futuras |
| `public/assets/i18n/` | traducciones separadas en español e inglés |
| `features/gherkin/` | escenarios de aceptación Gherkin |
| `features/steps/` | implementaciones Playwright-BDD |
| `docs/` | documentación de setup, arquitectura y calidad |

## Arquitectura frontend

- Cada página es standalone.
- `app.ts` actúa como shell y contiene el sidebar, toolbar y menú de usuario.
- `app.routes.ts` declara las rutas y el fallback.
- Angular Material aporta componentes de navegación, tarjetas y botones.
- `ng2-charts` expone los componentes de Chart.js.
- Chart.js está registrado mediante `provideCharts(withDefaultRegisterables())`.
- El español es el idioma predeterminado y se persiste en `localStorage`.
- Las traducciones se sirven desde archivos JSON separados por idioma.
- La gráfica principal consume la serie nacional EPA452434 de Tempus INE.
- Los 8 KPI del dashboard (tasa de paro, parados, actividad, empleo, paro de mujeres y hombres, paro juvenil y temporalidad) consumen series EPA de Tempus INE y muestran la variación frente al mismo trimestre del año anterior (verde si mejora, rojo si empeora).
- El dashboard añade comparativas temporales y tasas nacionales por sexo y edad.
- Las páginas `activity`, `reports`, `settings`, `gender-comparison` y `age-comparison` usan el componente reutilizable `IneAnalysis`.
- El dashboard incluye un gráfico de evolución comparada y un gráfico de paro por sexo.
- Las gráficas temporales permiten 1, 3, 5 años o el rango completo disponible.
- La navegación usa hash routing para evitar 404 de rutas limpias en GitHub Pages.
- Añadidas páginas de ocupados absolutos y distribución por sector económico.
- Las rutas públicas usan hash routing y el workflow conserva el fallback SPA.
- La página `unemployed-count` muestra los parados en valor absoluto (miles) por sexo con `IneAnalysis`.
- La página `regions` reutiliza el componente de provincias con el mapa `spain-communities.json` y las series de la tabla 14506 (tasa) y 65332 (parados). El INE (EPA) no publica datos por municipio, por eso la sección de localidades usa el SEPE.
- La página `municipalities` muestra el paro registrado por municipio (SEPE, `ESTADISTICA_MUNICIPIOS.xls`) tras elegir provincia. Los datos son un snapshot mensual en `public/data/sepe/` (índice + un JSON por provincia) servido por `src/app/core/sepe/sepe.service.ts`. Se regenera con `node scripts/update-sepe-data.mjs`; el botón de refrescar del header solo actualiza datos del INE; la página de localidades tiene su propio botón (con diálogo de confirmación) que recarga el último snapshot publicado sin usar la caché. El workflow `deploy-pages.yml` ejecuta `update-sepe-data.mjs` (y el del INE) en cada despliegue y a diario mediante cron (06:00 UTC), por lo que el snapshot se mantiene al día automáticamente. El SEPE oculta cifras menores de 5 (`<5`) y no hay tasa de paro por localidad.
- La página `provinces` pinta un mapa SVG (sin librerías) coloreado por tasa de paro o parados y un ranking enlazado con el mapa; las series provinciales solo guardan los últimos 5 trimestres.
- La página `contracts` compara contratos indefinidos/temporales y jornada completa/parcial, con las tasas de temporalidad y parcialidad.
- `scripts/update-ine-data.mjs` descarga todos los códigos `EPA…` que aparecen en rutas, dashboard, contratos y provincias.
- El sidebar puede contraerse y expandirse sin cambiar las rutas.
- El shell ocupa toda la altura: sidebar y cabecera son fijos, el scroll vertical es solo del contenido de la página, y el menú lateral tiene su propio scroll. `MenuTooltip` muestra un tooltip solo si la etiqueta está truncada o el sidebar contraído.
- Los indicadores locales pueden vivir como señales o datos derivados simples; no se usa un store global hasta que haya persistencia o dominio complejo.

## Capas

```mermaid
flowchart LR
  A[Router] --> B[Shell]
  B --> C[Sidebar Material]
  B --> D[Header Material]
  B --> E[RouterOutlet]
  E --> F[Dashboard]
  E --> G[Páginas placeholder]
  F --> H[ng2-charts]
  H --> I[Chart.js]
```
