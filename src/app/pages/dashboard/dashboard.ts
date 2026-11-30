import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { IneDataPoint, IneService } from '../../core/ine/ine.service';

interface Kpi {
  key: string;
  labelKey: string;
  link: string;
  tone: 'purple' | 'blue' | 'orange' | 'green';
  icon: string;
  value: number | null;
  /** Year-over-year change in the unit of the value. */
  change: number | null;
  unit: 'percent' | 'thousands';
  /** Whether an increase is good news. */
  upIsGood: boolean;
}

const ICONS = {
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  chart: 'M3 3v18h18M7 16l4-4 3 3 5-7',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  check: 'M20 6 9 17l-5-5',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  sprout: 'M12 21v-6m0 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-12V3',
  swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4m4 4H7',
};

@Component({
  imports: [MatButtonModule, MatCardModule, MatProgressSpinnerModule, BaseChartDirective, RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly ine = inject(IneService);
  protected readonly i18n = inject(I18nService);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly latestLabel = signal('');
  protected readonly latestValue = signal<number | null>(null);
  protected readonly periodLimit = signal(24);
  protected readonly kpiValues = signal({
    unemployment: null as number | null,
    activity: null as number | null,
    employment: null as number | null,
    womenUnemployment: null as number | null,
    menUnemployment: null as number | null,
    under25Unemployment: null as number | null,
    unemployed: null as number | null,
    temporary: null as number | null,
  });
  private readonly kpiChanges = signal<Record<string, number | null>>({});

  protected readonly kpis = computed<Kpi[]>(() => {
    const values = this.kpiValues();
    const changes = this.kpiChanges();
    const kpi = (
      key: keyof typeof values,
      labelKey: string,
      link: string,
      tone: Kpi['tone'],
      icon: string,
      unit: Kpi['unit'] = 'percent',
    ): Kpi => ({ key, labelKey, link, tone, icon, unit, upIsGood: false, value: values[key], change: changes[key] ?? null });
    return [
      kpi('unemployment', 'dashboard.unemployment', '/settings', 'purple', ICONS.people),
      kpi('unemployed', 'dashboard.unemployed', '/unemployed-count', 'orange', ICONS.clock, 'thousands'),
      { ...kpi('activity', 'dashboard.activityRate', '/activity', 'blue', ICONS.chart), upIsGood: true },
      { ...kpi('employment', 'dashboard.employmentRate', '/reports', 'green', ICONS.check), upIsGood: true },
      kpi('womenUnemployment', 'dashboard.womenUnemployment', '/gender-comparison', 'green', ICONS.check),
      kpi('menUnemployment', 'ine.men', '/gender-comparison', 'blue', ICONS.person),
      kpi('under25Unemployment', 'dashboard.under25Unemployment', '/age-comparison', 'orange', ICONS.sprout),
      kpi('temporary', 'dashboard.temporaryRate', '/contracts', 'purple', ICONS.swap),
    ];
  });

  protected comparisonData: ChartData<'line'> = { labels: [], datasets: [] };
  protected readonly comparisonOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom' } },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } },
      y: { beginAtZero: true, ticks: { callback: (value) => `${value}%` } },
    },
  };
  protected readonly comparisonType = 'line' as const;

  protected sexData: ChartData<'bar'> = { labels: [], datasets: [] };
  protected readonly sexOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'nearest', intersect: true },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: (items) => items[0]?.label ?? '',
          label: (context) => `${context.parsed.y?.toFixed(2)}%`,
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { callback: (value) => `${value}%` } },
    },
  };
  protected readonly sexType = 'bar' as const;

  protected lineData: ChartData<'line'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Tasa de paro (%)',
      borderColor: '#6668dc',
      backgroundColor: 'rgba(102, 104, 220, 0.12)',
      pointBackgroundColor: '#6668dc',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: true,
      tension: 0.35,
    }],
  };

  protected readonly lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) => `${context.parsed.y?.toFixed(2)}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#a1a6b2', font: { size: 9 }, maxTicksLimit: 12 },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#edf0f5' },
        ticks: { color: '#abb1be', font: { size: 9 }, callback: (value) => `${value}%` },
      },
    },
  };

  protected readonly lineType = 'line' as const;

  constructor() {
    this.loadDashboard();

    effect(() => {
      if (this.ine.version() > 0) {
        untracked(() => this.loadDashboard());
      }
    });
  }

  protected formatKpi(kpi: Kpi): string {
    if (kpi.value === null) return '—';
    const locale = this.i18n.language();
    return kpi.unit === 'percent'
      ? `${kpi.value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
      : `${kpi.value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${this.i18n.translate('provinces.thousands')}`;
  }

  protected formatChange(kpi: Kpi): string {
    if (kpi.change === null) return '';
    const sign = kpi.change > 0 ? '+' : '';
    const unit = kpi.unit === 'percent' ? this.i18n.translate('provinces.points') : this.i18n.translate('provinces.thousands');
    return `${sign}${kpi.change.toLocaleString(this.i18n.language(), { minimumFractionDigits: 1, maximumFractionDigits: 2 })} ${unit}`;
  }

  protected isGood(kpi: Kpi): boolean {
    return kpi.change !== null && kpi.change !== 0 && (kpi.change > 0) === kpi.upIsGood;
  }

  protected setPeriod(limit: number): void {
    this.periodLimit.set(limit);
    this.loadDashboard();
  }

  protected loadDashboard(): void {
    this.loadUnemployment();

    const kpiCodes = {
      unemployment: 'EPA453100',
      activity: 'EPA438090',
      employment: 'EPA442577',
      womenUnemployment: 'EPA452730',
      menUnemployment: 'EPA452592',
      under25Unemployment: 'EPA452436',
      unemployed: 'EPA387800',
      temporary: 'EPA416256',
    };

    forkJoin({
      kpis: forkJoin(Object.fromEntries(Object.entries(kpiCodes).map(([key, code]) => [key, this.ine.getSerie(code, 5)]))),
      menUnemployment: this.ine.getSerie('EPA452592'),
      womenUnemployment: this.ine.getSerie('EPA452730'),
      activityHistory: this.ine.getSerie('EPA438090', this.periodLimit()),
      employmentHistory: this.ine.getSerie('EPA442577', this.periodLimit()),
      unemploymentHistory: this.ine.getSerie('EPA452434', this.periodLimit()),
    }).subscribe({
      next: (values) => {
        const latest = (points: IneDataPoint[]) => points.at(-1)?.value ?? null;
        const change = (points: IneDataPoint[]) =>
          points.length >= 5 ? points[points.length - 1].value - points[0].value : null;
        const kpis = values.kpis as Record<string, IneDataPoint[]>;
        this.kpiValues.update((current) =>
          Object.fromEntries(Object.keys(current).map((key) => [key, latest(kpis[key])])) as typeof current,
        );
        this.kpiChanges.set(Object.fromEntries(Object.entries(kpis).map(([key, points]) => [key, change(points)])));
        this.buildComparisonCharts(values.activityHistory, values.employmentHistory, values.unemploymentHistory);
        this.buildSexChart(values.menUnemployment, values.womenUnemployment);
      },
      error: () => undefined,
    });
  }

  private buildComparisonCharts(
    activity: Array<{ year: number; quarter: string; value: number }>,
    employment: Array<{ year: number; quarter: string; value: number }>,
    unemployment: Array<{ year: number; quarter: string; value: number }>,
  ): void {
    const labels = unemployment.map((point) => `${point.year} ${point.quarter}`);
    this.comparisonData = {
      labels,
      datasets: [
        {
          label: this.i18n.translate('dashboard.activityRate'),
          data: activity.map((point) => point.value),
          borderColor: '#4d87d8',
          backgroundColor: 'rgba(77, 135, 216, 0.10)',
          tension: 0.35,
        },
        {
          label: this.i18n.translate('dashboard.employmentRate'),
          data: employment.map((point) => point.value),
          borderColor: '#52a887',
          backgroundColor: 'rgba(82, 168, 135, 0.10)',
          tension: 0.35,
        },
        {
          label: this.i18n.translate('dashboard.unemployment'),
          data: unemployment.map((point) => point.value),
          borderColor: '#6668dc',
          backgroundColor: 'rgba(102, 104, 220, 0.10)',
          tension: 0.35,
        },
      ],
    };
  }

  private buildSexChart(
    men: Array<{ value: number }>,
    women: Array<{ value: number }>,
  ): void {
    this.sexData = {
      labels: [
        this.i18n.translate('ine.men'),
        this.i18n.translate('ine.women'),
      ],
      datasets: [{
        label: this.i18n.translate('dashboard.unemployment'),
        data: [men.at(-1)?.value ?? 0, women.at(-1)?.value ?? 0],
        backgroundColor: ['#4d87d8', '#dc9461'],
        borderRadius: 6,
        borderSkipped: false,
      }],
    };
  }

  protected loadUnemployment(): void {
    this.loading.set(true);
    this.error.set(false);

    this.ine.getSerie('EPA452434', this.periodLimit())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (points) => {
          this.lineData = {
            labels: points.map((point) => `${point.year} ${point.quarter}`),
            datasets: [{
              ...this.lineData.datasets[0],
              data: points.map((point) => point.value),
            }],
          };

          const latest = points.at(-1);
          if (latest) {
            this.latestValue.set(latest.value);
            this.latestLabel.set(`${latest.year} ${latest.quarter}`);
          }
        },
        error: () => this.error.set(true),
      });
  }
}
