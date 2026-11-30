import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, forkJoin, map, of, shareReplay, tap } from 'rxjs';
import { PROVINCES } from './provinces';
import { REGIONS } from './regions';

export interface IneDataPoint {
  date: Date;
  quarter: string;
  year: number;
  value: number;
}

interface IneRawPoint {
  Fecha: number;
  Anyo: number;
  FK_Periodo: number;
  Valor: number;
}

interface IneSerie {
  COD: string;
  Nombre: string;
  Data: IneRawPoint[];
}

interface IneSnapshot {
  updatedAt: string;
  series: Record<string, IneRawPoint[]>;
}

const SNAPSHOT_URL = 'data/ine/series.json';
const INE_URL = 'https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE';
const LIVE_HISTORY = 200;
// Province and region series only feed the latest values, so they need far less history.
const PROVINCE_HISTORY = 5;
const PROVINCE_CODES = new Set([...PROVINCES, ...REGIONS].flatMap((p) => [p.rateCode, p.unemployedCode]));

@Injectable({ providedIn: 'root' })
export class IneService {
  private readonly http = inject(HttpClient);
  private snapshot$ = this.loadSnapshot();

  /** Increments every time fresh data replaces the current dataset. */
  readonly version = signal(0);
  readonly refreshing = signal(false);
  readonly refreshFailed = signal(false);
  readonly updatedAt = signal<Date | null>(null);

  getNationalUnemploymentRate(): Observable<IneDataPoint[]> {
    return this.getSerie('EPA452434', 40);
  }

  getSerie(code: string, limit = 1): Observable<IneDataPoint[]> {
    return this.snapshot$.pipe(
      map((snapshot) => this.toPoints(snapshot.series[code] ?? []).slice(-limit)),
    );
  }

  /** Downloads every known series from the INE and replaces the snapshot in memory. */
  refresh(): void {
    if (this.refreshing()) return;
    this.refreshing.set(true);
    this.refreshFailed.set(false);

    this.snapshot$
      .pipe(
        map((snapshot) => Object.keys(snapshot.series)),
        catchError(() => of([] as string[])),
      )
      .subscribe((codes) => {
        if (!codes.length) {
          this.refreshing.set(false);
          this.refreshFailed.set(true);
          return;
        }

        forkJoin(
          codes.map((code) =>
            this.http
              .get<IneSerie>(`${INE_URL}/${code}?nult=${PROVINCE_CODES.has(code) ? PROVINCE_HISTORY : LIVE_HISTORY}`)
              .pipe(map((serie) => [code, serie.Data] as const)),
          ),
        )
          .pipe(finalize(() => this.refreshing.set(false)))
          .subscribe({
            next: (entries) => {
              const snapshot: IneSnapshot = {
                updatedAt: new Date().toISOString(),
                series: Object.fromEntries(entries),
              };
              this.snapshot$ = of(snapshot);
              this.updatedAt.set(new Date(snapshot.updatedAt));
              this.version.update((value) => value + 1);
            },
            error: () => this.refreshFailed.set(true),
          });
      });
  }

  private loadSnapshot(): Observable<IneSnapshot> {
    return this.http.get<IneSnapshot>(SNAPSHOT_URL).pipe(
      tap((snapshot) => this.updatedAt.set(new Date(snapshot.updatedAt))),
      shareReplay(1),
    );
  }

  private toPoints(data: IneRawPoint[]): IneDataPoint[] {
    return data
      .filter((point) => typeof point.Valor === 'number')
      .map((point) => ({
        date: new Date(point.Fecha),
        quarter: this.getQuarter(point.FK_Periodo),
        year: point.Anyo,
        value: point.Valor,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  private getQuarter(period: number): string {
    const quarters: Record<number, string> = {
      19: 'T1',
      20: 'T2',
      21: 'T3',
      22: 'T4',
    };
    return quarters[period] ?? '';
  }
}
