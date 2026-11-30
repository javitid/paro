import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideRouter } from '@angular/router';
import { describe, expect, it, beforeEach } from 'vitest';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideCharts(withDefaultRegisterables()),
      ],
    });
  });

  it('creates the dashboard component', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('starts with four empty KPI values and a loading chart', () => {
    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance as unknown as {
      kpiValues: () => Record<string, number | null>;
      loading: () => boolean;
    };

    expect(component.loading()).toBe(true);
    expect(Object.values(component.kpiValues())).toEqual([null, null, null, null, null, null]);
  });
});
