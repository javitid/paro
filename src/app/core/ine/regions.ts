import { Province } from './provinces';

/** Autonomous communities share the shape of provinces; `code` is the `cod_ccaa` used by the map. */
export type Region = Province;

export const REGIONS: Region[] = [
  { code: '01', name: 'Andalucía', rateCode: 'EPA452440', unemployedCode: 'EPA433885' },
  { code: '02', name: 'Aragón', rateCode: 'EPA452448', unemployedCode: 'EPA433896' },
  { code: '03', name: 'Asturias', rateCode: 'EPA452456', unemployedCode: 'EPA433907' },
  { code: '04', name: 'Illes Balears', rateCode: 'EPA452464', unemployedCode: 'EPA433918' },
  { code: '05', name: 'Canarias', rateCode: 'EPA452472', unemployedCode: 'EPA433929' },
  { code: '06', name: 'Cantabria', rateCode: 'EPA452480', unemployedCode: 'EPA433940' },
  { code: '07', name: 'Castilla y León', rateCode: 'EPA452488', unemployedCode: 'EPA433951' },
  { code: '08', name: 'Castilla-La Mancha', rateCode: 'EPA452496', unemployedCode: 'EPA433962' },
  { code: '09', name: 'Cataluña', rateCode: 'EPA452504', unemployedCode: 'EPA433973' },
  { code: '10', name: 'Comunitat Valenciana', rateCode: 'EPA452512', unemployedCode: 'EPA433984' },
  { code: '11', name: 'Extremadura', rateCode: 'EPA452520', unemployedCode: 'EPA433995' },
  { code: '12', name: 'Galicia', rateCode: 'EPA452528', unemployedCode: 'EPA434006' },
  { code: '13', name: 'Comunidad de Madrid', rateCode: 'EPA452536', unemployedCode: 'EPA434017' },
  { code: '14', name: 'Región de Murcia', rateCode: 'EPA452544', unemployedCode: 'EPA434028' },
  { code: '15', name: 'Navarra', rateCode: 'EPA452552', unemployedCode: 'EPA434039' },
  { code: '16', name: 'País Vasco', rateCode: 'EPA452560', unemployedCode: 'EPA434050' },
  { code: '17', name: 'La Rioja', rateCode: 'EPA452568', unemployedCode: 'EPA434061' },
  { code: '18', name: 'Ceuta', rateCode: 'EPA452576', unemployedCode: 'EPA434072' },
  { code: '19', name: 'Melilla', rateCode: 'EPA452584', unemployedCode: 'EPA434083' },
];
