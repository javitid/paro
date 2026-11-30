export interface Province {
  /** INE province code, matching the code used by the map. */
  code: string;
  name: string;
  /** Unemployment rate, both sexes. */
  rateCode: string;
  /** Unemployed people (thousands), both sexes. */
  unemployedCode: string;
}

export const PROVINCES: Province[] = [
  { code: '01', name: 'Araba/Álava', rateCode: 'EPA458948', unemployedCode: 'EPA457132' },
  { code: '02', name: 'Albacete', rateCode: 'EPA458939', unemployedCode: 'EPA457099' },
  { code: '03', name: 'Alacant/Alicante', rateCode: 'EPA458942', unemployedCode: 'EPA457110' },
  { code: '04', name: 'Almería', rateCode: 'EPA458945', unemployedCode: 'EPA457121' },
  { code: '05', name: 'Ávila', rateCode: 'EPA458954', unemployedCode: 'EPA457154' },
  { code: '06', name: 'Badajoz', rateCode: 'EPA458957', unemployedCode: 'EPA457165' },
  { code: '07', name: 'Illes Balears', rateCode: 'EPA458960', unemployedCode: 'EPA457176' },
  { code: '08', name: 'Barcelona', rateCode: 'EPA458963', unemployedCode: 'EPA457187' },
  { code: '09', name: 'Burgos', rateCode: 'EPA458969', unemployedCode: 'EPA457209' },
  { code: '10', name: 'Cáceres', rateCode: 'EPA459092', unemployedCode: 'EPA457220' },
  { code: '11', name: 'Cádiz', rateCode: 'EPA459095', unemployedCode: 'EPA457231' },
  { code: '12', name: 'Castelló/Castellón', rateCode: 'EPA459101', unemployedCode: 'EPA457253' },
  { code: '13', name: 'Ciudad Real', rateCode: 'EPA459104', unemployedCode: 'EPA457264' },
  { code: '14', name: 'Córdoba', rateCode: 'EPA459107', unemployedCode: 'EPA457275' },
  { code: '15', name: 'A Coruña', rateCode: 'EPA459110', unemployedCode: 'EPA457286' },
  { code: '16', name: 'Cuenca', rateCode: 'EPA459113', unemployedCode: 'EPA457297' },
  { code: '17', name: 'Girona', rateCode: 'EPA459119', unemployedCode: 'EPA457319' },
  { code: '18', name: 'Granada', rateCode: 'EPA459122', unemployedCode: 'EPA457330' },
  { code: '19', name: 'Guadalajara', rateCode: 'EPA459125', unemployedCode: 'EPA457341' },
  { code: '20', name: 'Gipuzkoa/Guipúzcoa', rateCode: 'EPA459116', unemployedCode: 'EPA457308' },
  { code: '21', name: 'Huelva', rateCode: 'EPA459128', unemployedCode: 'EPA457352' },
  { code: '22', name: 'Huesca', rateCode: 'EPA459131', unemployedCode: 'EPA457363' },
  { code: '23', name: 'Jaén', rateCode: 'EPA459134', unemployedCode: 'EPA457374' },
  { code: '24', name: 'León', rateCode: 'EPA459137', unemployedCode: 'EPA457385' },
  { code: '25', name: 'Lleida', rateCode: 'EPA459140', unemployedCode: 'EPA457396' },
  { code: '26', name: 'La Rioja', rateCode: 'EPA459170', unemployedCode: 'EPA457836' },
  { code: '27', name: 'Lugo', rateCode: 'EPA459143', unemployedCode: 'EPA457407' },
  { code: '28', name: 'Madrid', rateCode: 'EPA459146', unemployedCode: 'EPA457418' },
  { code: '29', name: 'Málaga', rateCode: 'EPA459149', unemployedCode: 'EPA457429' },
  { code: '30', name: 'Murcia', rateCode: 'EPA459152', unemployedCode: 'EPA457770' },
  { code: '31', name: 'Navarra', rateCode: 'EPA459155', unemployedCode: 'EPA457781' },
  { code: '32', name: 'Ourense', rateCode: 'EPA459158', unemployedCode: 'EPA457792' },
  { code: '33', name: 'Asturias', rateCode: 'EPA458951', unemployedCode: 'EPA457143' },
  { code: '34', name: 'Palencia', rateCode: 'EPA459161', unemployedCode: 'EPA457803' },
  { code: '35', name: 'Las Palmas', rateCode: 'EPA459164', unemployedCode: 'EPA457814' },
  { code: '36', name: 'Pontevedra', rateCode: 'EPA459167', unemployedCode: 'EPA457825' },
  { code: '37', name: 'Salamanca', rateCode: 'EPA459173', unemployedCode: 'EPA457847' },
  { code: '38', name: 'Santa Cruz de Tenerife', rateCode: 'EPA459176', unemployedCode: 'EPA457858' },
  { code: '39', name: 'Cantabria', rateCode: 'EPA459098', unemployedCode: 'EPA457242' },
  { code: '40', name: 'Segovia', rateCode: 'EPA459179', unemployedCode: 'EPA457869' },
  { code: '41', name: 'Sevilla', rateCode: 'EPA459182', unemployedCode: 'EPA457880' },
  { code: '42', name: 'Soria', rateCode: 'EPA459185', unemployedCode: 'EPA457891' },
  { code: '43', name: 'Tarragona', rateCode: 'EPA459188', unemployedCode: 'EPA457902' },
  { code: '44', name: 'Teruel', rateCode: 'EPA459191', unemployedCode: 'EPA457913' },
  { code: '45', name: 'Toledo', rateCode: 'EPA459194', unemployedCode: 'EPA457924' },
  { code: '46', name: 'València/Valencia', rateCode: 'EPA459197', unemployedCode: 'EPA457935' },
  { code: '47', name: 'Valladolid', rateCode: 'EPA459200', unemployedCode: 'EPA457946' },
  { code: '48', name: 'Bizkaia/Vizcaya', rateCode: 'EPA458966', unemployedCode: 'EPA457198' },
  { code: '49', name: 'Zamora', rateCode: 'EPA459203', unemployedCode: 'EPA457957' },
  { code: '50', name: 'Zaragoza', rateCode: 'EPA459206', unemployedCode: 'EPA457968' },
  { code: '51', name: 'Ceuta', rateCode: 'EPA459209', unemployedCode: 'EPA457979' },
  { code: '52', name: 'Melilla', rateCode: 'EPA459212', unemployedCode: 'EPA457990' },
];
