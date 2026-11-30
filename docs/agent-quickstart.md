# Guía rápida para agentes

## Archivos clave

- `src/app/app.ts`: shell, menú lateral y header.
- `src/app/app.html`: navegación y estructura principal.
- `src/app/app.routes.ts`: rutas de aplicación.
- `src/app/pages/dashboard/dashboard.ts`: datos y configuración de Chart.js.
- `src/app/pages/dashboard/dashboard.html`: vista del dashboard.

## Validación mínima

```bash
pnpm lint
pnpm build
pnpm test:unit --watch=false
pnpm test:e2e
```

Antes de cambios de UI, revisa `docs/project-structure.md` y `docs/testing.md`.
