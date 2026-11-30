import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, beforeEach } from 'vitest';
import { Placeholder } from './placeholder';

describe('Placeholder', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Placeholder],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              titleKey: 'menu.activity',
              descriptionKey: 'placeholder.activityDescription',
            }),
          },
        },
      ],
    });
  });

  it('creates the placeholder component', () => {
    const fixture = TestBed.createComponent(Placeholder);

    expect(fixture.componentInstance).toBeTruthy();
  });
});
