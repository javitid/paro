import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, expect, it, afterEach, beforeEach } from 'vitest';
import { IneService } from './ine.service';

describe('IneService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  const snapshot = {
    updatedAt: '2026-01-01T00:00:00.000Z',
    series: {
      EPA452434: [
        { Fecha: 1782856800000, Anyo: 2026, FK_Periodo: 21, Valor: 10.18 },
        { Fecha: 1759269600000, Anyo: 2025, FK_Periodo: 22, Valor: 9.93 },
      ],
    },
  };

  it('reads ordered quarter points from the local snapshot and limits them', () => {
    const service = TestBed.inject(IneService);
    const http = TestBed.inject(HttpTestingController);
    let all: unknown;
    let last: unknown;

    service.getNationalUnemploymentRate().subscribe((points) => (all = points));
    service.getSerie('EPA452434').subscribe((points) => (last = points));

    http.expectOne('data/ine/series.json').flush(snapshot);

    expect(all).toEqual([
      expect.objectContaining({ year: 2025, quarter: 'T4', value: 9.93 }),
      expect.objectContaining({ year: 2026, quarter: 'T3', value: 10.18 }),
    ]);
    expect(last).toEqual([expect.objectContaining({ year: 2026, value: 10.18 })]);
  });

  it('replaces the snapshot with live INE data on refresh', () => {
    const service = TestBed.inject(IneService);
    const http = TestBed.inject(HttpTestingController);
    service.getSerie('EPA452434').subscribe();
    http.expectOne('data/ine/series.json').flush(snapshot);

    service.refresh();
    http
      .expectOne('https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA452434?nult=200')
      .flush({
        COD: 'EPA452434',
        Nombre: 'Tasa de paro',
        Data: [{ Fecha: 1790000000000, Anyo: 2026, FK_Periodo: 22, Valor: 9.5 }],
      });

    let result: unknown;
    service.getSerie('EPA452434').subscribe((points) => (result = points));

    expect(service.version()).toBe(1);
    expect(result).toEqual([expect.objectContaining({ quarter: 'T4', value: 9.5 })]);
  });

  it('requests only the latest quarters for province series on refresh', () => {
    const service = TestBed.inject(IneService);
    const http = TestBed.inject(HttpTestingController);
    service.getSerie('EPA458939').subscribe();
    http.expectOne('data/ine/series.json').flush({
      updatedAt: snapshot.updatedAt,
      series: { EPA458939: [{ Fecha: 1782856800000, Anyo: 2026, FK_Periodo: 21, Valor: 7.32 }] },
    });

    service.refresh();
    http
      .expectOne('https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA458939?nult=5')
      .flush({ COD: 'EPA458939', Nombre: 'Tasa de paro', Data: [] });
  });

  it('keeps the snapshot and flags the failure when the INE is down', () => {
    const service = TestBed.inject(IneService);
    const http = TestBed.inject(HttpTestingController);
    service.getSerie('EPA452434').subscribe();
    http.expectOne('data/ine/series.json').flush(snapshot);

    service.refresh();
    http
      .expectOne('https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA452434?nult=200')
      .error(new ProgressEvent('error'));

    let result: unknown;
    service.getSerie('EPA452434').subscribe((points) => (result = points));

    expect(service.refreshFailed()).toBe(true);
    expect(service.version()).toBe(0);
    expect(result).toEqual([expect.objectContaining({ value: 10.18 })]);
  });
});
