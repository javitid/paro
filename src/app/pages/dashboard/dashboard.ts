import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { IneService } from '../../core/ine/ine.service';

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
    activity: null as number | null,
    employment: null as number | null,
    unemployment: null as number | null,
    womenUnemployment: null as number | null,
    menUnemployment: null as number | null,
    under25Unemployment: null as number | null,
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

  protected setPeriod(limit: number): void {
    this.periodLimit.set(limit);
    this.loadDashboard();
  }

  protected loadDashboard(): void {
    this.loadUnemployment();

    forkJoin({
      activity: this.ine.getSerie('EPA438090'),
      employment: this.ine.getSerie('EPA442577'),
      unemployment: this.ine.getSerie('EPA453100'),
      womenUnemployment: this.ine.getSerie('EPA452730'),
      menUnemployment: this.ine.getSerie('EPA452592'),
      under25Unemployment: this.ine.getSerie('EPA452436'),
      activityHistory: this.ine.getSerie('EPA438090', this.periodLimit()),
      employmentHistory: this.ine.getSerie('EPA442577', this.periodLimit()),
      unemploymentHistory: this.ine.getSerie('EPA452434', this.periodLimit()),
    }).subscribe({
      next: (values) => {
        this.kpiValues.set({
          activity: values.activity.at(-1)?.value ?? null,
          employment: values.employment.at(-1)?.value ?? null,
          unemployment: values.unemployment.at(-1)?.value ?? null,
          womenUnemployment: values.womenUnemployment.at(-1)?.value ?? null,
          menUnemployment: values.menUnemployment.at(-1)?.value ?? null,
          under25Unemployment: values.under25Unemployment.at(-1)?.value ?? null,
        });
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
