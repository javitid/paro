import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { catchError, of } from 'rxjs';
import { ConfirmRefreshDialog } from '../../core/ui/confirm-refresh-dialog';
import { I18nService } from '../../core/i18n/i18n.service';
import { PROVINCES } from '../../core/ine/provinces';
import { SepeBreakdown, SepeIndex, SepeMunicipality, SepeService, toBreakdown } from '../../core/sepe/sepe.service';

const TOP_MUNICIPALITIES = 10;

@Component({
  imports: [
    BaseChartDirective,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  selector: 'app-municipalities',
  styleUrl: './municipalities.scss',
  templateUrl: './municipalities.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Municipalities {
  private readonly sepe = inject(SepeService);
  protected readonly i18n = inject(I18nService);

  protected readonly provinces = [...PROVINCES].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  protected readonly province = signal<string | null>(null);
  protected readonly filter = signal('');
  protected readonly selected = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  protected readonly rows = signal<SepeMunicipality[]>([]);
  private readonly dialog = inject(MatDialog);
  private readonly index = signal<SepeIndex | null>(null);
  protected readonly refreshing = signal(false);
  protected readonly refreshFailed = signal(false);

  constructor() {
    this.sepe
      .getIndex()
      .pipe(catchError(() => of(null)))
      .subscribe((index) => this.index.set(index));
  }

  protected readonly period = computed(() => {
    const period = this.index()?.period;
    if (!period) return '';
    return new Date(period.year, period.month - 1).toLocaleDateString(this.i18n.language(), {
      month: 'long',
      year: 'numeric',
    });
  });

  protected readonly summary = computed<SepeBreakdown | null>(() => {
    const province = this.province();
    const total = province ? this.index()?.provinces[province]?.total : null;
    return total ? toBreakdown(total) : null;
  });

  protected readonly kpis = computed(() => {
    const summary = this.summary();
    if (!summary?.total) return [];
    const total = summary.total;
    const sum = (...values: (number | null)[]) => values.reduce<number>((acc, value) => acc + (value ?? 0), 0);
    const share = (value: number) => (value / total) * 100;
    return [
      { key: 'total', value: this.integer(total) },
      { key: 'women', value: this.percent(share(sum(summary.womenUnder25, summary.women25to44, summary.womenOver45))) },
      { key: 'under25', value: this.percent(share(sum(summary.menUnder25, summary.womenUnder25))) },
      { key: 'services', value: this.percent(share(sum(summary.services))) },
    ];
  });

  protected readonly visibleRows = computed(() => {
    const term = this.normalize(this.filter());
    return term ? this.rows().filter((row) => this.normalize(row.name).includes(term)) : this.rows();
  });

  protected readonly active = computed(() => this.rows().find((row) => row.code === this.selected()) ?? null);

  protected readonly chartType = 'bar' as const;
  protected readonly chartData = computed<ChartData<'bar'>>(() => {
    const top = this.rows().slice(0, TOP_MUNICIPALITIES);
    return {
      labels: top.map((row) => row.name),
      datasets: [{
        label: this.i18n.translate('municipalities.registered'),
        data: top.map((row) => row.total ?? 0),
        backgroundColor: '#6668dc',
        borderRadius: 4,
      }],
    };
  });
  protected readonly chartOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { x: { beginAtZero: true, grid: { color: '#edf0f5' } }, y: { grid: { display: false } } },
  };

  protected selectProvince(code: string): void {
    this.province.set(code);
    this.selected.set(null);
    this.filter.set('');
    this.rows.set([]);
    this.loading.set(true);
    this.error.set(false);
    this.sepe.getMunicipalities(code).subscribe({
      next: (rows) => {
        if (this.province() !== code) return;
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  protected confirmRefresh(): void {
    this.dialog
      .open(ConfirmRefreshDialog, { data: { messageKey: 'municipalities.refreshConfirmMessage' } })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) this.refresh();
      });
  }

  private refresh(): void {
    if (this.refreshing()) return;
    this.refreshing.set(true);
    this.refreshFailed.set(false);
    this.sepe.refresh().subscribe({
      next: (index) => {
        this.index.set(index);
        this.refreshing.set(false);
        const province = this.province();
        if (province) this.selectProvince(province);
      },
      error: () => {
        this.refreshing.set(false);
        this.refreshFailed.set(true);
      },
    });
  }

  protected select(code: string): void {
    this.selected.update((current) => (current === code ? null : code));
  }

  protected updateFilter(event: Event): void {
    this.filter.set((event.target as HTMLInputElement).value);
  }

  protected integer(value: number | null): string {
    return value === null ? '<5' : value.toLocaleString(this.i18n.language(), { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
  }

  protected percent(value: number): string {
    return `${value.toLocaleString(this.i18n.language(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  }

  protected share(row: SepeMunicipality): string {
    const total = this.summary()?.total;
    return row.total !== null && total ? this.percent((row.total / total) * 100) : '–';
  }

  private normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  }
}
