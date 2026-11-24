import { test, expect } from '@playwright/test';

const BASE_URL = process.env.DNA_PREVIEW_URL || 'http://127.0.0.1:4000';

test.describe('DNA Canvas Workbench v4 — 5 Modes & 3 Disclosure Levels', () => {
  test('designer completes Briefing -> References -> H02 Direction -> 3 Variants -> Capsule Lock with 0 console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));

    await page.goto(`${BASE_URL}/framer-workspace`, { waitUntil: 'domcontentloaded' });

    // 1. Nível 1 Guiado ativo por padrão; troca para Nível 3 Pro e volta para Nível 1
    await expect(page.locator('[data-dna-v4-topbar]')).toBeVisible();
    await page.locator('[data-action="set-level"][data-level="3"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-dna-disclosure', 'pro-engineer');
    await page.locator('[data-action="set-level"][data-level="1"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-dna-disclosure', 'guided');

    // 2. Modo 1: Briefing
    await page.locator('[data-bind="brandName"]').fill('Jean Pacheco Engenharia');
    await page.locator('[data-bind="clientScope"]').fill('jean-pacheco-e2e');
    await page.locator('[data-action="go-mode"][data-target="references"]').first().click();

    // 3. Modo 2: Board Taxonômico visível
    await expect(page.locator('[data-mode-view="references"]')).toBeVisible();
    await page.locator('[data-action="go-mode"][data-target="map-direction"]').first().click();

    // 4. Modo 3: Conflict Gate & H02 3 Direções
    await expect(page.locator('[data-mode-view="map-direction"]')).toBeVisible();
    await page.locator('[data-action="propose-h02"]').click();
    await expect(page.locator('.dna-dir-card')).toHaveCount(3);
    await page.locator('.dna-dir-card').nth(1).click();
    await page.locator('[data-action="go-mode"][data-target="section-studio"]').first().click();

    // 5. Modo 4: 3 Variantes Composicionais Ortogonais & Capsule Lock
    await expect(page.locator('[data-mode-view="section-studio"]')).toBeVisible();
    await page.locator('[data-action="generate-variants"]').click();
    await expect(page.locator('.dna-variant-card')).toHaveCount(3);
    await page.locator('.dna-variant-card').nth(1).click();
    await page.locator('[data-action="lock-section"]').click();
    await expect(page.locator('[data-mode-view="section-studio"]')).toContainText('Travada');

    // 6. Modo 5: Preview & QA exibe hash travado
    await page.locator('[data-action="go-mode"][data-target="preview-qa"]').click();
    await expect(page.locator('[data-mode-view="preview-qa"]')).toContainText('hero--variant-b-editorial');

    expect(consoleErrors).toEqual([]);
  });
});
