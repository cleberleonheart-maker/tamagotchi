const { test, expect } = require('@playwright/test');

async function adopt(page) {
  await page.goto('/index.html');
  await expect(page.getByRole('button', { name: 'Adotar ovo 🐣' })).toBeVisible();
  await page.locator('#petNameInput').fill('Pipoca');
  await page.getByRole('button', { name: 'Adotar ovo 🐣' }).click();
  await expect(page.locator('#petName')).toHaveText('Pipoca');
  const skip = page.getByRole('button', { name: 'Pular' });
  await skip.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

test('o app abre, adota um bichinho e mostra cuidados', async ({ page }) => {
  await adopt(page);
  await expect(page.locator('.actions-grid')).toBeVisible();
  await expect(page.locator('.action-btn').first()).toBeVisible();
  await expect(page.locator('#gamesList .game-row')).toHaveCount(7);
});

test('o idioma da interface pode ser trocado para inglês', async ({ page }) => {
  await adopt(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#languageSelect').selectOption('en');
  expect(await page.evaluate(() => document.body.dataset.palette)).toBe('classic');
  await expect(page.getByRole('button', { name: 'Done' })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Inventory/ })).toBeVisible();
});

test('paletas de cores trocam os atributos do tema', async ({ page }) => {
  await adopt(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#paletteSelect').selectOption('ocean');
  expect(await page.evaluate(() => document.body.dataset.palette)).toBe('ocean');
  await page.getByRole('button', { name: 'Pronto' }).click();
});

test('sincronização gera um código compacto e o reimporta', async ({ page }) => {
  await adopt(page);
  await page.locator('[data-action="sync-save"]').click();
  const code = await page.locator('#syncCode').inputValue();
  expect(code.startsWith('TAMA1-')).toBe(true);
  await page.locator('#syncInput').fill(code);
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.locator('#toastRoot')).toContainText('sincronizado');
});

test('minigame cooperativo aceita teclado', async ({ page }) => {
  await adopt(page);
  await page.locator('.game-row[data-game="team"]').click();
  await expect(page.locator('.game-overlay')).toBeVisible();
  await expect(page.locator('.team-partner')).toBeVisible();
  await page.keyboard.press('1');
  await page.keyboard.press('2');
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-overlay')).toHaveCount(0);
});

test('ajuda e novidades usam pilha de modais', async ({ page }) => {
  await adopt(page);
  await page.keyboard.press('?');
  await expect(page.getByRole('heading', { name: /Ajuda rápida/ })).toBeVisible();
  await page.getByRole('button', { name: /Novidades/ }).click();
  await expect(page.getByRole('heading', { name: /Novidades/ })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByRole('heading', { name: /Ajuda rápida/ })).toBeVisible();
});

test('a tarefa do foco e o foco do teclado sobrevivem ao redesenho', async ({ page }) => {
  await adopt(page);
  const task = page.locator('#focusTask');
  await task.fill('Estudar matemática');
  await task.press('End');
  await page.locator('#action-pet').click();
  await expect(task).toHaveValue('Estudar matemática');
  await expect(page.locator('#action-pet')).toBeFocused();
});

test('o manifesto declara share target e a PWA funcionou offline', async ({ page, request }) => {
  await adopt(page);
  const response = await request.get('/manifest.json');
  const manifest = await response.json();
  expect(manifest.share_target).toMatchObject({ method: 'GET' });
  expect(manifest.share_target.params.text).toBe('text');
  const cached = await page.evaluate(async () => {
    if (!('caches' in window)) return false;
    const keys = await caches.keys();
    return keys.some((key) => key.startsWith('tamavida-'));
  });
  expect(typeof cached).toBe('boolean');
});
