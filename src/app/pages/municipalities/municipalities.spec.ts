import { TestBed } from '@angular/core/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { SepeIndex, SepeService, toBreakdown } from '../../core/sepe/sepe.service';
import { Municipalities } from './municipalities';

const index: SepeIndex = {
  updatedAt: '2026-11-30T00:00:00Z',
  period: { year: 2026, month: 10, label: 'OCTUBRE 2026' },
  source: '',
  provinces: { '18': { total: [1000, 100, 200, 200, 100, 200, 200, 10, 90, 100, 700, 100], municipalities: 3 } },
};
const municipality = (code: string, name: string, total: number | null) => ({ code, name, ...toBreakdown([total]) });

interface MunicipalitiesInternals {
  selectProvince: (code: string) => void;
  select: (code: string) => void;
  updateFilter: (event: Event) => void;
  rows: () => unknown[];
  visibleRows: () => { name: string }[];
  kpis: () => { key: string; value: string }[];
  active: () => { name: string } | null;
  refresh: () => void;
}

describe('Municipalities', () => {
  let component: MunicipalitiesInternals;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideCharts(withDefaultRegisterables()),
        {
          provide: SepeService,
          useValue: {
            getIndex: () => of(index),
            refresh: () => of({ ...index, provinces: { '18': { total: [2000], municipalities: 3 } } }),
            getMunicipalities: () =>
              of([municipality('18087', 'Granada', 500), municipality('18183', 'Motril', 120), municipality('18900', 'Íllora', null)]),
          },
        },
      ],
    });
    component = TestBed.createComponent(Municipalities).componentInstance as unknown as MunicipalitiesInternals;
  });

  it('waits for a province before showing any municipality', () => {
    expect(component.rows()).toHaveLength(0);
    expect(component.kpis()).toHaveLength(0);
  });

  it('loads the municipalities and summarises the province once it is selected', () => {
    component.selectProvince('18');

    expect(component.rows()).toHaveLength(3);
    expect(component.kpis().map((kpi) => kpi.key)).toEqual(['total', 'women', 'under25', 'services']);
    expect(component.kpis().find((kpi) => kpi.key === 'services')?.value).toContain('70');
  });

  it('filters municipalities ignoring case and accents and shows the selected detail', () => {
    component.selectProvince('18');
    component.updateFilter({ target: { value: 'ILLORA' } } as unknown as Event);
    expect(component.visibleRows().map((row) => row.name)).toEqual(['Íllora']);

    component.select('18087');
    expect(component.active()?.name).toBe('Granada');
    component.select('18087');
    expect(component.active()).toBeNull();
  });

  it('reloads the selected province with the refreshed snapshot', () => {
    component.selectProvince('18');
    expect(component.kpis()[0].value).toBe('1.000');
    component.refresh();
    expect(component.kpis()[0].value).toBe('2.000');
    expect(component.rows()).toHaveLength(3);
  });
});
