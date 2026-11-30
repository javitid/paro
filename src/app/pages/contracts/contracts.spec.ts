import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { describe, expect, it } from 'vitest';
import { Contracts } from './contracts';

describe('Contracts', () => {
  it('creates the contracts page', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideCharts(withDefaultRegisterables())],
    });
    const fixture = TestBed.createComponent(Contracts);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
