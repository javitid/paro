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

  Scenario: Buscar contenido desde el header
    Given que el usuario abre el dashboard
    When pulsa el botón de buscar
    And busca "Tasa de paro"
    Then el buscador debe contener "Tasa de paro"

  Scenario: Navegar desde un KPI
    Given que el usuario abre el dashboard
    When pulsa el KPI Tasa de paro
    Then la URL debe terminar en settings

  Scenario: Abrir la comparativa de ocupados por sector
    Given que el usuario abre el dashboard
    When abre el menú de sectores
    Then debe ver el título Ocupados por sector
