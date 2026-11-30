import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
      ok: true,
      json: async () => ({
        menu: {
          dashboard: url.includes('/en.json') ? 'Dashboard' : 'Dashboard',
        },
      }),
    })));
    TestBed.configureTestingModule({});
  });

  afterEach(() => vi.unstubAllGlobals());

  it('uses Spanish when no language was saved', async () => {
    const service = TestBed.inject(I18nService);

    await vi.waitFor(() => expect(service.language()).toBe('es'));

    expect(localStorage.getItem('paro-language')).toBe('es');
  });

  it('stores and applies an English preference', async () => {
    const service = TestBed.inject(I18nService);

    await service.setLanguage('en');

    expect(service.language()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('paro-language')).toBe('en');
  });
});
