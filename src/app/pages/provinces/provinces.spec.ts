import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { IneService } from '../../core/ine/ine.service';
import { PROVINCES } from '../../core/ine/provinces';
import { REGIONS } from '../../core/ine/regions';
import { ActivatedRoute } from '@angular/router';
import { Provinces, ProvinceRow, scaleColor } from './provinces';

const point = (value: number) => ({ date: new Date(), quarter: 'T3', year: 2026, value });

// Rate grows with the province index and the unemployed count shrinks with it.
const seriesByCode = new Map(
  PROVINCES.flatMap((province, index) => [
    [province.rateCode, [point(1), point(1), point(1), point(1), point(index + 1)]],
    [province.unemployedCode, [point(1000 - index)]],
  ]),
);

interface ProvincesInternals {
  ranking: () => ProvinceRow[];
  active: () => { row: ProvinceRow; rank: number } | null;
  setMetric: (metric: 'rate' | 'unemployed') => void;
  select: (code: string) => void;
}

describe('scaleColor', () => {
  it('goes from the light to the dark end of the scale and greys out missing data', () => {
    expect(scaleColor(2, 2, 10)).toBe('rgb(239, 239, 255)');
    expect(scaleColor(10, 2, 10)).toBe('rgb(60, 62, 170)');
    expect(scaleColor(null, 2, 10)).toBe('#e6e9f0');
  });
});

describe('Provinces', () => {
  let component: ProvincesInternals;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { level: 'provinces' } } } },
        {
          provide: IneService,
          useValue: {
            version: signal(0),
            getSerie: (code: string) => of(seriesByCode.get(code) ?? []),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(Provinces);
    TestBed.inject(HttpTestingController)
      .expectOne('assets/maps/spain-provinces.json')
      .flush({ width: 10, height: 10, areas: [] });
    component = fixture.componentInstance as unknown as ProvincesInternals;
  });

  it('ranks every province by unemployment rate and reports the yearly change', () => {
    const ranking = component.ranking();

    expect(ranking).toHaveLength(PROVINCES.length);
    expect(ranking[0]).toMatchObject({ code: PROVINCES.at(-1)?.code, rate: PROVINCES.length });
    expect(ranking[0].rateChange).toBe(PROVINCES.length - 1);
  });

  it('re-ranks by unemployed people when the metric changes', () => {
    component.setMetric('unemployed');

    expect(component.ranking()[0]).toMatchObject({ code: PROVINCES[0].code, unemployed: 1000 });
  });

  it('shows the selected province with its rank and clears it when selected again', () => {
    const first = PROVINCES[0].code;
    component.select(first);

    expect(component.active()).toMatchObject({ row: { code: first }, rank: PROVINCES.length });

    component.select(first);
    expect(component.active()).toBeNull();
  });
});

describe('Provinces page in regions mode', () => {
  it('loads the communities map and ranks the autonomous communities', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { level: 'regions' } } } },
        {
          provide: IneService,
          useValue: {
            version: signal(0),
            getSerie: (code: string) => {
              const index = REGIONS.findIndex((region) => region.rateCode === code);
              return of(index >= 0 ? [point(index + 1)] : []);
            },
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(Provinces);
    TestBed.inject(HttpTestingController)
      .expectOne('assets/maps/spain-communities.json')
      .flush({ width: 10, height: 10, areas: [] });
    const component = fixture.componentInstance as unknown as ProvincesInternals;

    expect(component.ranking()).toHaveLength(REGIONS.length);
    expect(component.ranking()[0]).toMatchObject({ code: REGIONS.at(-1)?.code });
  });
});
