import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, Then, When } = createBdd();

Given('que el usuario abre el dashboard', async ({ page }) => {
  await page.goto('/dashboard');
});

Then('debe ver el título Dashboard', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

Then('debe ver el enlace Actividad', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Tasa de actividad', exact: true })).toBeVisible();
});

When('pulsa el enlace Actividad', async ({ page }) => {
  await page.getByRole('link', { name: 'Tasa de actividad', exact: true }).click();
});

Then('debe ver el título Actividad', async ({ page }) => {
  await expect(page).toHaveURL(/\/activity$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Tasa de actividad' })).toBeVisible();
});

When('pulsa el botón para contraer el menú lateral', async ({ page }) => {
  await page.getByRole('button', { name: 'Contraer menú lateral' }).click();
});

Then('el botón debe indicar que el menú puede expandirse', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Expandir menú lateral' })).toBeVisible();
});

When('pasa el cursor sobre Dashboard', async ({ page }) => {
  await page.getByRole('link', { name: 'Dashboard' }).hover();
});

Then('debe mostrarse el tooltip Dashboard', async ({ page }) => {
  await expect(page.locator('.mat-mdc-tooltip')).toHaveText('Dashboard');
});

When('pulsa el KPI Tasa de paro', async ({ page }) => {
  await page.getByRole('link', { name: /Tasa de paro/ }).first().click();
});

Then('la URL debe terminar en settings', async ({ page }) => {
  await expect(page).toHaveURL(/\/settings$/);
});

When('abre el menú de sectores', async ({ page }) => {
  await page.getByRole('link', { name: 'Ocupados por sector', exact: true }).click();
});

Then('debe ver el título Ocupados por sector', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Ocupados por sector' })).toBeVisible();
});

When('abre el menú de paro por provincia', async ({ page }) => {
  await page.getByRole('link', { name: 'Paro por provincia', exact: true }).click();
});

When('selecciona la provincia Granada en el mapa', async ({ page }) => {
  await page.locator('path.province[aria-label="Granada"]').click();
});

Then('debe ver el detalle de Granada', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 3, name: 'Granada' })).toBeVisible();
});

Then('debe ver el ranking de provincias', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Ranking de provincias' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Granada' })).toBeVisible();
});

When('abre el menú de paro por comunidad', async ({ page }) => {
  await page.getByRole('link', { name: 'Paro por comunidad', exact: true }).click();
});

When('selecciona la comunidad Andalucía en el mapa', async ({ page }) => {
  await page.locator('path.province[aria-label="Andalucía"]').click();
});

Then('debe ver el detalle de Andalucía', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 3, name: 'Andalucía' })).toBeVisible();
});

Then('debe ver el ranking de comunidades autónomas', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Ranking de comunidades autónomas' })).toBeVisible();
});

When('abre el menú de paro por localidad', async ({ page }) => {
  await page.getByRole('link', { name: 'Paro por localidad', exact: true }).click();
});

When('selecciona la provincia Granada en el desplegable', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Provincia' }).click();
  await page.getByRole('option', { name: 'Granada' }).click();
});

Then('debe ver el listado de localidades de Granada', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Todas las localidades' })).toBeVisible();
});
