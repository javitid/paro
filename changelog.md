# Changelog

Registro cronológico de cambios realizados en el proyecto Paro.

## 2026-11-30

- Creado el proyecto Angular 22 con `pnpm`.
- Integrado Angular Material para el shell, sidebar, toolbar, tarjetas y menú de usuario.
- Sustituidos los gráficos CSS por Chart.js mediante `ng2-charts`.
- Añadida una gráfica lineal trimestral con datos públicos de la tasa de paro.
- Conectado el dashboard a la API pública Tempus del INE.
- Sustituidos los KPI ficticios por indicadores reales de actividad, empleo y paro.
- Añadido el selector español/inglés en el menú de usuario.
- Añadidos los archivos de traducción `public/assets/i18n/es.json` y `public/assets/i18n/en.json`.
- El español se utiliza por defecto y la preferencia se conserva en `localStorage`.
- Implementado el sidebar contraíble y expandible.
- Corregida la alineación de iconos y texto en el menú lateral.
- Añadidos tooltips en el sidebar colapsado.
- Añadido el redimensionamiento del contenido al cambiar el ancho del sidebar.
- Migradas las URLs públicas a inglés: `/dashboard`, `/activity`, `/reports` y `/settings`.
- Conservadas redirecciones compatibles desde `/actividad`, `/reportes` y `/configuracion`.
- Añadida documentación arquitectónica, de setup y testing.
- Añadidas pruebas unitarias Vitest y escenarios de aceptación Playwright-BDD.
- Corregido el redimensionamiento del área de contenido al contraer el sidebar.
- Migradas las rutas principales a nombres ingleses y mantenidas redirecciones compatibles.
- Añadidas pruebas unitarias Vitest para i18n, servicio INE, dashboard, placeholder y rutas.
- Eliminada la dependencia directa de Zone.js; la aplicación usa change detection zoneless.
- El título de cada página se muestra en el header y se elimina del cuerpo.
- Añadidas vistas reales de actividad, empleo y paro por sexo.
- Añadida comparativa nacional por sexo y comparativa de paro por edad.
- El dashboard incorpora una comparativa temporal de actividad, empleo y paro.
- Añadida comparativa gráfica actual de paro entre hombres y mujeres.
- Añadidas páginas INE para actividad, empleo, paro, comparativa por sexo y comparativa por edad.
- Activado hash routing para evitar errores 404 de rutas directas en GitHub Pages.
- Añadidas páginas de ocupados absolutos y ocupados por sector económico.
- Añadido un favicon basado en barras estadísticas.
- La leyenda de los gráficos de barras permite activar o ocultar cada categoría individualmente.
- Corregidos los tooltips de barras: muestran únicamente la categoría bajo el cursor y su valor real.
- Los gráficos lineales muestran todos los valores definidos de la misma columna en el tooltip.
- Las series de ocupados absolutas muestran el rango real disponible: solo los trimestres publicados por el INE.
- Eliminada la duplicación de títulos en las páginas de análisis INE.
- Eliminados controles sin comportamiento y añadida búsqueda funcional en el header.
- Los KPI del dashboard enlazan con sus páginas INE correspondientes.
- Eliminados subtítulos duplicados del cuerpo del dashboard.
- Añadidos tooltips comparativos por columna en las gráficas.
- Añadidos filtros trimestrales de 1, 3, 5 años y serie completa en las gráficas temporales.
- Activado hash routing para eliminar peticiones 404 en GitHub Pages.
- Añadidas gráficas de ocupados absolutos por sexo y por sectores económicos.
- Añadido despliegue automático con GitHub Actions y GitHub Pages.
- El botón de actualizar datos del header abre un diálogo de confirmación antes de consultar el INE.
- Eliminada la lupa de búsqueda del header, que no aportaba funcionalidad útil.
- Añadida la página de parados en valor absoluto por sexo.
- Añadida la página de paro por provincia con mapa SVG interactivo y ranking enlazado, con selector de tasa de paro o número de parados.
- Añadida la página de contratos y jornada (indefinidos/temporales, completa/parcial, tasas de temporalidad y parcialidad).
- El script de actualización de datos incluye las nuevas series y `scripts/build-spain-map.mjs` genera el mapa de provincias.
- Sidebar y cabecera estáticos: solo hace scroll vertical el contenido de cada página (y el menú lateral si tiene muchos elementos).
- Las etiquetas truncadas con ellipsis en el menú lateral muestran el texto completo en un tooltip al pasar el cursor (directiva `MenuTooltip`).
- Dashboard: KPI actualizados a 8 indicadores (nuevos: parados y tasa de temporalidad) con la variación anual de cada uno.
- Añadida la página de paro por comunidad autónoma (`/regions`) con mapa interactivo y ranking; `build-spain-map.mjs` genera también el mapa de comunidades.
- Los datos por localidad no se incluyen: la EPA del INE solo llega a nivel de provincia.
