Feature: Dashboard principal

  Scenario: Navegar a las páginas disponibles desde el menú
    Given que el usuario abre el dashboard
    Then debe ver el título Dashboard
    And debe ver el enlace Actividad
    When pulsa el enlace Actividad
    Then debe ver el título Actividad

  Scenario: Contraer y expandir el menú lateral
    Given que el usuario abre el dashboard
    When pulsa el botón para contraer el menú lateral
    Then el botón debe indicar que el menú puede expandirse

  Scenario: Mostrar el nombre del menú colapsado al pasar el cursor
    Given que el usuario abre el dashboard
    When pulsa el botón para contraer el menú lateral
    And pasa el cursor sobre Dashboard
    Then debe mostrarse el tooltip Dashboard

  Scenario: Navegar desde un KPI
    Given que el usuario abre el dashboard
    When pulsa el KPI Tasa de paro
    Then la URL debe terminar en settings

  Scenario: Abrir la comparativa de ocupados por sector
    Given que el usuario abre el dashboard
    When abre el menú de sectores
    Then debe ver el título Ocupados por sector

  Scenario: Consultar el paro por provincia
    Given que el usuario abre el dashboard
    When abre el menú de paro por provincia
    And selecciona la provincia Granada en el mapa
    Then debe ver el detalle de Granada
    And debe ver el ranking de provincias

  Scenario: Consultar el paro por comunidad autónoma
    Given que el usuario abre el dashboard
    When abre el menú de paro por comunidad
    And selecciona la comunidad Andalucía en el mapa
    Then debe ver el detalle de Andalucía
    And debe ver el ranking de comunidades autónomas

  Scenario: Consultar el paro por localidad
    Given que el usuario abre el dashboard
    When abre el menú de paro por localidad
    And selecciona la provincia Granada en el desplegable
    Then debe ver el listado de localidades de Granada
