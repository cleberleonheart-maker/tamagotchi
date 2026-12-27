const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

global.window = global;
require('../js/data.js');
const D = global.TamaData;

function localPath(reference) {
  return reference.split('?')[0].replace(/^\.\//, '');
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('✓ ' + name);
}

test('cache da PWA acompanha a versão do catálogo', () => {
  const worker = read('service-worker.js');
  const cacheName = worker.match(/const CACHE_NAME = '([^']+)'/)[1];
  assert.equal(cacheName, 'tamavida-' + D.VERSION);
  assert.match(worker, /const CACHE_VERSION = CACHE_NAME\.slice\(CACHE_PREFIX\.length\)\.replace\('v', ''\);/);
  const suffix = D.VERSION.replace('v', '');
  const htmlVersions = Array.from(read('index.html').matchAll(/\?v=(\d+)/g), (match) => match[1]);
  const workerVersions = Array.from(worker.matchAll(/\?v=(\d+)/g), (match) => match[1]);
  assert.ok(htmlVersions.length > 0);
  assert.ok(workerVersions.length > 0);
  assert.ok(htmlVersions.every((value) => value === suffix));
  assert.ok(workerVersions.every((value) => value === suffix));
});

test('todos os assets locais do HTML estão no app shell', () => {
  const html = read('index.html');
  const worker = read('service-worker.js');
  const shell = worker.match(/const APP_SHELL = \[([\s\S]*?)\];/)[1];
  const shellPaths = Array.from(shell.matchAll(/'([^']+)'/g), (match) => localPath(match[1]));
  const localRefs = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (match) => match[1])
    .filter((reference) => /^(?:\.\/)?(?:js\/|styles\.css|manifest\.json)/.test(reference))
    .map(localPath);
  assert.ok(localRefs.length > 0);
  localRefs.forEach((reference) => assert.ok(shellPaths.includes(reference), reference + ' ausente no APP_SHELL'));
});

test('contador inicial da coleção acompanha o catálogo', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="collectionCount" class="muted">0/' + D.SPECIES.length + '<'));
});

test('APIs de UI usadas pelo app estão exportadas', () => {
  const app = read('js/app.js');
  const ui = read('js/ui.js');
  const exportBlock = ui.slice(ui.indexOf('global.TamaUI = {'));
  const used = Array.from(new Set(Array.from(app.matchAll(/UI\.([A-Za-z0-9_]+)/g), (match) => match[1])));
  assert.ok(used.length > 0);
  used.forEach((name) => assert.ok(new RegExp('\\b' + name + ':').test(exportBlock), 'UI.' + name + ' não exportada'));
});

test('app não referencia alias U de UI', () => {
  const app = read('js/app.js');
  assert.doesNotMatch(app, /\bU\./);
});

test('v43 expõe companheiros, restauração e recursos de acessibilidade', () => {
  const html = read('index.html');
  const css = read('styles.css');
  const ui = read('js/ui.js');
  const shortcuts = D.SHORTCUT_OPTIONS.map((option) => option.key);
  assert.ok(html.includes('data-tab="companions"'));
  assert.ok(html.includes('data-action="restore-save"'));
  assert.ok(css.includes("body[data-contrast='max']"));
  assert.ok(css.includes('.companions-grid'));
  assert.ok(css.includes('.quiz-arena'));
  assert.ok(css.includes('.bubble-arena'));
  assert.ok(D.CONTRAST_LABELS.max);
  assert.equal(shortcuts.length, 4);
  assert.ok(ui.includes('function narrate('));
  assert.ok(ui.includes('function showRestore('));
  assert.ok(ui.includes('function showStory('));
});

test('v45 expõe idiomas, paletas, sincronização e minigame cooperativo', () => {
  const html = read('index.html');
  const css = read('styles.css');
  const ui = read('js/ui.js');
  const app = read('js/app.js');
  const worker = read('service-worker.js');
  const manifest = JSON.parse(read('manifest.json'));
  assert.ok(html.includes('data-action="sync-save"'));
  assert.ok(html.includes('js/i18n.js'));
  assert.ok(html.includes('js/sync.js'));
  assert.ok(ui.includes('function showSync('));
  assert.ok(ui.includes('languageSelect'));
  assert.ok(ui.includes('paletteSelect'));
  assert.ok(app.includes('processSharedCode('));
  assert.ok(app.includes('setupBackgroundNotifications('));
  assert.ok(css.includes("body[data-palette='ocean']"));
  assert.ok(css.includes('.team-arena'));
  assert.ok(D.GAMES.some((game) => game.id === 'team'));
  assert.equal(Object.keys(D.PALETTE_LABELS).length, 5);
  assert.equal(Object.keys(D.LANGUAGE_LABELS).length, 2);
  assert.ok(manifest.share_target && manifest.share_target.params.text === 'text');
  assert.match(worker, /addEventListener\('push'/);
  assert.match(worker, /addEventListener\('periodicsync'/);
  assert.match(worker, /addEventListener\('sync'/);
});

test('v44 expõe backup em arquivo, desafio diário e narração configurável', () => {
  const html = read('index.html');
  const css = read('styles.css');
  const ui = read('js/ui.js');
  const app = read('js/app.js');
  const engine = read('js/engine.js');
  assert.match(D.VERSION, /^v\d+$/);
  assert.ok(html.includes('data-action="export-file"'));
  assert.ok(ui.includes('narrationVoiceSelect'));
  assert.ok(ui.includes('narrationRateSelect'));
  assert.ok(ui.includes('game-challenge'));
  assert.ok(ui.includes('restore-warning'));
  assert.ok(css.includes('.game-challenge'));
  assert.ok(css.includes('.restore-warning'));
  assert.ok(app.includes('function exportSaveFile('));
  assert.ok(engine.includes('elixir: 3'));
  assert.ok(engine.includes('medicine: 3'));
});

console.log(passed + ' testes de PWA passaram.');
