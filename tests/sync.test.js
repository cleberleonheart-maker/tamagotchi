const assert = require('node:assert/strict');

global.window = global;
global.localStorage = {
  store: {},
  getItem(key) { return this.store[key] || null; },
  setItem(key, value) { this.store[key] = value; },
  removeItem(key) { delete this.store[key]; }
};

require('../js/data.js');
require('../js/engine.js');
require('../js/sync.js');

const E = global.TamaEngine;
const Sync = global.TamaSync;

function bytesOf(text) { return Array.from(new TextEncoder().encode(text)); }

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('✓ ' + name);
}

test('compress/decompress preserva bytes (vazio, texto e binário)', () => {
  assert.deepEqual(Sync.decompress(Sync.compress([])), []);

  const text = bytesOf(JSON.stringify({ a: 1, b: 'olá mundo', lista: [1, 2, 3, 4, 5] }));
  assert.deepEqual(Sync.decompress(Sync.compress(text)), text);

  const binary = [];
  for (let i = 0; i < 512; i += 1) binary.push((i * 37 + 11) % 256);
  assert.deepEqual(Sync.decompress(Sync.compress(binary)), binary);
});

test('compress reduz tamanho de dados repetitivos (LZW real)', () => {
  const repetitive = bytesOf('ab'.repeat(2000));
  const compressed = Sync.compress(repetitive);
  assert.ok(compressed.length < repetitive.length, 'esperava compressão menor, veio ' + compressed.length + ' >= ' + repetitive.length);
  assert.deepEqual(Sync.decompress(compressed), repetitive);
});

test('encode devolve código TAMA1- e decode preserva o progresso', () => {
  const state = E.defaultState();
  E.createPet(state, 'draco', 'Pipoca');
  state.coins = 4321;
  state.inventory.elixir = 7;
  const code = Sync.encode(state);
  assert.equal(code.slice(0, Sync.PREFIX.length), Sync.PREFIX);
  assert.match(code, /^TAMA1-[A-Za-z0-9_-]+$/);
  const decoded = Sync.decode(code);
  assert.ok(decoded);
  assert.equal(decoded.coins, 4321);
  assert.equal(decoded.inventory.elixir, 7);
  assert.equal(decoded.pets[0].name, 'Pipoca');
});

test('encode devolve vazio sem bichinho e decode rejeita código corrompido', () => {
  assert.equal(Sync.encode(null), '');
  assert.equal(Sync.encode({}), '');
  assert.equal(Sync.encode({ pets: [] }), '');
  assert.equal(Sync.decode(''), null);
  assert.equal(Sync.decode('TAMA1-'), null);
  assert.equal(Sync.decode('TAMA1-!!!inválido$$$'), null);
  assert.equal(Sync.decode('TAMA1-' + 'a'.repeat(4000)), null);
});

test('presente: encodeGift/decodeGift preserva item, nome e quantidade', () => {
  const code = Sync.encodeGift('elixir', 'Elixir da vida', 5);
  assert.equal(code.slice(0, Sync.GIFT_PREFIX.length), Sync.GIFT_PREFIX);
  const gift = Sync.decodeGift(code);
  assert.ok(gift);
  assert.equal(gift.itemId, 'elixir');
  assert.equal(gift.itemName, 'Elixir da vida');
  assert.equal(gift.itemQty, 5);
});

test('presente: decodeGift aceita código sem prefixo e quantidades padrão', () => {
  const bare = Sync.encodeGift('carrot', 'Cenoura', 3).slice(Sync.GIFT_PREFIX.length);
  const gift = Sync.decodeGift(bare);
  assert.equal(gift.itemId, 'carrot');
  assert.equal(gift.itemQty, 3);
  const semQty = Sync.decodeGift(Sync.encodeGift('carrot', 'Cenoura'));
  assert.equal(semQty.itemQty, 1);
});

test('presente: decodeGift limita quantidade (clampNum) sem estourar o intervalo', () => {
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', 150)).itemQty, 99);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', 200)).itemQty, 99);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', -5)).itemQty, 1);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', 'abc')).itemQty, 1);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', null)).itemQty, 1);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', 99)).itemQty, 99);
  assert.equal(Sync.decodeGift(Sync.encodeGift('x', 'Y', 1)).itemQty, 1);
});

test('presente: encodeGift sem item devolve vazio e decodeGift rejeita lixo', () => {
  assert.equal(Sync.encodeGift('', 'Y', 1), '');
  assert.equal(Sync.encodeGift(null), '');
  assert.equal(Sync.decodeGift(''), null);
  assert.equal(Sync.decodeGift('GIFT1-'), null);
  assert.equal(Sync.decodeGift('GIFT1-!!!ruim$$$'), null);
  assert.equal(Sync.decodeGift('não é código'), null);
});

console.log(passed + ' testes de sync passaram.');