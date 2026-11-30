import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { IneService } from './core/ine/ine.service';
import { ConfirmRefreshDialog } from './core/ui/confirm-refresh-dialog';

describe('App refresh confirmation', () => {
  const open = vi.fn();
  const refresh = vi.fn();

  beforeEach(() => {
    open.mockReset();
    refresh.mockReset();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideCharts(withDefaultRegisterables()),
        { provide: MatDialog, useValue: { open } },
      ],
    });
    const ine = TestBed.inject(IneService);
    ine.refresh = refresh;
  });

  function confirmRefresh(): void {
    const app = TestBed.createComponent(App).componentInstance as unknown as {
      confirmRefresh: () => void;
    };
    app.confirmRefresh();
  }

  it('refreshes only after the user confirms', () => {
    open.mockReturnValue({ afterClosed: () => of(true) });

    confirmRefresh();

    expect(open).toHaveBeenCalledWith(ConfirmRefreshDialog);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('does not refresh when the user cancels', () => {
    open.mockReturnValue({ afterClosed: () => of(false) });

    confirmRefresh();

    expect(open).toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });
});
