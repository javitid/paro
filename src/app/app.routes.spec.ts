import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';

describe('app routes', () => {
  it('redirects the root route to the dashboard', () => {
    expect(routes[0]).toMatchObject({
      path: '',
      redirectTo: 'dashboard',
      pathMatch: 'full',
    });
  });

  it('includes the dashboard navigation sections', () => {
    expect(routes.map((route) => route.path)).toEqual([
      '',
      'dashboard',
      'activity',
      'reports',
      'settings',
      'gender-comparison',
      'age-comparison',
      'employment-count',
      'sectors',
      'unemployed-count',
      'provinces',
      'municipalities',
      'regions',
      'contracts',
      'actividad',
      'reportes',
      'configuracion',
      '**',
    ]);
  });
});
