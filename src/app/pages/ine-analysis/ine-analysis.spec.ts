import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { IneAnalysis } from './ine-analysis';

describe('IneAnalysis', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IneAnalysis],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideCharts(withDefaultRegisterables()),
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              titleKey: 'menu.activity',
              series: [
                { code: 'EPA438090', labelKey: 'ine.bothSexes', color: '#6668dc' },
              ],
            }),
          },
        },
      ],
    });
  });

  it('creates the INE analysis component', () => {
    const fixture = TestBed.createComponent(IneAnalysis);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
