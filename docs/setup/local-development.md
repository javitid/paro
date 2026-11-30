# Desarrollo local

## Requisitos

- Node.js 24
- Corepack
- pnpm

## Instalación

```bash
corepack enable
pnpm install
pnpm start
```

## Build

```bash
pnpm build
pnpm build:prod
```

Los artefactos se generan en `dist/paro`.

## Playwright

Instala Chromium la primera vez:

```bash
pnpm playwright:install
pnpm test:e2e
```
