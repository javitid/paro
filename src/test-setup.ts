import '@angular/compiler';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

setupTestBed({ zoneless: true });

HTMLCanvasElement.prototype.getContext = (() => ({
  canvas: {},
  measureText: () => ({ width: 0 }),
  setTransform: () => undefined,
  save: () => undefined,
  restore: () => undefined,
})) as unknown as typeof HTMLCanvasElement.prototype.getContext;

globalThis.fetch = async () =>
  new Response(
      JSON.stringify({
        menu: {
          dashboard: 'Dashboard',
          activity: 'Tasa de actividad',
          reports: 'Tasa de empleo',
          settings: 'Tasa de paro',
        },
        header: {
          search: 'Buscar',
          notifications: 'Notificaciones',
          adminMenu: 'Abrir menú de administrador',
          admin: 'Admin',
          account: 'Mi cuenta',
          settings: 'Configuración',
          language: 'Idioma',
          spanish: 'Español',
          english: 'Inglés',
        },
        dashboard: {},
        placeholder: {},
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
