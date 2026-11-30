# Estructura del proyecto

## Árbol principal

| Ruta | Responsabilidad |
| --- | --- |
| `src/app/` | componentes, routing y configuración Angular |
| `src/app/pages/` | páginas asociadas a rutas |
| `src/app/pages/dashboard/` | dashboard y visualizaciones Chart.js |
| `src/app/core/i18n/` | selección de idioma y carga de traducciones |
| `src/app/core/ine/` | acceso a la API pública de datos Tempus del INE |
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
- Los KPI consumen las series EPA438090, EPA442577, EPA453100 y EPA452730 de Tempus INE.
- El dashboard añade comparativas temporales y tasas nacionales por sexo y edad.
- Las páginas `activity`, `reports`, `settings`, `gender-comparison` y `age-comparison` usan el componente reutilizable `IneAnalysis`.
- El dashboard incluye un gráfico de evolución comparada y un gráfico de paro por sexo.
- Las gráficas temporales permiten 1, 3, 5 años o el rango completo disponible.
- La navegación usa hash routing para evitar 404 de rutas limpias en GitHub Pages.
- Añadidas páginas de ocupados absolutos y distribución por sector económico.
- Las rutas públicas usan hash routing y el workflow conserva el fallback SPA.
- El sidebar puede contraerse y expandirse sin cambiar las rutas.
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
