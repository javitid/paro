# Guía de agentes

- Mantén `pnpm` como gestor de paquetes.
- Prioriza componentes standalone y `ChangeDetectionStrategy.OnPush`.
- Usa Angular Material para controles, layouts y navegación.
- Usa Chart.js mediante `ng2-charts` para gráficas; no implementes gráficas manualmente con CSS.
- Mantén Vitest con AnalogJS como runner unitario.
- Mantén Playwright con `playwright-bdd` para aceptación.
- Conserva Gherkin en `features/gherkin/*.feature`.
- Conserva las definiciones de pasos en `features/steps/**/*.ts`.
- Usa `src/**/*.spec.ts` para pruebas unitarias.
- Ejecuta lint, build, unitarias y E2E antes de considerar un cambio listo.
