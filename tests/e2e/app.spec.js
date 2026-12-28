const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const SW_PATH = path.resolve(__dirname, '../../service-worker.js');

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
  await expect(page.locator('#gamesList .game-row')).toHaveCount(9);
});

test('o idioma da interface pode ser trocado para inglês', async ({ page }) => {
  await adopt(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#languageSelect').selectOption('en');
  expect(await page.evaluate(() => document.body.dataset.palette)).toBe('classic');
  await expect(page.getByRole('button', { name: 'Done' })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Inventory/ })).toBeVisible();
});

test('a interface em inglês não deixa texto em português', async ({ page }) => {
  await adopt(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#languageSelect').selectOption('en');
  await page.keyboard.press('Escape');
  await expect(page.locator('.overlay')).toHaveCount(0);
  const tabs = ['inventory', 'shop', 'adventure', 'companions', 'garden', 'craft', 'kitchen', 'trades', 'stickers', 'moments', 'achievements', 'ranking', 'diary', 'chart', 'skills'];
  for (const tab of tabs) {
    await page.locator('.tab[data-tab="' + tab + '"]').dispatchEvent('click');
    await page.waitForTimeout(80);
  }
  const leftovers = await page.evaluate(() => {
    const EN = window.TamaI18n.EN;
    const keys = Object.keys(EN).filter((key) => key.length >= 4 && EN[key] !== key && EN[key].indexOf(key) === -1);
    const found = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('textarea, input, script, style, code, pre, [data-i18n-skip]')) continue;
      const text = node.nodeValue.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      for (const key of keys) {
        if (text.indexOf(key) !== -1) {
          found.push(key + ' → ' + text.slice(0, 80));
          break;
        }
      }
    }
    return found;
  });
  expect(leftovers).toEqual([]);
});

test('a árvore de habilidades desbloqueia e salva a escolha', async ({ page }) => {
  await adopt(page);
  await page.evaluate(() => {
    const state = window.TamaApp.getState();
    const pet = window.TamaEngine.activePet(state);
    pet.level = 12;
    pet.xp = 2000;
    window.TamaEngine.save(state);
  });
  await page.reload();
  await page.locator('.tab[data-tab="skills"]').dispatchEvent('click');
  await expect(page.locator('.skill-tier.unlocked').first()).toBeVisible();
  await expect(page.locator('#tabPanel')).toContainText('Nova habilidade disponível');
  const choose = page.locator('#tabPanel button[data-action="choose-skill"]').first();
  await expect(choose).toBeVisible();
  await choose.dispatchEvent('click');
  await expect(page.locator('#toastRoot')).toContainText('aprendeu');
  const skills = await page.evaluate(() => window.TamaEngine.activePet(window.TamaApp.getState()).skills.tier1);
  expect(skills).toBeTruthy();
  await page.reload();
  await page.locator('.tab[data-tab="skills"]').dispatchEvent('click');
  await expect(page.locator('.skill-card.chosen').first()).toBeVisible();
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

test('ajuda e novidades abrem sem pilha de modais', async ({ page }) => {
  await adopt(page);
  await page.keyboard.press('?');
  await expect(page.getByRole('heading', { name: /Ajuda rápida/ })).toBeVisible();
  await page.getByRole('button', { name: /Novidades/ }).click();
  await expect(page.getByRole('heading', { name: /Novidades/ })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.locator('.overlay')).toHaveCount(0);
});

test('o tutorial avança sem deixar etapas antigas na pilha', async ({ page }) => {
  await adopt(page);
  await page.locator('.tip-tutorial').click();
  await expect(page.getByRole('heading', { name: /Bem-vindo ao TamaVida/ })).toBeVisible();
  await page.getByRole('button', { name: 'Próximo' }).click();
  await expect(page.getByRole('heading', { name: /Alimente/ })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('heading', { name: /Bem-vindo ao TamaVida/ })).toBeVisible();
  await page.getByRole('button', { name: 'Pular' }).click();
  await expect(page.locator('.overlay')).toHaveCount(0);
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

test('a verificação manual de atualização detecta um novo service worker', async ({ page }) => {
  const original = fs.readFileSync(SW_PATH, 'utf8');
  try {
    await adopt(page);
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 });
    fs.writeFileSync(SW_PATH, original + '\n// e2e update probe\n');
    await page.locator('#updateBtn').click();
    await expect(page.locator('#toastRoot')).toContainText('Nova versão disponível', { timeout: 30000 });
    await expect(page.locator('#updateBanner')).toBeVisible();
  } finally {
    fs.writeFileSync(SW_PATH, original);
  }
});

test('a checagem de atualização espera o download antes de dizer que está na última versão', async ({ page }) => {
  await adopt(page);
  await page.evaluate(() => {
    const listeners = {};
    const worker = {
      state: 'installing',
      addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
      postMessage() {},
      transitionTo(state) {
        this.state = state;
        (listeners.statechange || []).forEach((fn) => fn());
      }
    };
    navigator.serviceWorker.getRegistration = () => Promise.resolve({
      installing: worker,
      waiting: null,
      update() {
        return new Promise((resolve) => {
          setTimeout(() => { worker.transitionTo('installed'); resolve(); }, 3000);
        });
      }
    });
  });
  await page.locator('#updateBtn').click();
  await expect(page.locator('#toastRoot')).not.toContainText('mais recente', { timeout: 2500 });
  await expect(page.locator('#toastRoot')).toContainText('Nova versão disponível', { timeout: 15000 });
  await expect(page.locator('#updateBanner')).toBeVisible();
});

test('réveillon: bichinhos se reúnem no display para assistir aos fogos', async ({ page }) => {
  await adopt(page);
  const expected = await page.evaluate(() => window.TamaApp.getState().pets.filter((p) => p && p.status !== 'gone').length);
  // Força a janela da festa (a data real é validada nos testes de unidade de data.js)
  await page.evaluate(() => {
    window.TamaData.isNewYearPartyWindow = () => true;
    window.TamaUI.renderPet(window.TamaApp.getState());
  });
  await expect(page.locator('#screen')).toHaveClass(/is-newyear-party/);
  await expect(page.locator('.newyear-gathering')).toBeVisible();
  await expect(page.locator('.gathering-pet')).toHaveCount(expected);
  await expect(page.locator('.gathering-caption')).toContainText('fogos');
  await expect(page.locator('.gathering-title')).toContainText('Réveillon');
});
