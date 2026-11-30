import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface IneDataPoint {
  date: Date;
  quarter: string;
  year: number;
  value: number;
}

interface IneSerie {
  COD: string;
  Nombre: string;
  Data: Array<{
    Fecha: number;
    Anyo: number;
    FK_Periodo: number;
    Valor: number;
  }>;
}

@Injectable({ providedIn: 'root' })
export class IneService {
  private readonly http = inject(HttpClient);

  getNationalUnemploymentRate(): Observable<IneDataPoint[]> {
    return this.getSerie('EPA452434', 40);
  }

  getSerie(code: string, limit = 1): Observable<IneDataPoint[]> {
    const url =
      `https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/${code}?nult=${limit}`;

    return this.http.get<IneSerie>(url).pipe(
      map((serie) =>
        serie.Data
          .filter((point) => typeof point.Valor === 'number')
          .map((point) => ({
            date: new Date(point.Fecha),
            quarter: this.getQuarter(point.FK_Periodo),
            year: point.Anyo,
            value: point.Valor,
          }))
          .sort((a, b) => a.date.getTime() - b.date.getTime()),
      ),
    );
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
