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

  it('maps the INE unemployment series to ordered quarter points', () => {
    const service = TestBed.inject(IneService);
    let result: unknown;

    service.getNationalUnemploymentRate().subscribe((points) => {
      result = points;
    });

    const request = TestBed.inject(HttpTestingController).expectOne(
      'https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA452434?nult=40',
    );
    request.flush({
      COD: 'EPA452434',
      Nombre: 'Tasa de paro',
      Data: [
        { Fecha: 1759269600000, Anyo: 2025, FK_Periodo: 22, Valor: 9.93 },
        { Fecha: 1782856800000, Anyo: 2026, FK_Periodo: 21, Valor: 10.18 },
      ],
    });

    expect(result).toEqual([
      expect.objectContaining({ year: 2025, quarter: 'T4', value: 9.93 }),
      expect.objectContaining({ year: 2026, quarter: 'T3', value: 10.18 }),
    ]);
  });
});
