import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Contracts } from './pages/contracts/contracts';
import { IneAnalysis } from './pages/ine-analysis/ine-analysis';
import { Provinces } from './pages/provinces/provinces';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, title: 'Dashboard' },
  {
    path: 'activity',
    component: IneAnalysis,
    title: 'Actividad',
    data: {
      titleKey: 'menu.activity',
      series: [
        { code: 'EPA438090', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA438210', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA438330', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  {
    path: 'reports',
    component: IneAnalysis,
    title: 'Reportes',
    data: {
      titleKey: 'menu.reports',
      series: [
        { code: 'EPA442577', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA442677', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA442777', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  {
    path: 'settings',
    component: IneAnalysis,
    title: 'Configuración',
    data: {
      titleKey: 'menu.settings',
      series: [
        { code: 'EPA453100', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA453220', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA453340', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  {
    path: 'gender-comparison',
    component: IneAnalysis,
    title: 'Comparativa por sexo',
    data: {
      titleKey: 'menu.gender',
      chartType: 'bar',
      series: [
        { code: 'EPA452434', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA452592', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA452730', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  {
    path: 'age-comparison',
    component: IneAnalysis,
    title: 'Comparativa por edad',
    data: {
      titleKey: 'menu.age',
      chartType: 'bar',
      series: [
        { code: 'EPA452434', labelKey: 'ine.total', color: '#6668dc' },
        { code: 'EPA452436', labelKey: 'ine.under25', color: '#ef6a68' },
        { code: 'EPA452437', labelKey: 'ine.over25', color: '#52a887' },
      ],
    },
  },
  {
    path: 'employment-count',
    component: IneAnalysis,
    title: 'Ocupados',
    data: {
      titleKey: 'menu.employmentCount',
      chartType: 'line',
      unit: 'thousands',
      series: [
        { code: 'EPA715213', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA714773', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA714993', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  {
    path: 'sectors',
    component: IneAnalysis,
    title: 'Ocupados por sector',
    data: {
      titleKey: 'menu.sectors',
      chartType: 'bar',
      unit: 'thousands',
      series: [
        { code: 'EPA715169', labelKey: 'ine.sectorAgriculture', color: '#52a887' },
        { code: 'EPA715173', labelKey: 'ine.sectorIndustry', color: '#6668dc' },
        { code: 'EPA715179', labelKey: 'ine.sectorConstruction', color: '#dc9461' },
        { code: 'EPA715201', labelKey: 'ine.sectorTrade', color: '#4d87d8' },
        { code: 'EPA715199', labelKey: 'ine.sectorHospitality', color: '#ef6a68' },
        { code: 'EPA715191', labelKey: 'ine.sectorPublic', color: '#74a5df' },
        { code: 'EPA715193', labelKey: 'ine.sectorEducation', color: '#9b74df' },
      ],
    },
  },
  {
    path: 'unemployed-count',
    component: IneAnalysis,
    title: 'Parados',
    data: {
      titleKey: 'menu.unemployedCount',
      chartType: 'line',
      unit: 'thousands',
      series: [
        { code: 'EPA387800', labelKey: 'ine.bothSexes', color: '#6668dc' },
        { code: 'EPA387882', labelKey: 'ine.men', color: '#4d87d8' },
        { code: 'EPA387962', labelKey: 'ine.women', color: '#dc9461' },
      ],
    },
  },
  { path: 'provinces', component: Provinces, title: 'Paro por provincia', data: { level: 'provinces' } },
  {
    path: 'municipalities',
    loadComponent: () => import('./pages/municipalities/municipalities').then((m) => m.Municipalities),
    title: 'Paro por localidad',
  },
  { path: 'regions', component: Provinces, title: 'Paro por comunidad', data: { level: 'regions' } },
  { path: 'contracts', component: Contracts, title: 'Contratos y jornada' },
  { path: 'actividad', redirectTo: 'activity', pathMatch: 'full' },
  { path: 'reportes', redirectTo: 'reports', pathMatch: 'full' },
  { path: 'configuracion', redirectTo: 'settings', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
