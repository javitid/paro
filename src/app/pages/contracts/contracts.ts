import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { forkJoin } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { IneDataPoint, IneService } from '../../core/ine/ine.service';

interface ContractSeries {
  code: string;
  labelKey: string;
  color: string;
}

const CONTRACT_SERIES: ContractSeries[] = [
  { code: 'EPA400155', labelKey: 'contracts.indefinite', color: '#52a887' },
  { code: 'EPA400159', labelKey: 'contracts.temporary', color: '#dc9461' },
];

const WORKDAY_SERIES: ContractSeries[] = [
  { code: 'EPA400144', labelKey: 'contracts.fullTime', color: '#6668dc' },
  { code: 'EPA400145', labelKey: 'contracts.partTime', color: '#4d87d8' },
];

/** Percentage of salaried workers with a temporary contract. */
const TEMPORARY_RATE_CODE = 'EPA416256';

const PERIODS = [4, 12, 20, 40];

@Component({
  imports: [MatCardModule, MatProgressSpinnerModule, BaseChartDirective],
  selector: 'app-contracts',
  styleUrl: './contracts.scss',
  templateUrl: './contracts.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contracts {
  private readonly ine = inject(IneService);
  protected readonly i18n = inject(I18nService);

  protected readonly periods = PERIODS;
  protected readonly periodLimit = signal(20);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly latestLabel = signal('');
  protected readonly kpis = signal<{ labelKey: string; value: string; color: string }[]>([]);
  protected readonly contractData = signal<ChartData<'line'>>({ labels: [], datasets: [] });
  protected readonly workdayData = signal<ChartData<'line'>>({ labels: [], datasets: [] });

  protected readonly chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${context.parsed.y?.toLocaleString(this.i18n.language())} ${this.i18n.translate('contracts.thousands')}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } },
      y: {
        beginAtZero: true,
        ticks: { callback: (value) => `${value} ${this.i18n.translate('contracts.thousands')}` },
      },
    },
  };

  constructor() {
    effect(() => {
      this.ine.version();
      const limit = this.periodLimit();
      untracked(() => this.load(limit));
    });
  }

  protected setPeriod(limit: number): void {
    this.periodLimit.set(limit);
  }

  protected periodLabelKey(limit: number): string {
    return { 4: 'period.oneYear', 12: 'period.threeYears', 20: 'period.fiveYears', 40: 'period.complete' }[limit] ?? '';
  }

  private load(limit: number): void {
    this.loading.set(true);
    const all = [...CONTRACT_SERIES, ...WORKDAY_SERIES];

    forkJoin({
      charts: forkJoin(Object.fromEntries(all.map((item) => [item.code, this.ine.getSerie(item.code, limit)]))),
      temporaryRate: this.ine.getSerie(TEMPORARY_RATE_CODE, 1),
    }).subscribe({
      next: ({ charts, temporaryRate }) => {
        this.contractData.set(this.toChart(CONTRACT_SERIES, charts));
        this.workdayData.set(this.toChart(WORKDAY_SERIES, charts));

        const latest = (code: string) => charts[code]?.at(-1)?.value ?? 0;
        const fullTime = latest('EPA400144');
        const partTime = latest('EPA400145');
        const partShare = fullTime + partTime > 0 ? (partTime / (fullTime + partTime)) * 100 : 0;
        const format = (value: number) =>
          `${value.toLocaleString(this.i18n.language(), { maximumFractionDigits: 1 })}%`;
        this.kpis.set([
          { labelKey: 'contracts.temporaryRate', value: format(temporaryRate.at(-1)?.value ?? 0), color: '#dc9461' },
          { labelKey: 'contracts.partTimeRate', value: format(partShare), color: '#4d87d8' },
        ]);

        const last = charts['EPA400155']?.at(-1);
        this.latestLabel.set(last ? `${last.year} ${last.quarter}` : '');
        this.error.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  private toChart(series: ContractSeries[], results: Record<string, IneDataPoint[]>): ChartData<'line'> {
    return {
      labels: (results[series[0].code] ?? []).map((point) => `${point.year} ${point.quarter}`),
      datasets: series.map((item) => ({
        label: this.i18n.translate(item.labelKey),
        data: (results[item.code] ?? []).map((point) => point.value),
        borderColor: item.color,
        backgroundColor: `${item.color}22`,
        pointRadius: 2,
        pointHoverRadius: 5,
        tension: 0.35,
        fill: false,
      })),
    };
  }
}
