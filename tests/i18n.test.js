const assert = require('node:assert/strict');

global.window = global;
require('../js/data.js');
require('../js/i18n.js');

const D = global.TamaData;
const I18n = global.TamaI18n;

const FIELDS = ['name', 'desc', 'description', 'label', 'hint', 'title', 'sub', 'perkText', 'text', 'trait', 'msg'];
const NESTED = ['items', 'lines', 'requests', 'stories', 'gifts'];
const GROUPS = [
  ['SPECIES', D.SPECIES], ['STAGES', D.STAGES], ['PERSONALITIES', D.PERSONALITIES], ['PATHS', D.PATHS],
  ['VISITORS', D.VISITORS], ['COMPANIONS', D.COMPANIONS], ['ITEMS', D.ITEMS], ['QUESTS', D.QUESTS],
  ['WEATHER_QUESTS', D.WEATHER_QUESTS], ['CROPS', D.CROPS], ['ROUTINE_OPTIONS', D.ROUTINE_OPTIONS],
  ['WEEKLY_QUESTS', D.WEEKLY_QUESTS], ['EVENTS', D.EVENTS], ['ACHIEVEMENTS', D.ACHIEVEMENTS],
  ['MOODS', D.MOODS], ['GAMES', D.GAMES], ['TUTORIAL', D.TUTORIAL], ['RECIPES', D.RECIPES],
  ['BUFFS', D.BUFFS], ['DISHES', D.DISHES], ['TRADES', D.TRADES], ['FISH', D.FISH],
  ['WALKS', D.WALKS], ['ENEMIES', D.ENEMIES]
];

function collect(value, out, depth) {
  if (depth > 4) return;
  if (typeof value === 'string') {
    const text = value.trim();
    if (text.length >= 2 && !/^[\d\s.,:%/()+-]+$/.test(text)) out.add(text);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collect(item, out, depth + 1));
    return;
  }
  if (!value || typeof value !== 'object') return;
  Object.keys(value).forEach((key) => {
    if (FIELDS.includes(key) || NESTED.includes(key)) collect(value[key], out, depth + 1);
  });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('✓ ' + name);
}

test('todo texto do catálogo tem tradução em inglês', () => {
  const strings = new Set();
  GROUPS.forEach(([, group]) => collect(group, strings, 0));
  const missing = [...strings].filter((text) => !(text in I18n.EN));
  assert.deepEqual(missing, [], 'strings sem tradução: ' + missing.join(' | '));
  assert.ok(strings.size > 300, 'esperava o catálogo com muitas strings, veio ' + strings.size);
});

test('as novidades de cada versão têm tradução', () => {
  const missing = [];
  D.CHANGES.forEach((entry) => {
    if (!(entry.title in I18n.EN)) missing.push(entry.title);
    (entry.items || []).forEach((item) => {
      if (!(item in I18n.EN)) missing.push(item);
    });
  });
  assert.deepEqual(missing, [], 'novidades sem tradução: ' + missing.join(' | '));
});

test('nomes de figurinha traduzidos para cada espécie e fase', () => {
  const missing = [];
  D.SPECIES.forEach((species) => {
    D.STAGES.forEach((stage) => {
      const key = species.name + ' ' + stage.name;
      if (!(key in I18n.EN)) missing.push(key);
    });
  });
  assert.deepEqual(missing, [], 'figurinhas sem tradução: ' + missing.join(' | '));
});

test('traduções não vazias e com cambios reais', () => {
  Object.keys(I18n.EN).forEach((key) => {
    const value = I18n.EN[key];
    assert.ok(typeof value === 'string' && value.trim(), 'tradução vazia para: ' + key);
  });
  const strings = new Set();
  GROUPS.forEach(([, group]) => collect(group, strings, 0));
  const same = [...strings].filter((text) => I18n.EN[text] === text);
  assert.ok(same.length <= Math.max(2, strings.size * 0.05), 'traduções idênticas demais: ' + same.join(' | '));
});

test('tradução por fragmento cobre textos compostos', () => {
  I18n.setLanguage('en');
  const composed = [
    ['Humor: Feliz • Pipoca', 'Mood: Happy • Pipoca'],
    ['3 na bolsa', '3 in bag'],
    ['+14 fome', '+14 hunger'],
    ['Evoluir para Bebê • cuidados', 'Evolves to Baby • care'],
    ['🔭 Próximos dias', '🔭 Next days']
  ];
  composed.forEach(([source, expected]) => {
    assert.equal(I18n.t(source), expected, 'fragmento não traduzido: ' + source);
  });
  I18n.setLanguage('pt');
});

console.log(passed + ' testes de i18n passaram.');
