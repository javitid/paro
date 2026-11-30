import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { forkJoin, finalize } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { IneDataPoint, IneService } from '../../core/ine/ine.service';

interface IneSeriesConfig {
  code: string;
  labelKey: string;
  color: string;
}

@Component({
  imports: [MatCardModule, MatProgressSpinnerModule, BaseChartDirective],
  selector: 'app-ine-analysis',
  styleUrl: './ine-analysis.scss',
  templateUrl: './ine-analysis.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IneAnalysis {
  private readonly route = inject(ActivatedRoute);
  private readonly ine = inject(IneService);
  protected readonly i18n = inject(I18nService);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly latestLabel = signal('');
  protected readonly latestValues = signal<Record<string, number>>({});
  protected readonly titleKey = signal('menu.dashboard');
  protected unit: 'percent' | 'thousands' = 'percent';
  protected readonly periodLimit = signal(24);
  protected readonly availablePeriods = signal(0);
  private activeSeries: IneSeriesConfig[] = [];
  protected readonly chartType = signal<'line' | 'bar'>('line');

  protected readonly chartData = signal<ChartData<'line' | 'bar'>>({
    labels: [],
    datasets: [],
  });

  protected readonly sectorHistoryData = signal<ChartData<'line'>>({
    labels: [],
    datasets: [],
  });
  protected readonly sectorHistoryOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.parsed.y?.toLocaleString('es-ES')} mil`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } },
      y: {
        beginAtZero: true,
        ticks: { callback: (value) => `${value} mil` },
      },
    },
  };
  protected readonly sectorHistoryType = 'line' as const;

  protected chartOptions: ChartOptions<'line' | 'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'nearest', intersect: true },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        filter: (item) => typeof item.raw === 'number',
        callbacks: {
          title: (items) => items[0]?.label ?? '',
          label: (context) => this.unit === 'thousands'
            ? `${context.dataset.label}: ${context.parsed.y?.toLocaleString('es-ES')} mil personas`
            : `${context.dataset.label}: ${context.parsed.y?.toFixed(2)}%`,
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: { callback: (value) => this.unit === 'thousands'
          ? `${value} mil`
          : `${value}%` },
      },
    },
  };

  private configureChartInteractions(): void {
    if (this.chartType() === 'line') {
      this.chartOptions = {
        ...this.chartOptions,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            filter: (item) => typeof item.raw === 'number',
            callbacks: {
              title: (items) => items[0]?.label ?? '',
              label: (context) => this.unit === 'thousands'
                ? `${context.dataset.label}: ${context.parsed.y?.toLocaleString('es-ES')} mil`
                : `${context.dataset.label}: ${context.parsed.y?.toFixed(2)}%`,
            },
          },
        },
      };
    } else {
      this.chartOptions = {
        ...this.chartOptions,
        interaction: { mode: 'nearest', intersect: true },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            filter: (item) => typeof item.raw === 'number',
            callbacks: {
              title: (items) => items[0]?.label ?? '',
              label: (context) => this.unit === 'thousands'
                ? `${context.parsed.y?.toLocaleString('es-ES')} mil`
                : `${context.parsed.y?.toFixed(2)}%`,
            },
          },
        },
      };
    }
  }

  constructor() {
    this.route.data.subscribe((data) => {
      this.titleKey.set((data['titleKey'] as string) ?? 'menu.dashboard');
      this.unit = data['unit'] === 'thousands' ? 'thousands' : 'percent';
      const series = (data['series'] ?? []) as IneSeriesConfig[];
      this.activeSeries = series;
      this.chartType.set(data['chartType'] === 'bar' ? 'bar' : 'line');
      this.configureChartInteractions();
      this.loadSeries(series, this.periodLimit());
    });

    effect(() => {
      if (this.ine.version() > 0) {
        untracked(() => this.loadSeries(this.activeSeries, this.periodLimit()));
      }
    });
  }

  protected setPeriod(limit: number): void {
    this.periodLimit.set(limit);
    this.loadSeries(this.activeSeries, limit);
  }

  private loadSeries(series: IneSeriesConfig[], limit = 24): void {
    if (!series.length) {
      this.error.set(true);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(false);

    forkJoin(
      Object.fromEntries(
        series.map((item) => [item.code, this.ine.getSerie(item.code, limit)]),
      ) as Record<string, ReturnType<IneService['getSerie']>>,
    )
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (results) => {
          if (this.chartType() === 'bar') {
            this.buildBarChart(series, results);
            if (this.titleKey() === 'menu.sectors') {
              this.buildSectorHistory(series, results);
            }
          } else {
            this.buildLineChart(series, results);
          }
        },
        error: () => this.error.set(true),
      });
  }

  private buildLineChart(
    series: IneSeriesConfig[],
    results: Record<string, IneDataPoint[]>,
  ): void {
    const labels = results[series[0].code]?.map((point) => `${point.year} ${point.quarter}`) ?? [];
    this.availablePeriods.set(labels.length);
    const latestValues: Record<string, number> = {};

    this.chartData.set({
      labels,
      datasets: series.map((item) => {
        const points = results[item.code] ?? [];
        const latest = points.at(-1);
        if (latest) {
          latestValues[item.code] = latest.value;
          this.latestLabel.set(`${latest.year} ${latest.quarter}`);
        }
        return {
          label: this.i18n.translate(item.labelKey),
          data: points.map((point) => point.value),
          borderColor: item.color,
          backgroundColor: `${item.color}22`,
          pointRadius: 2,
          pointHoverRadius: 5,
          tension: 0.35,
          fill: false,
        };
      }),
    });
    this.latestValues.set(latestValues);
  }

  private buildBarChart(
    series: IneSeriesConfig[],
    results: Record<string, IneDataPoint[]>,
  ): void {
    const latestValues: Record<string, number> = {};
    this.availablePeriods.set(results[series[0].code]?.length ?? 0);
    series.forEach((item) => {
      const latest = results[item.code]?.at(-1);
      if (latest) {
        latestValues[item.code] = latest.value;
        this.latestLabel.set(`${latest.year} ${latest.quarter}`);
      }
    });

    const labels = series.map((item) => this.i18n.translate(item.labelKey));
    this.chartData.set({
      labels,
      datasets: [{
        label: this.i18n.translate('ine.currentRate'),
        data: series.map((item) => latestValues[item.code] ?? 0),
        backgroundColor: series.map((item) => item.color),
        borderRadius: 6,
        borderSkipped: false,
      }],
    });
    this.latestValues.set(latestValues);
  }

  private buildSectorHistory(
    series: IneSeriesConfig[],
    latestResults: Record<string, IneDataPoint[]>,
  ): void {
    const baseSeries = latestResults[series[0].code] ?? [];
    const labels = baseSeries.map((point) => `${point.year} ${point.quarter}`);

    this.sectorHistoryData.set({
      labels,
      datasets: series.map((item) => {
        const points = latestResults[item.code] ?? [];
        return {
          label: this.i18n.translate(item.labelKey),
          data: points.map((point) => point.value),
          borderColor: item.color,
          backgroundColor: `${item.color}18`,
          pointRadius: 2,
          pointHoverRadius: 5,
          tension: 0.35,
          fill: false,
        };
      }),
    });
  }
}
