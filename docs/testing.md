# Guía de pruebas

## Stack

- Unitarias: Vitest mediante `@analogjs/vitest-angular`.
- Aceptación/E2E: Playwright con `playwright-bdd`.
- Gherkin: `features/gherkin/*.feature`.
- Steps: `features/steps/**/*.ts`.
- Unitarias: `src/**/*.spec.ts`.
- Angular TestBed se inicializa desde `src/test-setup.ts` con `setupTestBed({ zoneless: true })`.

## Comandos

```bash
pnpm test:unit --watch=false
pnpm test:e2e
pnpm test:e2e:ui
pnpm test:e2e:playwright
pnpm playwright:install
```

`pnpm test:e2e` genera las especificaciones desde Gherkin y ejecuta Chromium.

## Convenciones

- Mantén los pasos de Playwright legibles y orientados a comportamiento.
- Usa roles y textos visibles antes de añadir selectores frágiles.
- Si cambia una ruta o texto visible usado por E2E, actualiza el feature y los steps juntos.
- Mantén separada la salida generada por Playwright-BDD de las pruebas unitarias.
- Ejecuta lint, build, unitarias y E2E antes de release.
- La navegación al dashboard y el cambio de idioma deben mantenerse cubiertos por roles y textos visibles en Playwright.
- Los enlaces de KPI deben comprobarse mediante E2E.
- La selección de provincia en el mapa y su ranking se comprueban mediante E2E.
- La selección de comunidad autónoma en el mapa y su ranking se comprueban mediante E2E.
- La página de localidades (SEPE) se prueba con tests unitarios (filtro, selección de provincia) y un escenario E2E.
