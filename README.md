# Paro

Proyecto Angular standalone para un dashboard administrativo responsive.

## Stack

- Angular 22
- Angular Material 22
- Chart.js 4 mediante `ng2-charts`
- Traducciones localizadas en `public/assets/i18n/es.json` y `public/assets/i18n/en.json`
- Datos públicos de la tasa de paro desde la API Tempus del INE
- TypeScript 6
- SCSS
- pnpm
- Vitest para unitarias
- Playwright + `playwright-bdd` para pruebas E2E

## Arranque rápido

```bash
corepack enable
pnpm install
pnpm start
```

La aplicación estará disponible en `http://127.0.0.1:4200/dashboard`.

## Comandos

| Comando | Uso |
| --- | --- |
| `pnpm start` | servidor de desarrollo |
| `pnpm build` | build de desarrollo |
| `pnpm build:prod` | build de producción |
| `pnpm build:github` | build para GitHub Pages |
| `pnpm lint` | lint de TypeScript y templates |
| `pnpm lint:fix` | lint con correcciones automáticas |
| `pnpm test:unit --watch=false` | pruebas unitarias |
| `pnpm test:e2e` | generar E2E BDD y ejecutar Chromium |
| `pnpm test:e2e:ui` | E2E interactivo |
| `pnpm playwright:install` | instalar navegadores de Playwright |

## Navegación

- `/dashboard`: indicadores y gráfica trimestral real del INE.
- `/activity`: página preparada para evolución futura.
- `/reports`: página preparada para evolución futura.
- `/settings`: página preparada para evolución futura.
- `/gender-comparison`: comparativa de paro por sexo.
- `/age-comparison`: comparativa de paro por edad.

## Despliegue

Cada push a `master` o `main` ejecuta `.github/workflows/deploy-pages.yml` y publica `dist/paro/browser` en GitHub Pages.

El acceso administrativo está en el menú de usuario del header. La navegación principal se mantiene en el sidebar.

## Documentación

- [Índice documental](docs/README.md)
- [Estructura del proyecto](docs/project-structure.md)
- [Setup local](docs/setup/local-development.md)
- [Guía de pruebas](docs/testing.md)
- [Guía rápida para agentes](docs/agent-quickstart.md)
