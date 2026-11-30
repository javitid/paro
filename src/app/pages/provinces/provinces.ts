import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { IneDataPoint, IneService } from '../../core/ine/ine.service';
import { PROVINCES } from '../../core/ine/provinces';
import { REGIONS } from '../../core/ine/regions';

export type ProvinceMetric = 'rate' | 'unemployed';

export interface ProvinceRow {
  code: string;
  name: string;
  rate: number | null;
  /** Year-over-year change of the rate, in percentage points. */
  rateChange: number | null;
  /** Unemployed people, in thousands. */
  unemployed: number | null;
}

interface MapArea {
  code: string;
  name: string;
  d: string;
}

interface MapData {
  width: number;
  height: number;
  areas: MapArea[];
}

export type GeoLevel = 'provinces' | 'regions';

const LEVELS = {
  provinces: { areas: PROVINCES, mapUrl: 'assets/maps/spain-provinces.json', history: 5 },
  regions: { areas: REGIONS, mapUrl: 'assets/maps/spain-communities.json', history: 5 },
};
const SCALE_LOW = [239, 239, 255];
const SCALE_HIGH = [60, 62, 170];
const NO_DATA_COLOR = '#e6e9f0';

/** Maps a value to a color between the light and dark end of the scale. */
export function scaleColor(value: number | null, min: number, max: number): string {
  if (value === null) return NO_DATA_COLOR;
  const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 1;
  const [r, g, b] = SCALE_LOW.map((low, i) => Math.round(low + (SCALE_HIGH[i] - low) * ratio));
  return `rgb(${r}, ${g}, ${b})`;
}

@Component({
  imports: [MatCardModule, MatProgressSpinnerModule],
  selector: 'app-provinces',
  styleUrl: './provinces.scss',
  templateUrl: './provinces.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Provinces {
  private readonly http = inject(HttpClient);
  private readonly ine = inject(IneService);
  protected readonly i18n = inject(I18nService);
  /** The same page renders provinces or autonomous communities depending on the route data. */
  protected readonly level: GeoLevel = inject(ActivatedRoute).snapshot.data['level'] ?? 'provinces';
  private readonly config = LEVELS[this.level];

  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly map = signal<MapData | null>(null);
  protected readonly rows = signal<ProvinceRow[]>([]);
  protected readonly periodLabel = signal('');
  protected readonly metric = signal<ProvinceMetric>('rate');
  protected readonly selected = signal<string | null>(null);
  protected readonly hovered = signal<string | null>(null);

  private readonly values = computed(() => {
    const metric = this.metric();
    return new Map(this.rows().map((row) => [row.code, this.valueOf(row, metric)]));
  });

  protected readonly range = computed(() => {
    const present = [...this.values().values()].filter((value): value is number => value !== null);
    return { min: Math.min(...present), max: Math.max(...present) };
  });

  protected readonly ranking = computed(() => {
    const values = this.values();
    return this.rows()
      .filter((row) => values.get(row.code) !== null)
      .sort((a, b) => (values.get(b.code) ?? 0) - (values.get(a.code) ?? 0));
  });

  protected readonly active = computed(() => {
    const code = this.hovered() ?? this.selected();
    const row = this.rows().find((item) => item.code === code) ?? null;
    return row ? { row, rank: this.ranking().findIndex((item) => item.code === row.code) + 1 } : null;
  });

  constructor() {
    this.http.get<MapData>(this.config.mapUrl).subscribe({
      next: (map) => this.map.set(map),
      error: () => this.error.set(true),
    });
    this.load();

    effect(() => {
      if (this.ine.version() > 0) untracked(() => this.load());
    });
  }

  protected text(key: string): string {
    return this.i18n.translate(`${this.level}.${key}`);
  }

  protected nameOf(code: string): string {
    return this.config.areas.find((area) => area.code === code)?.name ?? code;
  }

  protected setMetric(metric: ProvinceMetric): void {
    this.metric.set(metric);
  }

  protected select(code: string): void {
    this.selected.update((current) => (current === code ? null : code));
  }

  protected fill(code: string): string {
    const { min, max } = this.range();
    return scaleColor(this.values().get(code) ?? null, min, max);
  }

  protected barWidth(row: ProvinceRow): number {
    const value = this.valueOf(row, this.metric()) ?? 0;
    const { max } = this.range();
    return max > 0 ? (value / max) * 100 : 0;
  }

  protected display(row: ProvinceRow, metric: ProvinceMetric = this.metric()): string {
    const value = this.valueOf(row, metric);
    if (value === null) return '–';
    const locale = this.i18n.language();
    return metric === 'rate'
      ? `${value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
      : `${value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${this.i18n.translate('provinces.thousands')}`;
  }

  protected displayChange(change: number | null): string {
    if (change === null) return '–';
    const sign = change > 0 ? '+' : '';
    return `${sign}${change.toLocaleString(this.i18n.language(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this.i18n.translate('provinces.points')}`;
  }

  protected legendValue(value: number): string {
    return this.display(
      { code: '', name: '', rate: value, rateChange: null, unemployed: value },
    );
  }

  private valueOf(row: ProvinceRow, metric: ProvinceMetric): number | null {
    return metric === 'rate' ? row.rate : row.unemployed;
  }

  private load(): void {
    this.loading.set(true);
    forkJoin(
      this.config.areas.map((area) =>
        forkJoin({
          rate: this.ine.getSerie(area.rateCode, this.config.history),
          unemployed: this.ine.getSerie(area.unemployedCode, 1),
        }),
      ),
    ).subscribe({
      next: (results) => {
        this.rows.set(
          this.config.areas.map((area, index) => this.toRow(area.code, area.name, results[index])),
        );
        const latest = results
          .map((result) => result.rate.at(-1))
          .find((point): point is IneDataPoint => !!point);
        this.periodLabel.set(latest ? `${latest.year} ${latest.quarter}` : '');
        this.error.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  private toRow(
    code: string,
    name: string,
    result: { rate: IneDataPoint[]; unemployed: IneDataPoint[] },
  ): ProvinceRow {
    const latest = result.rate.at(-1);
    const yearAgo = result.rate.length >= 5 ? result.rate.at(-5) : undefined;
    return {
      code,
      name,
      rate: latest?.value ?? null,
      rateChange: latest && yearAgo ? latest.value - yearAgo.value : null,
      unemployed: result.unemployed.at(-1)?.value ?? null,
    };
  }
}
