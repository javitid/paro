import { Injectable, signal } from '@angular/core';

export type AppLanguage = 'es' | 'en';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly translations = signal<Record<string, unknown>>({});
  readonly language = signal<AppLanguage>('es');

  constructor() {
    const stored = localStorage.getItem('paro-language');
    const initial = stored === 'en' ? 'en' : 'es';
    localStorage.setItem('paro-language', initial);
    void this.setLanguage(initial);
  }

  async setLanguage(language: AppLanguage): Promise<void> {
    const url = new URL(`assets/i18n/${language}.json`, document.baseURI).toString();
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`Unable to load translations for ${language}`);
    }

    this.translations.set(await response.json() as Record<string, unknown>);
    this.language.set(language);
    document.documentElement.lang = language;
    localStorage.setItem('paro-language', language);
  }

  translate(key: string): string {
    let value: unknown = this.translations();

    for (const segment of key.split('.')) {
      if (!value || typeof value !== 'object' || !(segment in value)) {
        return key;
      }
      value = (value as Record<string, unknown>)[segment];
    }

    return typeof value === 'string' ? value : key;
  }
}
