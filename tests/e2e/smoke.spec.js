import { test, expect } from '@playwright/test';

test.describe('LEYTI Storefront & Admin Smoke', () => {
  test('accueil : chargement sans erreur, héro vidéo, contrôles & aucun lien admin public', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/index.html');
    await expect(page).toHaveTitle(/LEYTI/);
    await expect(page.locator('#sec-hero')).toBeVisible();
    await expect(page.locator('#btnPlayPause')).toBeVisible();
    await expect(page.locator('#btnSound')).toBeVisible();

    const adminLinks = await page.locator('a[href*="admin"]').count();
    expect(adminLinks).toBe(0);
    expect(errors).toEqual([]);
  });

  test('parcours boutique -> fiche produit -> panier -> commande -> recherche', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/index.html#boutique');
    await expect(page.locator('#shGrid .sh-card').first()).toBeVisible();

    await page.fill('#shSearch', 'Blazer');
    await expect(page.locator('#shGrid .sh-card').first()).toBeVisible();

    await page.goto('/index.html#produit-41');
    await expect(page.locator('.pd-info h1')).toBeVisible();
    await page.locator('.sz-btn').first().click();
    await page.click('#pdAdd');

    await expect(page.locator('#cartDrawer')).toBeVisible();
    await expect(page.locator('#cartBody .c-row')).toHaveCount(1);

    await page.locator('[data-cq="0"][data-d="1"]').click();
    await expect(page.locator('#cartBody .qty span')).toHaveText('2');

    await page.goto('/index.html#commande');
    await expect(page.locator('#coForm')).toBeVisible();

    await page.goto('/index.html#produit-999999');
    await expect(page.locator('#pageView h1')).toContainText('Produit introuvable');
    expect(errors).toEqual([]);
  });

  test('admin : connexion isolée avec une seule barre et sans footer public', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/admin/index.html');
    await expect(page.locator('#login')).toBeVisible();
    await expect(page.locator('#pcNav')).toHaveCount(0);
    await expect(page.locator('#sec-footer')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
