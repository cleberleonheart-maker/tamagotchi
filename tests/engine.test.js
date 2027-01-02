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
require('../js/i18n.js');
require('../js/sync.js');
require('../js/ui.js');

const D = global.TamaData;
const E = global.TamaEngine;
const U = global.TamaUI;
const I18n = global.TamaI18n;
const Sync = global.TamaSync;

function fresh() {
  global.localStorage.store = {};
  const state = E.defaultState();
  E.createPet(state, 'draco', 'Teste');
  return state;
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('✓ ' + name);
}

test('catálogo possui espécies, itens, fases e conquistas', () => {
  assert.equal(D.SPECIES.length, 12);
  assert.equal(D.STAGES.length, 6);
  assert.ok(D.ITEMS.length >= 60);
  assert.ok(D.ACHIEVEMENTS.length >= 38);
  assert.equal(D.WALKS.length, 8);
  assert.equal(D.GAMES.length, 9);
  assert.equal(D.VISITORS.length, 10);
  assert.equal(D.COMPANIONS.length, 4);
  assert.equal(D.ENEMIES.length, 6);
  assert.equal(D.item('apple').name, 'Maçã');
  assert.ok(D.species('panda').names.length === D.STAGES.length);
  assert.ok(D.species('nuvem').colors.length === 3);
  assert.ok(D.species('tartaruga').names.length === D.STAGES.length);
  assert.ok(D.species('raposa').colors.length === 3);
  assert.ok(D.item('bubbletea'));
  assert.ok(D.item('kite'));
  assert.ok(D.item('headphones'));
  assert.ok(D.item('bookshelf'));
  assert.ok(D.item('melon'));
  assert.ok(D.item('icecream'));
  assert.ok(D.item('sorbet'));
  assert.ok(D.item('towel'));
  assert.ok(D.item('yoyo'));
  assert.ok(D.item('bow'));
  assert.ok(D.item('terrarium'));
  assert.ok(D.item('bamboo'));
  assert.ok(D.item('compass'));
  assert.ok(D.item('bell'));
  assert.ok(D.item('shell'));
  assert.ok(D.item('berry'));
  assert.ok(D.item('postcard'));
  assert.ok(D.GAMES.some((game) => game.id === 'quiz'));
  assert.ok(D.GAMES.some((game) => game.id === 'bubble'));
  assert.ok(D.GAMES.some((game) => game.id === 'team'));
  assert.ok(D.walk('river'));
  assert.ok(D.walk('lighthouse'));
  assert.ok(D.CONTRAST_LABELS.max);
  assert.equal(D.SHORTCUT_OPTIONS.find((option) => option.key === 'feed').default, 'Space');
  assert.ok(D.species('coala').names.length === D.STAGES.length);
  assert.ok(D.species('baleia').colors.length === 3);
});

test('adoção cria ovo com atributos iniciais', () => {
  const state = fresh();
  const pet = E.activePet(state);
  assert.equal(pet.stageIndex, 0);
  assert.equal(pet.name, 'Teste');
  assert.equal(pet.health, 100);
  assert.equal(state.pets.length, 1);
  assert.ok(state.totals.adopted.includes('draco'));
});

test('persistência salva e carrega progresso', () => {
  const state = fresh();
  state.coins = 999;
  assert.equal(E.save(state), true);
  const loaded = E.load();
  assert.equal(loaded.coins, 999);
  assert.equal(loaded.pets[0].name, 'Teste');
});

test('tempo reduz necessidades e aumenta idade', () => {
  const state = fresh();
  const pet = E.activePet(state);
  const before = { hunger: pet.hunger, energy: pet.energy, age: pet.age };
  state.updatedAt = Date.now() - 10 * 60 * 1000;
  E.tick(state, Date.now());
  assert.ok(pet.hunger < before.hunger);
  assert.ok(pet.energy < before.energy);
  assert.ok(pet.age > before.age);
});

test('dormir recarrega energia e desacelera fome', () => {
  const awake = fresh();
  const awakePet = E.activePet(awake);
  awake.updatedAt = Date.now() - 10 * 60 * 1000;
  E.tick(awake, Date.now());
  const awakeHungerLoss = 70 - awakePet.hunger;

  const state = fresh();
  const pet = E.activePet(state);
  E.freeAction(state, 'sleep');
  assert.equal(pet.sleeping, true);
  const before = { hunger: pet.hunger, energy: pet.energy };
  state.updatedAt = Date.now() - 10 * 60 * 1000;
  E.tick(state, Date.now());
  assert.ok(pet.energy > before.energy);
  assert.ok(before.hunger - pet.hunger < awakeHungerLoss);
});

test('evolução exige idade e cuidados', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.age = 11;
  pet.care = 0;
  state.updatedAt = Date.now() - 1000;
  E.tick(state, Date.now());
  assert.equal(pet.stageIndex, 0);
  pet.care = 20;
  state.updatedAt = Date.now() - 1000;
  E.tick(state, Date.now());
  assert.equal(pet.stageIndex, 1);
  assert.equal(E.stageOf(pet).name, 'Bebê');
});

test('compra debita moedas e adiciona inventário', () => {
  const state = fresh();
  const before = state.coins;
  const result = E.buy(state, 'cookie', 2);
  assert.equal(result.ok, true);
  assert.equal(state.inventory.cookie, 2);
  assert.equal(state.coins, before - D.item('cookie').price * 2);
});

test('compra sem moedas é recusada', () => {
  const state = fresh();
  state.coins = 0;
  const result = E.buy(state, 'console');
  assert.equal(result.ok, false);
});

test('usar comida aumenta fome, XP e contador', () => {
  const state = fresh();
  E.buy(state, 'sushi');
  const pet = E.activePet(state);
  const hunger = pet.hunger;
  const result = E.useItem(state, 'sushi');
  assert.equal(result.ok, true);
  assert.equal(result.msg, 'Teste comeu Sushi.');
  assert.ok(pet.hunger > hunger);
  assert.equal(state.totals.feeds, 1);
  assert.ok(pet.xp > 0);
  assert.ok(state.achievements.first_feed);
});

test('item de acessório é equipado e devolvido ao desequipar', () => {
  const state = fresh();
  E.buy(state, 'hat');
  assert.equal(E.useItem(state, 'hat').ok, true);
  assert.equal(E.activePet(state).accessory, 'hat');
  assert.equal(state.inventory.hat, undefined);
  assert.equal(E.unequip(state).ok, true);
  assert.equal(E.activePet(state).accessory, null);
  assert.equal(state.inventory.hat, 1);
});

test('trocar de acessório devolve o anterior para o inventário', () => {
  const state = fresh();
  state.coins = 1000;
  E.buy(state, 'coat');
  E.buy(state, 'gloves');
  assert.equal(E.useItem(state, 'coat').ok, true);
  assert.equal(E.activePet(state).accessory, 'coat');
  assert.equal(state.inventory.coat, undefined);

  const swapped = E.useItem(state, 'gloves');
  assert.equal(swapped.ok, true);
  assert.equal(E.activePet(state).accessory, 'gloves');
  assert.equal(state.inventory.gloves, undefined);
  assert.equal(state.inventory.coat, 1);
  assert.match(swapped.msg, /Casaco pesado voltou para a bolsa/);

  const repeated = E.useItem(state, 'gloves');
  assert.match(repeated.msg, /já está com Luvas/);
  assert.equal(state.inventory.gloves, undefined);
  assert.equal(E.activePet(state).accessory, 'gloves');
});

test('itens de cuidado não exibem mensagem de item inválido', () => {
  const state = fresh();
  E.buy(state, 'soap');
  const result = E.useItem(state, 'soap');
  assert.equal(result.ok, true);
  assert.equal(result.msg, 'Teste usou Sabão.');
  assert.notEqual(result.msg, 'Item inválido.');
});

test('cooldown impede ações gratuitas repetidas', () => {
  const state = fresh();
  assert.equal(E.freeAction(state, 'train').ok, true);
  assert.equal(E.freeAction(state, 'train').ok, false);
});

test('elixir não é gasto em bichinho que não está crítico', () => {
  const state = fresh();
  state.inventory.elixir = 2;
  const pet = E.activePet(state);
  const result = E.useItem(state, 'elixir');
  assert.equal(result.ok, false);
  assert.equal(state.inventory.elixir, 2);
  assert.equal(pet.status, 'alive');
});

test('estado crítico pode ser reanimado com elixir', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.health = 0;
  pet.hunger = 0;
  state.updatedAt = Date.now() - 1000;
  E.tick(state, Date.now());
  assert.equal(pet.status, 'critical');
  assert.equal(E.useItem(state, 'apple').ok, false);
  state.coins = 300;
  assert.equal(E.buy(state, 'elixir').ok, true);
  assert.equal(E.revive(state).ok, true);
  assert.equal(pet.status, 'alive');
  assert.ok(pet.health >= 60);
  assert.ok(state.achievements.revive);
});

test('minigame recompensa com moedas e XP', () => {
  const state = fresh();
  const before = state.coins;
  const reward = E.gameReward(state, 'catch', 12, 16);
  assert.equal(reward.ok, true);
  assert.equal(reward.gameId, 'catch');
  assert.ok(state.coins > before);
  assert.ok(reward.coins >= 8);
  assert.ok(reward.ratio > 0.5);
  assert.equal(state.totals.games, 1);
});

test('exportar e importar progresso preserva estado', () => {
  const state = fresh();
  state.coins = 777;
  const code = E.exportSave(state);
  const imported = E.importSave(code);
  assert.equal(imported.coins, 777);
  assert.equal(imported.pets[0].name, 'Teste');
  assert.equal(E.importSave('codigo-invalido'), null);
});

test('alertas apontam necessidades baixas', () => {
  const state = fresh();
  const pet = E.activePet(state);
  assert.deepEqual(E.getAlerts(pet), []);
  pet.hunger = 5;
  pet.energy = 8;
  assert.equal(E.getAlerts(pet).length, 2);
});

test('humor e nível são calculados a partir dos atributos', () => {
  const state = fresh();
  const pet = E.activePet(state);
  assert.equal(E.calculateMood(pet) > 60, true);
  assert.equal(E.levelFromXp(0), 1);
  assert.ok(E.levelFromXp(1000) > 5);
});

test('missões diárias são geradas, concluídas e recompensadas', () => {
  const state = fresh();
  const daily = E.ensureDaily(state);
  assert.equal(daily.quests.length, 3);
  const quest = daily.quests[0];
  assert.ok(quest.key);
  const coins = state.coins;
  const completed = E.bumpQuest(state, quest.key, quest.target);
  assert.equal(completed.length, 1);
  assert.equal(quest.claimed, true);
  assert.ok(state.coins >= coins + quest.reward);
  assert.equal(E.bumpQuest(state, quest.key, 1).length, 0);
});

test('missões diárias mudam no dia seguinte', () => {
  const state = fresh();
  const today = E.ensureDaily(state, new Date('2026-01-01T12:00:00')).date;
  assert.equal(today, '2026-01-01');
  const quests = E.ensureDaily(state, new Date('2026-01-02T12:00:00'));
  assert.equal(quests.date, '2026-01-02');
  assert.equal(quests.quests.length, 3);
  assert.equal(quests.quests.some((quest) => quest.claimed), false);
});

test('doença aparece com risco acumulado e é curada por bandagem', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.hygiene = 0;
  pet.risk = 19.5;
  state.updatedAt = Date.now() - 60 * 1000;
  const events = E.tick(state, Date.now());
  assert.equal(events.sick, true);
  assert.ok(pet.illness);
  assert.ok(E.getAlerts(pet).some((alert) => alert.includes('doente')));
  state.coins = 300;
  assert.equal(E.buy(state, 'bandage').ok, true);
  assert.equal(E.useItem(state, 'bandage').ok, true);
  assert.equal(pet.illness, null);
});

test('decoração é aplicada, removida e devolvida ao inventário', () => {
  const state = fresh();
  state.coins = 500;
  assert.equal(E.buy(state, 'rug').ok, true);
  assert.equal(E.useItem(state, 'rug').ok, true);
  assert.equal(state.activeDecor, 'cozy');
  assert.equal(E.removeDecor(state).ok, true);
  assert.equal(state.activeDecor, null);
  assert.equal(state.inventory.rug, 1);
});

test('decorações sobrevivem ao save e voltam ao trocar', () => {
  const state = fresh();
  state.coins = 1000;
  assert.equal(E.buy(state, 'terrarium').ok, true);
  assert.equal(E.useItem(state, 'terrarium').ok, true);
  assert.equal(state.activeDecor, 'garden');
  E.save(state);
  assert.equal(E.load().activeDecor, 'garden');
  assert.equal(E.buy(state, 'rug').ok, true);
  assert.equal(E.useItem(state, 'rug').ok, true);
  assert.equal(state.activeDecor, 'cozy');
  assert.equal(state.inventory.terrarium, 1);
});

test('slots salvam, listam, carregam e apagam progresso separado', () => {
  const state = fresh();
  state.coins = 4321;
  assert.equal(E.saveSlot(state, 1), true);
  assert.equal(E.listSlots()[0].name, 'Teste');
  state.coins = 1;
  const loaded = E.loadSlot(1);
  assert.equal(loaded.coins, 4321);
  assert.equal(E.deleteSlot(1), true);
  assert.equal(E.loadSlot(1), null);
});

test('sanitização corrige saves corrompidos e rejeita lixo', () => {
  const raw = {
    version: 1,
    coins: -99,
    activeDecor: 'apple',
    inventory: { apple: 'abc', nope: 10 },
    pets: [{
      speciesId: 'inexistente',
      name: 'X'.repeat(80),
      hunger: -50,
      stageIndex: 99,
      illness: { type: 'febre' }
    }]
  };
  const state = E.sanitizeSave(raw);
  assert.equal(state.coins, 0);
  assert.equal(state.pets[0].speciesId, 'draco');
  assert.equal(state.pets[0].name.length, 18);
  assert.equal(state.pets[0].hunger, 0);
  assert.equal(state.pets[0].stageIndex, D.STAGES.length - 1);
  assert.equal(state.activeDecor, null);
  assert.equal(state.inventory.apple, undefined);
  assert.equal(state.inventory.nope, undefined);
  assert.equal(E.sanitizeSave({ version: 2, pets: [] }), null);
  assert.equal(E.sanitizeSave(null), null);
});

test('save crítico sem criticalAt recebe timestamp válido', () => {
  const state = E.sanitizeSave({
    version: 1,
    pets: [{ speciesId: 'draco', status: 'critical' }]
  });
  assert.ok(state.pets[0].criticalAt > 0);
  assert.equal(E.sanitizeSave({
    version: 1,
    pets: [{ speciesId: 'draco', status: 'alive' }]
  }).pets[0].criticalAt, null);
});

test('qualidade de cuidado recompensa mais quando todos os status estão altos', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.hunger = 90;
  assert.equal(E.careQuality(pet), 2);
  pet.hunger = 30;
  assert.equal(E.careQuality(pet), 0.5);
  const before = pet.care;
  E.freeAction(state, 'pet');
  assert.equal(pet.care - before, 0.5);
});

test('evento do dia altera recompensa de minigame', () => {
  const state = fresh();
  const reward = E.gameReward(state, 'catch', 16, 16);
  const event = D.eventForDay(new Date());
  const expected = Math.round(50 * ((event.effect && event.effect.coins) || 1));
  assert.equal(reward.coins, expected);
});

test('dia nevado acelera a queda de energia', () => {
  const original = D.eventForDay;
  const cold = { id: 'neve', name: 'Dia nevado', emoji: '❄️', desc: '', effect: { energy: 1.3 } };
  const calm = { id: 'calmo', name: 'Dia calmo', emoji: '☀️', desc: '', effect: {} };
  try {
    D.eventForDay = () => cold;
    const coldState = fresh();
    D.eventForDay = () => calm;
    const calmState = fresh();
    const personalityId = D.PERSONALITIES[0].id;
    E.activePet(coldState).personalityId = personalityId;
    E.activePet(calmState).personalityId = personalityId;
    const now = Date.now();
    coldState.updatedAt = now - 10 * 60 * 1000;
    calmState.updatedAt = now - 10 * 60 * 1000;
    D.eventForDay = () => cold;
    E.tick(coldState, now);
    D.eventForDay = () => calm;
    E.tick(calmState, now);
    assert.ok(D.EVENTS.some((event) => event.id === 'neve' && event.effect.energy > 1));
    assert.ok(E.activePet(coldState).energy < E.activePet(calmState).energy);
  } finally {
    D.eventForDay = original;
  }
});

test('acessórios de frio reduzem o gasto de energia na neve', () => {
  const original = D.eventForDay;
  const snow = { id: 'neve', name: 'Dia nevado', emoji: '❄️', desc: '', effect: { energy: 1.3 } };
  try {
    assert.ok(['scarf', 'gloves', 'boots', 'coat'].every((id) => D.item(id) && D.item(id).warmth > 0));
    D.eventForDay = () => snow;
    const warmState = fresh();
    const warmPet = E.activePet(warmState);
    warmPet.accessory = 'scarf';
    warmState.inventory.scarf = 1;
    const plainState = fresh();
    const plainPet = E.activePet(plainState);
    plainPet.speciesId = warmPet.speciesId;
    plainPet.personalityId = warmPet.personalityId;
    plainPet.path = warmPet.path;
    const now = Date.now();
    warmState.updatedAt = now - 10 * 60 * 1000;
    plainState.updatedAt = now - 10 * 60 * 1000;
    E.tick(warmState, now);
    E.tick(plainState, now);
    assert.ok(warmPet.energy > E.activePet(plainState).energy);
  } finally {
    D.eventForDay = original;
  }
});

test('pet na última fase continua evoluindo sem erro', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.stageIndex = D.STAGES.length - 1;
  pet.age = 1000;
  pet.care = 1000;
  state.updatedAt = Date.now() - 1000;
  const events = E.tick(state, Date.now());
  assert.equal(events.evolved, false);
  assert.equal(pet.stageIndex, D.STAGES.length - 1);
});

test('catálogo possui receitas, tutorial e novas conquistas', () => {
  assert.ok(D.RECIPES.length >= 5);
  assert.ok(D.TUTORIAL.length >= 4);
  assert.equal(D.RECIPES[0].id, 'cake');
  assert.ok(D.ACHIEVEMENTS.length >= 20);
  assert.ok(D.ACHIEVEMENTS.some((item) => item.id === 'streak_7'));
  assert.ok(D.ACHIEVEMENTS.some((item) => item.id === 'crafter'));
});

test('novas receitas e itens entram no inventário e podem ser usados', () => {
  const state = fresh();
  Object.assign(state.inventory, { milk: 2, juice: 2, cookie: 2 });
  const crafted = E.craft(state, 'bubbleRecipe');
  assert.equal(crafted.ok, true);
  assert.ok(state.inventory.bubbletea >= 2);
  const pet = E.activePet(state);
  pet.happiness = 10;
  const used = E.useItem(state, 'bubbletea');
  assert.equal(used.ok, true);
  assert.ok(pet.happiness > 10);
  assert.ok(D.RECIPES.some((recipe) => recipe.id === 'kiteRecipe'));
});

test('conteúdo das versões 40, 41 e 42 está disponível', () => {
  assert.ok(D.RECIPES.some((recipe) => recipe.id === 'melonRecipe'));
  assert.ok(D.RECIPES.some((recipe) => recipe.id === 'bowRecipe'));
  assert.ok(D.DISHES.some((dish) => dish.id === 'sorbetDish'));
  assert.ok(D.BUFFS.sorbet);
  assert.ok(D.TRADES.some((trade) => trade.id === 'tradeBow'));
  assert.ok(D.WALKS.some((walk) => walk.id === 'botanic'));
  assert.ok(D.WALKS.some((walk) => walk.id === 'mountain'));
  assert.ok(D.ENEMIES.some((enemy) => enemy.id === 'raposinha'));
  assert.ok(D.ENEMIES.some((enemy) => enemy.id === 'lobo'));
  assert.ok(D.RECIPES.some((recipe) => recipe.id === 'vitaminRecipe'));
  assert.ok(D.RECIPES.some((recipe) => recipe.id === 'shellRecipe'));
  assert.ok(D.BATTLE_HEALS.vitamin > 0);
  assert.ok(['fish_10', 'checkin_7', 'harvest_10', 'visitor_3'].every((id) => D.ACHIEVEMENTS.some((achievement) => achievement.id === id)));
  assert.ok(D.QUESTS.some((quest) => quest.id === 'focus15'));
  assert.ok(D.WEEKLY_QUESTS.some((quest) => quest.id === 'wfocus60'));
  assert.ok(D.CHANGES.some((change) => change.version === D.VERSION));
});

test('conquistas de sistemas já existentes são reconhecidas', () => {
  const state = fresh();
  state.totals.fished = 10;
  state.totals.checkins = 7;
  state.totals.visits = 3;
  state.garden.harvested = 10;
  const unlocked = E.checkAchievements(state, E.activePet(state));
  assert.ok(unlocked.includes('fish_10'));
  assert.ok(unlocked.includes('checkin_7'));
  assert.ok(unlocked.includes('harvest_10'));
  assert.ok(unlocked.includes('visitor_3'));
});

test('dicas contextuais e rolagem respeitam o estado', () => {
  const state = fresh();
  const pet = E.activePet(state);
  Object.assign(pet, { hunger: 10, happiness: 90, energy: 90, hygiene: 90, health: 90 });
  assert.equal(U.tipForLowestStat(pet)[0], 'Fome em queda');
  Object.assign(pet, { hunger: 90, energy: 10 });
  assert.equal(U.tipForLowestStat(pet)[0], 'Sono recarrega');
  state.settings.reduceMotion = true;
  assert.equal(U.scrollBehavior(state), 'auto');
  state.settings.reduceMotion = false;
  assert.equal(U.scrollBehavior(state), 'smooth');
});

test('chave local do dia usa componentes locais', () => {
  assert.equal(E.localDateKey(new Date(2026, 0, 2, 23, 30)), '2026-01-02');
});

test('eventos do tick identificam o pet correto', () => {
  const evolving = fresh();
  evolving.pets[0].age = 2;
  evolving.pets[0].care = 10;
  const evolved = E.tick(evolving, Date.now() + 60000);
  assert.equal(evolved.evolvedName, 'Teste');

  const critical = fresh();
  critical.pets[0].hunger = 0;
  critical.pets[0].hygiene = 0;
  critical.pets[0].health = 1;
  const died = E.tick(critical, Date.now() + 60000);
  assert.equal(died.criticalName, 'Teste');
});

test('configurações de acessibilidade e tutorial sobrevivem ao save', () => {
  const state = fresh();
  Object.assign(state.settings, {
    contrast: 'high', fontSize: 'large', reduceMotion: true, visualCues: false
  });
  state.tutorial.done = true;
  state.tutorial.step = 2;
  E.save(state);
  const loaded = E.load();
  assert.equal(loaded.settings.contrast, 'high');
  assert.equal(loaded.settings.fontSize, 'large');
  assert.equal(loaded.settings.reduceMotion, true);
  assert.equal(loaded.settings.visualCues, false);
  assert.equal(loaded.tutorial.done, true);
  assert.equal(loaded.tutorial.step, 2);
});

test('streak diário conta dias seguidos e recompensa sem duplicar', () => {
  const state = fresh();
  const today = Date.now();
  const first = E.checkStreak(state, today);
  assert.equal(first.count, 1);
  assert.equal(first.reward, 20);
  const again = E.checkStreak(state, today);
  assert.equal(again.count, 1);
  assert.equal(again.reward, 0);
  const next = E.checkStreak(state, today + 86400000);
  assert.equal(next.count, 2);
  assert.equal(state.streak.best, 2);
  assert.equal(state.streak.lastDay, D.dayIndex(new Date(today + 86400000)));
});

test('oficina consome ingredientes, cria item e desbloqueia conquista', () => {
  const state = fresh();
  state.inventory = { soap: 1, brush: 1 };
  const result = E.craft(state, 'bandage');
  assert.equal(result.ok, true);
  assert.equal(state.inventory.bandage, 1);
  assert.equal(state.inventory.soap, undefined);
  assert.equal(state.inventory.brush, undefined);
  assert.equal(state.totals.crafted, 1);
  assert.ok(state.achievements.crafter);
  const failed = E.craft(state, 'cake');
  assert.equal(failed.ok, false);
});

test('resumo de estatísticas calcula recordes, médias e sequência', () => {
  const state = fresh();
  const pet = E.activePet(state);
  state.history[pet.id] = [
    { t: 1, hunger: 80, happiness: 60, energy: 90, hygiene: 70, health: 100 },
    { t: 2, hunger: 60, happiness: 40, energy: 70, hygiene: 50, health: 80 }
  ];
  state.streak.best = 5;
  const summary = E.statsSummary(state);
  assert.equal(summary.samples, 2);
  assert.equal(summary.bestStreak, 5);
  assert.equal(summary.records.hunger.max, 80);
  assert.equal(summary.records.hunger.min, 60);
  assert.equal(summary.records.hunger.avg, 70);
});

test('catálogo possui figurinhas, presentes e novas conquistas', () => {
  assert.equal(D.STICKERS.length, D.SPECIES.length * D.STAGES.length);
  assert.equal(D.stickerKey('draco', 0), 'draco:0');
  assert.notEqual(D.STICKERS[0].stageEmoji, D.STICKERS[1].stageEmoji);
  assert.equal(D.STICKERS[0].stageEmoji, '🥚');
  assert.equal(D.item('gift').name, 'Presente surpresa');
  assert.equal(D.dealsForDay().length, 3);
  assert.ok(D.ACHIEVEMENTS.length >= 25);
});

test('aniversário dá bolo, moedas e conquista uma vez por ano', () => {
  const state = fresh();
  const pet = E.activePet(state);
  const today = new Date();
  pet.bornAt = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate(), 12).getTime();
  const coins = state.coins;
  const names = E.checkBirthdays(state, Date.now());
  assert.deepEqual(names, ['Teste']);
  assert.equal(state.inventory.cake, 1);
  assert.ok(state.coins >= coins + 80);
  assert.ok(state.achievements.birthday);
  assert.equal(E.checkBirthdays(state, Date.now()).length, 0);
});

test('figurinhas duplicadas viram pó e troca revela nova', () => {
  const state = fresh();
  const pet = E.activePet(state);
  assert.ok(state.stickers[D.stickerKey(pet.speciesId, 0)]);
  const first = E.unlockSticker(state, pet.speciesId, 1);
  assert.equal(first.duplicate, false);
  const duplicate = E.unlockSticker(state, pet.speciesId, 1);
  assert.equal(duplicate.duplicate, true);
  assert.equal(state.stickerDust, 1);
  state.stickerDust = 3;
  const exchanged = E.exchangeSticker(state);
  assert.equal(exchanged.ok, true);
  assert.equal(state.stickerDust, 0);
  assert.ok(state.stickers[exchanged.sticker.id]);
});

test('modo foco conclui sessão, recompensa e alterna para pausa', () => {
  const state = fresh();
  const coins = state.coins;
  const start = E.focusStart(state, 1, 'focus');
  assert.equal(start.ok, true);
  const done = E.focusTick(state, state.focus.endsAt + 1000);
  assert.equal(done.completed, true);
  assert.equal(done.coins, 60);
  assert.equal(state.coins, coins + 60);
  assert.equal(state.totals.focus, 1);
  assert.equal(state.focus.mode, 'break');
  E.focusStart(state, 1, 'break');
  const breakDone = E.focusTick(state, state.focus.endsAt + 1000);
  assert.equal(breakDone.coins, 10);
  assert.equal(state.totals.focus, 1);
});

test('sessão de foco avança missões diária e semanal', () => {
  const state = fresh();
  const today = new Date();
  state.daily.date = E.localDateKey(today);
  state.daily.quests = [
    { id: 'focus15', key: 'focus', target: 1, reward: 70, emoji: '⏱️', name: 'Foque por 15 minutos', progress: 0, claimed: false },
    { id: 'q-feira', key: 'bath', target: 1, reward: 10, emoji: '🛁', name: 'Missão do dia', weather: 'feira', progress: 0, claimed: false }
  ];
  state.weekly = { week: D.weekKey(today), quests: [{ id: 'wfocus60', key: 'focus', target: 1, reward: 220, emoji: '🧠', name: 'Hora de foco na semana', progress: 0, claimed: false }] };
  E.focusStart(state, 1, 'focus');
  state.focus.endsAt = Date.now() - 1000;
  const done = E.focusTick(state, Date.now());
  assert.equal(done.completed, true);
  assert.equal(state.daily.quests[0].claimed, true);
  assert.equal(state.weekly.quests[0].claimed, true);
});

test('ofertas do dia aplicam desconto, estoque e contador', () => {
  const state = fresh();
  state.coins = 1000;
  const deal = D.dealsForDay()[0];
  const item = D.item(deal.itemId);
  assert.ok(deal.price < item.price);
  const result = E.buyDeal(state, deal.itemId, 2);
  assert.equal(result.ok, true);
  assert.equal(state.inventory[deal.itemId], 2);
  assert.equal(state.totals.deals, 2);
  assert.equal(state.deals.bought[deal.itemId], 2);
  const tooMany = E.buyDeal(state, deal.itemId, 6);
  assert.equal(tooMany.ok, false);
});

test('diário ilustrado registra momentos e sobrevive ao save', () => {
  const state = fresh();
  const result = E.addMoment(state, 'Primeiro pulo', 'O ovo começou a chocar!');
  assert.equal(result.ok, true);
  assert.equal(state.moments.length, 1);
  assert.equal(state.moments[0].title, 'Primeiro pulo');
  assert.equal(state.totals.moments, 1);
  E.save(state);
  const loaded = E.load();
  assert.equal(loaded.moments[0].note, 'O ovo começou a chocar!');
  assert.equal(loaded.totals.moments, 1);
});

test('saves antigos recebem figurinhas das fases já alcançadas', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.stageIndex = 2;
  E.save(state);
  const raw = JSON.parse(global.localStorage.getItem(E.STORAGE_KEY));
  delete raw.stickers;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  const loaded = E.load();
  assert.ok(loaded.stickers[D.stickerKey(pet.speciesId, 0)]);
  assert.ok(loaded.stickers[D.stickerKey(pet.speciesId, 1)]);
  assert.ok(loaded.stickers[D.stickerKey(pet.speciesId, 2)]);
  assert.equal(loaded.stickers[D.stickerKey(pet.speciesId, 3)], undefined);
});

test('figurinhas fracionadas são arredondadas ao carregar', () => {
  const state = fresh();
  E.save(state);
  const raw = JSON.parse(global.localStorage.getItem(E.STORAGE_KEY));
  const key = D.stickerKey(E.activePet(state).speciesId, 0);
  raw.stickers[key] = 3.7;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  assert.equal(E.load().stickers[key], 3);
});

test('passeios rendem moedas, XP e sobrevivem ao save', () => {
  const state = fresh();
  const pet = E.activePet(state);
  const coins = state.coins;
  const energy = pet.energy;
  const result = E.goWalk(state, 'park');
  assert.equal(result.ok, true);
  assert.ok(state.coins > coins);
  assert.ok(pet.energy < energy);
  assert.equal(state.totals.walks, 1);
  assert.equal(state.adventure.walks, 1);
  assert.equal(state.adventure.lastWalk, 'park');
  E.save(state);
  assert.equal(E.load().adventure.walks, 1);
});

test('passeio bloqueia nível e energia insuficientes', () => {
  const state = fresh();
  assert.equal(E.goWalk(state, 'city').ok, false);
  const pet = E.activePet(state);
  pet.energy = 1;
  assert.equal(E.goWalk(state, 'park').ok, false);
});

test('batalha termina em vitória com recompensas', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.xp = 2000;
  pet.level = 10;
  pet.discipline = 100;
  const coins = state.coins;
  assert.equal(E.startBattle(state, 'slime').ok, true);
  assert.ok(state.adventure.battle);
  const result = E.battleMove(state, 'attack');
  assert.equal(result.ok, true);
  assert.equal(result.won, true);
  assert.equal(state.adventure.battle, null);
  assert.equal(state.totals.battles, 1);
  assert.equal(state.totals.wins, 1);
  assert.ok(state.coins > coins);
  E.save(state);
  assert.equal(E.load().adventure.wins, 1);
});

test('defender reduz dano e fugir encerra a batalha', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.xp = 200;
  pet.level = 4;
  assert.equal(E.startBattle(state, 'slime').ok, true);
  const hp = state.adventure.battle.hp;
  const defended = E.battleMove(state, 'defend');
  assert.equal(defended.ok, true);
  assert.ok(state.adventure.battle.hp >= hp - 2);
  const fled = E.battleMove(state, 'flee');
  assert.equal(fled.fled, true);
  assert.equal(state.adventure.battle, null);
});

test('sanitização recupera nível e contadores de saves com NaN', () => {
  const state = fresh();
  state.achievements.level_5 = Date.now();
  E.save(state);
  const raw = JSON.parse(global.localStorage.getItem(E.STORAGE_KEY));
  raw.pets[0].xp = null;
  raw.pets[0].level = null;
  raw.totals.earned = null;
  raw.adventure.walks = null;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  const loaded = E.load();
  assert.equal(E.activePet(loaded).level, 5);
  assert.ok(Number.isFinite(loaded.totals.earned));
  assert.equal(loaded.adventure.walks, 0);
  const walked = E.goWalk(loaded, 'park');
  assert.ok(Number.isFinite(walked.coins));
  assert.equal(loaded.adventure.walks, 1);
});

test('usar item em batalha consome cura e mantém o turno', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.xp = 200;
  pet.level = 4;
  state.inventory = { apple: 1 };
  assert.equal(E.startBattle(state, 'slime').ok, true);
  state.adventure.battle.hp = 10;
  const result = E.battleMove(state, 'item');
  assert.equal(result.ok, true);
  assert.equal(state.inventory.apple, undefined);
  assert.ok(state.adventure.battle && state.adventure.battle.hp > 10);
});

test('vitamina craftada pode ser usada como cura em batalha', () => {
  const state = fresh();
  state.inventory = { apple: 1, milk: 1, carrot: 1 };
  assert.equal(E.craft(state, 'vitaminRecipe').ok, true);
  assert.equal(state.inventory.vitamin, 2);
  assert.equal(state.inventory.apple, undefined);
  assert.equal(E.startBattle(state, 'slime').ok, true);
  state.adventure.battle.hp = 10;
  const result = E.battleMove(state, 'item');
  assert.equal(result.ok, true);
  assert.equal(state.inventory.vitamin, 1);
  assert.ok(state.adventure.battle.hp > 10);
});

test('contadores de aventura nulos herdam os totais do save', () => {
  const state = fresh();
  state.totals.walks = 3;
  E.save(state);
  const raw = JSON.parse(global.localStorage.getItem(E.STORAGE_KEY));
  raw.adventure.walks = null;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  assert.equal(E.load().adventure.walks, 3);
});

test('missões semanais são geradas e renovadas na nova semana', () => {
  const state = fresh();
  const monday = new Date(2026, 10, 23, 12, 0, 0);
  E.tick(state, monday.getTime());
  assert.equal(state.weekly.week, D.weekKey(monday));
  assert.equal(state.weekly.quests.length, 3);
  const first = state.weekly.quests.map((quest) => quest.id).join(',');
  assert.equal(D.questsForWeek(monday).map((quest) => quest.id).join(','), first);
  const nextMonday = new Date(monday.getTime());
  nextMonday.setDate(nextMonday.getDate() + 7);
  E.tick(state, nextMonday.getTime());
  assert.equal(state.weekly.week, D.weekKey(nextMonday));
  assert.equal(state.weekly.quests[0].progress, 0);
});

test('missão semanal conclui, recompensa e registra cuidados no calendário', () => {
  const state = fresh();
  state.weekly = {
    week: D.weekKey(new Date()),
    quests: [{ id: 'w-test', key: 'feed', target: 2, reward: 100, emoji: '🍎', name: 'Teste semanal', progress: 0, claimed: false }]
  };
  const before = state.coins;
  E.bumpQuest(state, 'feed', 2);
  assert.equal(state.weekly.quests[0].claimed, true);
  assert.equal(state.coins, before + 100);
  const today = new Date();
  const key = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  assert.equal(state.careCalendar[key].feed, 2);
  E.save(state);
  assert.equal(E.load().careCalendar[key].feed, 2);
});

test('horários de lembrete sobrevivem ao save e validam formato', () => {
  const state = fresh();
  state.settings.notifications = true;
  state.settings.reminderMorning = '07:30';
  state.settings.reminderEvening = '25:99';
  E.save(state);
  const loaded = E.load();
  assert.equal(loaded.settings.notifications, true);
  assert.equal(loaded.settings.reminderMorning, '07:30');
  assert.equal(loaded.settings.reminderEvening, '20:00');
});

test('foco com tarefa registra minuto diário e momento no diário', () => {
  const state = fresh();
  E.focusStart(state, 25, 'focus', 'estudar português');
  const result = E.focusTick(state, state.focus.endsAt + 1000);
  assert.equal(result.completed, true);
  assert.equal(result.task, 'estudar português');
  const focusLogValues = Object.values(state.focusLog || {});
  assert.ok(focusLogValues.includes(25), 'focusLog deve registrar 25 minutos focados');
  assert.match(state.moments[0].title, /estudar português/);
  assert.equal(state.totals.focus, 1);
});

test('personalidade altera humor e velocidade de necessidades', () => {
  const curious = fresh();
  const sleepy = fresh();
  E.activePet(curious).personalityId = 'curioso';
  E.activePet(sleepy).personalityId = 'dorminhoco';
  assert.ok(E.calculateMood(E.activePet(curious)) > E.calculateMood(E.activePet(sleepy)) + 0);
  const timestamp = Date.now() + 20 * 60000;
  E.tick(sleepy, timestamp);
  E.tick(curious, timestamp);
  assert.ok(E.activePet(sleepy).energy > E.activePet(curious).energy);
});

test('caminho adulto dá bônus, conquista e nome especial', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.stageIndex = 4;
  const result = E.choosePath(state, 'sabio');
  assert.equal(result.ok, true);
  assert.equal(pet.path, 'sabio');
  assert.match(E.displayName(pet), /Sábio/);
  assert.ok(state.achievements.path_chosen);
  assert.equal(E.choosePath(state, 'guardiao').ok, false);
});

test('visitantes aleatórios deixam recompensa e viram memória', () => {
  const state = fresh();
  state.createdAt = Date.now() - 2 * 60 * 60000;
  state.lastVisitAt = Date.now() - 8 * 60 * 60000;
  const result = E.checkVisitors(state, Date.now(), 0);
  assert.ok(result);
  assert.ok(D.VISITORS.some((visitor) => visitor.id === result.visitor.id));
  assert.equal(state.totals.visits, 1);
  assert.ok(result.notes.length > 0);
  assert.match(state.moments[0].title, /Visita/);
  assert.ok(state.achievements.visitor_1);
});

test('neve reduz recompensas de passeio', () => {
  const original = D.eventForDay;
  try {
    const snow = fresh();
    const normal = fresh();
    [snow, normal].forEach((state) => {
      const pet = E.activePet(state);
      pet.level = 5;
      pet.energy = 100;
    });
    D.eventForDay = () => ({ id: 'neve', effect: { walk: 0.75 } });
    const snowResult = E.goWalk(snow, 'park');
    D.eventForDay = () => ({ id: 'feira', effect: {} });
    const normalResult = E.goWalk(normal, 'park');
    assert.equal(snowResult.ok, true);
    assert.equal(normalResult.ok, true);
    assert.ok(snowResult.coins < normalResult.coins);
    assert.ok(snowResult.xp < normalResult.xp);
  } finally {
    D.eventForDay = original;
  }
});

test('chuva reduz dano em batalhas', () => {
  const original = D.eventForDay;
  const fair = () => ({ id: 'feira', effect: {} });
  const rainy = () => ({ id: 'chuva', effect: { battle: 0.85 } });
  try {
    const prepare = () => {
      const state = fresh();
      const pet = E.activePet(state);
      pet.level = 5;
      pet.energy = 100;
      pet.discipline = 60;
      return state;
    };
    const normal = prepare();
    const rain = prepare();
    D.eventForDay = fair;
    assert.equal(E.startBattle(normal, 'morcego').ok, true);
    D.eventForDay = rainy;
    assert.equal(E.startBattle(rain, 'morcego').ok, true);
    const normalHp = normal.adventure.battle.enemyHp;
    const rainHp = rain.adventure.battle.enemyHp;
    D.eventForDay = fair;
    E.battleMove(normal, 'attack');
    D.eventForDay = rainy;
    E.battleMove(rain, 'attack');
    assert.ok(rainHp - rain.adventure.battle.enemyHp < normalHp - normal.adventure.battle.enemyHp);
  } finally {
    D.eventForDay = original;
  }
});

test('missão diária acompanha o clima do dia', () => {
  const original = D.eventForDay;
  try {
    D.eventForDay = () => ({ id: 'neve', name: 'Dia nevado', emoji: '❄️', desc: 'Neve', effect: { energy: 1.3 } });
    const quests = D.questsForDay(new Date('2026-01-01T12:00:00'));
    assert.equal(quests.length, 3);
    assert.match(quests[0].id, /^q-neve-/);
    assert.equal(quests[0].key, 'walk');
    assert.equal(quests[0].weather, 'neve');
    assert.equal(new Set(quests.map((quest) => quest.key)).size, 3);
  } finally {
    D.eventForDay = original;
  }
});

test('save antigo recebe missão climática sem trocar de dia', () => {
  const original = D.eventForDay;
  try {
    D.eventForDay = () => ({ id: 'neve', name: 'Dia nevado', emoji: '❄️', desc: '', effect: { energy: 1.3 } });
    const state = fresh();
    state.daily = {
      date: '2026-01-01',
      quests: [{ id: 'legado', key: 'feed', target: 3, reward: 60, emoji: '🍎', name: 'Missão antiga', progress: 1, claimed: false }]
    };
    const daily = E.ensureDaily(state, new Date('2026-01-01T12:00:00'));
    assert.equal(daily.date, '2026-01-01');
    assert.equal(daily.quests[0].weather, 'neve');
    assert.equal(daily.quests[0].key, 'walk');
  } finally {
    D.eventForDay = original;
  }
});

test('tema automático alterna entre dia e noite conforme a hora', () => {
  const state = { settings: { theme: 'auto' } };
  assert.equal(U.themeInfo(state, new Date(2026, 0, 1, 12, 0)).night, false);
  assert.equal(U.themeInfo(state, new Date(2026, 0, 1, 18, 0)).night, true);
  assert.equal(U.themeInfo(state, new Date(2026, 0, 1, 5, 59)).night, true);
  assert.equal(U.themeInfo(state, new Date(2026, 0, 1, 6, 0)).night, false);
  assert.equal(U.themeInfo({ settings: { theme: 'day' } }, new Date(2026, 0, 1, 23, 0)).night, false);
  assert.equal(U.themeInfo({ settings: { theme: 'night' } }, new Date(2026, 0, 1, 12, 0)).night, true);
});

test('check-in diário entrega um item uma vez por dia', () => {
  const state = fresh();
  const day = new Date(2026, 1, 10, 12, 0);
  const expected = D.checkinItemForDay(day);
  const before = state.inventory[expected] || 0;
  const first = E.dailyCheckin(state, day);
  assert.equal(first.ok, true);
  assert.equal(first.itemId, expected);
  assert.equal(state.inventory[expected], before + 1);
  assert.equal(state.totals.checkins, 1);
  assert.equal(E.dailyCheckin(state, day).ok, false);
  assert.equal(state.inventory[expected], before + 1);
  assert.equal(E.dailyCheckin(state, new Date(2026, 1, 11, 12, 0)).ok, true);
  assert.equal(state.totals.checkins, 2);
});

test('check-in do dia sobrevive ao save', () => {
  const state = fresh();
  const day = new Date(2026, 1, 10, 12, 0);
  E.dailyCheckin(state, day);
  const loaded = E.importSave(E.exportSave(state));
  assert.equal(loaded.daily.checkin.itemId, D.checkinItemForDay(day));
  assert.equal(E.dailyCheckin(loaded, day).ok, false);
});

test('horta planta, rega e colhe com tempo reduzido', () => {
  const state = fresh();
  const start = new Date(2026, 2, 1, 8, 0).getTime();
  const crop = D.crop('carrot');
  const coins = state.coins;
  assert.equal(E.plantCrop(state, 'carrot', 0, start).ok, true);
  assert.equal(state.coins, coins - crop.cost);
  assert.equal(E.cropStatus(state.garden.plots[0], start).ready, false);
  assert.equal(E.waterCrop(state, 0, start).ok, true);
  const readyAt = state.garden.plots[0].readyAt;
  assert.equal(readyAt, start + Math.round(crop.minutes * 30000));
  assert.equal(E.harvestCrop(state, 0, readyAt - 1).ok, false);
  const before = state.inventory.carrot || 0;
  const harvest = E.harvestCrop(state, 0, readyAt);
  assert.equal(harvest.ok, true);
  assert.equal(state.inventory.carrot, before + crop.amount);
  assert.equal(state.garden.plots[0], null);
  assert.equal(state.garden.harvested, 1);
});

test('horta e rotina sobrevivem ao save', () => {
  const state = fresh();
  const start = new Date(2026, 2, 1, 8, 0).getTime();
  E.plantCrop(state, 'apple', 1, start);
  state.routine.feed = '07:30';
  const loaded = E.importSave(E.exportSave(state));
  assert.equal(loaded.garden.plots[1].cropId, 'apple');
  assert.equal(loaded.routine.feed, '07:30');
  assert.equal(E.nextRoutine(loaded, new Date(2026, 2, 1, 6, 0)).time, '07:30');
});

test('ranking semanal pontua ações e mantém recordes entre semanas', () => {
  const state = fresh();
  const thisWeek = new Date(2026, 2, 2, 12, 0).getTime();
  const nextWeek = new Date(2026, 2, 9, 12, 0).getTime();
  E.bumpQuest(state, 'feed', 3);
  assert.equal(E.ensureRanking(state).scores.feed, 3);
  E.bumpRanking(state, 'feed', 3, thisWeek);
  E.bumpRanking(state, 'checkin', 1, thisWeek);
  const ranking = E.ensureRanking(state, thisWeek);
  assert.equal(ranking.scores.feed, 3);
  assert.equal(ranking.scores.checkin, 1);
  assert.equal(ranking.best.feed, 3);
  E.ensureRanking(state, nextWeek);
  assert.equal(state.ranking.scores.feed, 0);
  assert.equal(state.ranking.best.feed, 3);
});

test('cozinha cria pratos e comer ativa buff por tempo limitado', () => {
  const state = fresh();
  const pet = E.activePet(state);
  state.inventory.carrot = 2;
  state.inventory.milk = 1;
  const cooked = E.cook(state, 'soup');
  assert.equal(cooked.ok, true);
  assert.equal(state.inventory.soup, 2);
  assert.equal(state.inventory.carrot, undefined);
  assert.equal(state.totals.cooked, 2);
  const used = E.useItem(state, 'soup');
  assert.equal(used.ok, true);
  assert.match(used.msg, /Sopa da horta ativo/);
  assert.equal(E.activeBuffs(state).length, 1);
  assert.equal(E.buffFactor(state, 'hunger'), 0.75);
  assert.equal(E.buffFactor(state, 'energy'), 1);
  assert.ok(pet.care >= 0);
});

test('sorbete ativa buff de fome e humor', () => {
  const state = fresh();
  state.inventory.icecream = 1;
  state.inventory.milk = 1;
  state.inventory.apple = 1;
  const cooked = E.cook(state, 'sorbetDish');
  assert.equal(cooked.ok, true);
  assert.equal(state.inventory.sorbet, 2);
  const used = E.useItem(state, 'sorbet');
  assert.equal(used.ok, true);
  assert.ok(state.buffs.sorbet > Date.now());
  assert.equal(E.buffFactor(state, 'hunger'), 0.75);
  assert.equal(E.buffFactor(state, 'happiness'), 0.75);
});

test('chá amplifica XP e torta da sorte amplifica moedas de minigame', () => {
  const plainXp = fresh();
  const tea = fresh();
  tea.buffs.tea = Date.now() + 60000;
  const plainPet = E.activePet(plainXp);
  const teaPet = E.activePet(tea);
  E.addXp(plainXp, plainPet, 20);
  E.addXp(tea, teaPet, 20);
  assert.equal(plainPet.xp, 20);
  assert.equal(teaPet.xp, 25);

  const plainCoins = fresh();
  const lucky = fresh();
  lucky.buffs.luck = Date.now() + 60000;
  const normalReward = E.gameReward(plainCoins, 'catch', 16, 16);
  const luckyReward = E.gameReward(lucky, 'catch', 16, 16);
  assert.ok(luckyReward.coins > normalReward.coins);
});

test('mercado troca pó e duplicatas por itens sem perder figurinhas únicas', () => {
  const state = fresh();
  const pet = E.activePet(state);
  const key = D.stickerKey(pet.speciesId, 0);
  state.stickers[key] = 4;
  state.stickerDust = 2;
  assert.equal(E.duplicateStickers(state), 3);
  const traded = E.tradeItem(state, 'tradeCarrot');
  assert.equal(traded.ok, true);
  assert.equal(state.inventory.carrot, 5);
  assert.equal(state.stickerDust, 0);
  assert.equal(state.stickers[key], 2);
  assert.equal(E.duplicateStickers(state), 1);
  assert.equal(state.totals.trades, 1);
});

test('pesca rende peixes do clima e conta nos totais', () => {
  const state = fresh();
  const reward = E.gameReward(state, 'fish', 16, 18);
  assert.equal(reward.ok, true);
  assert.ok(reward.loot);
  assert.equal(state.totals.fished, reward.loot.amount);
  assert.ok(state.inventory[reward.loot.itemId] >= reward.loot.amount);
  const available = D.fishForDay(new Date());
  assert.ok(available.some((fish) => fish.itemId === reward.loot.itemId));
});

test('buffs e novos contadores sobrevivem ao save', () => {
  const state = fresh();
  const endsAt = Date.now() + 60000;
  state.buffs.soup = endsAt;
  state.totals.cooked = 3;
  state.totals.trades = 2;
  state.totals.fished = 4;
  const loaded = E.importSave(E.exportSave(state));
  assert.equal(loaded.buffs.soup, endsAt);
  assert.equal(loaded.totals.cooked, 3);
  assert.equal(loaded.totals.trades, 2);
  assert.equal(loaded.totals.fished, 4);
  assert.equal(E.activeBuffs(loaded).length, 1);
});

test('configurações v43 mantêm narração, contraste máximo e atalhos válidos', () => {
  const state = fresh();
  assert.equal(state.settings.narration, false);
  assert.deepEqual(state.settings.shortcuts, { feed: 'Space', shop: 'KeyC', games: 'KeyJ', help: 'Slash' });

  const raw = JSON.parse(JSON.stringify(state));
  raw.settings.contrast = 'max';
  raw.settings.narration = true;
  raw.settings.shortcuts = { feed: 'KeyF', shop: 'Bogus', games: 'KeyG', help: 'Slash' };
  const loaded = E.sanitizeSave(raw);
  assert.equal(loaded.settings.contrast, 'max');
  assert.equal(loaded.settings.narration, true);
  assert.equal(loaded.settings.shortcuts.feed, 'KeyF');
  assert.equal(loaded.settings.shortcuts.shop, 'KeyC');
  assert.equal(loaded.settings.shortcuts.games, 'KeyG');
});

test('companheiros recorrentes concluem pedidos e desbloqueiam histórias', () => {
  const state = fresh();
  const time = Date.now();
  E.ensureCompanions(state, time);
  const companion = D.COMPANIONS[0];
  const friend = E.companionFriend(state, companion.id);
  const request = companion.requests.find((item) => item.id === friend.request.id);
  const coins = state.coins;
  const completed = E.bumpCompanionRequests(state, request.key, request.target, time);
  assert.equal(completed.length, 1);
  assert.equal(state.totals.companionRequests, 1);
  assert.ok(friend.affinity >= request.affinity);
  assert.ok(state.coins > coins);
  assert.ok(friend.stories[companion.stories[0].id]);
  const story = E.readCompanionStory(state, companion.id, companion.stories[0].id);
  assert.equal(story.firstRead, true);
  assert.equal(E.readCompanionStory(state, companion.id, companion.stories[0].id).firstRead, false);
});

test('conquistas v43 reconhecem passeios, visitas e amizades', () => {
  const state = fresh();
  state.totals.walks = 10;
  state.totals.visits = 3;
  state.totals.companionRequests = 5;
  state.totals.companionStories = 3;
  E.checkAchievements(state, E.activePet(state));
  assert.ok(state.achievements.walks_10);
  assert.ok(state.achievements.visitor_3);
  assert.ok(state.achievements.request_5);
  assert.ok(state.achievements.story_3);
});

test('backup automático sobrevive ao save e pode ser restaurado', () => {
  const state = fresh();
  state.coins = 777;
  assert.equal(E.autoBackup(state), true);
  const info = E.autoBackupInfo();
  assert.equal(info.name, 'Teste');
  assert.equal(info.coins, 777);
  const restored = E.loadAutoBackup();
  assert.equal(restored.coins, 777);
  assert.equal(E.activePet(restored).name, 'Teste');
  assert.equal(E.clearAutoBackup(), true);
  assert.equal(E.autoBackupInfo(), null);
});

test('v44 começa com remédios e elixires e corrige o pedido do amigo', () => {
  const state = fresh();
  assert.equal(state.inventory.medicine, 3);
  assert.equal(state.inventory.elixir, 3);
  const amigo = D.COMPANIONS.find((companion) => companion.id === 'amigo');
  assert.equal(amigo.requests[0].key, 'game');
  const loaded = E.importSave(E.exportSave(state));
  assert.equal(loaded.inventory.medicine, 3);
  assert.equal(loaded.inventory.elixir, 3);
});

test('narração v44 aceita voz e velocidade e corrige valores inválidos', () => {
  const state = fresh();
  assert.equal(state.settings.narrationRate, 1);
  assert.equal(state.settings.narrationVoice, 'default');
  const raw = JSON.parse(JSON.stringify(state));
  raw.settings.narrationRate = 1.25;
  raw.settings.narrationVoice = 'Google português';
  const loaded = E.sanitizeSave(raw);
  assert.equal(loaded.settings.narrationRate, 1.25);
  assert.equal(loaded.settings.narrationVoice, 'Google português');
  raw.settings.narrationRate = 9;
  raw.settings.narrationVoice = '<script>';
  const sanitized = E.sanitizeSave(raw);
  assert.equal(sanitized.settings.narrationRate, 1);
  assert.equal(sanitized.settings.narrationVoice, 'default');
  assert.ok(D.NARRATION_RATE_LABELS['1.5']);
});

test('presentes de companheiros rendem itens quando a afinidade sobe', () => {
  const state = fresh();
  const time = Date.now();
  E.ensureCompanions(state, time);
  const companion = D.COMPANIONS[0];
  const friend = E.companionFriend(state, companion.id);
  friend.affinity = 10;
  state.inventory.cake = 0;
  const coins = state.coins;
  const completed = E.bumpCompanionRequests(state, 'feed', companion.requests[0].target, time);
  assert.equal(completed.length, 1);
  assert.ok(friend.gifts[companion.gifts[0].id]);
  assert.equal(state.inventory.cake, 1);
  assert.ok(state.coins > coins);
});

test('v44 adiciona missões de amizade, histórias e desafio diário de minigame', () => {
  const keys = D.WEEKLY_QUESTS.map((quest) => quest.key);
  assert.ok(keys.includes('companion'));
  assert.ok(keys.includes('story'));
  const game = D.gameForDay(new Date('2026-11-26T12:00:00'));
  assert.ok(D.GAMES.some((item) => item.id === game.id));
  const state = fresh();
  const time = Date.now();
  E.bumpQuest(state, 'companion', 1, time);
  E.bumpQuest(state, 'story', 1, time);
  state.weekly.quests
    .filter((quest) => quest.key === 'companion' || quest.key === 'story')
    .forEach((quest) => assert.ok(quest.progress >= 1));
});

test('v45 sincronização compacta preserva o progresso', () => {
  const state = fresh();
  state.coins = 987;
  state.inventory.elixir = 5;
  state.settings.palette = 'ocean';
  state.settings.language = 'en';
  const code = Sync.encode(state);
  assert.match(code, /^TAMA1-[A-Za-z0-9_-]+$/);
  const decoded = Sync.decode(code);
  assert.ok(decoded);
  assert.equal(decoded.coins, 987);
  assert.equal(decoded.inventory.elixir, 5);
  assert.equal(decoded.pets[0].name, state.pets[0].name);
  assert.equal(decoded.settings.palette, 'ocean');
  assert.equal(decoded.settings.language, 'en');
  assert.equal(Sync.decode('código-inválido!'), null);
  assert.ok(code.length < E.exportSave(state).length);
});

test('v45 idioma, paleta e notificações em segundo plano são validados', () => {
  const state = E.defaultState();
  state.settings.language = 'xx';
  state.settings.palette = 'inexistente';
  state.settings.backgroundNotifications = true;
  E.createPet(state, 'mimi', 'Teste');
  const sanitized = E.sanitizeSave(JSON.parse(JSON.stringify(state)));
  assert.equal(sanitized.settings.language, 'pt');
  assert.equal(sanitized.settings.palette, 'classic');
  assert.equal(sanitized.settings.backgroundNotifications, true);
  assert.ok(D.LANGUAGE_LABELS.en);
  assert.equal(Object.keys(D.PALETTE_LABELS).length, 5);
});

test('v45 dicionário de idioma cobre a interface principal', () => {
  assert.equal(I18n.current(), 'pt');
  assert.equal(I18n.t('Fome'), 'Fome');
  assert.equal(I18n.EN['Fome'], 'Hunger');
  assert.equal(I18n.EN['Configurações'], 'Settings');
  assert.equal(I18n.EN['Missão em equipe'], 'Team mission');
  assert.ok(Object.keys(I18n.EN).length > 100);
});

test('v45 minigame em equipe rende afinidade ao companheiro', () => {
  const state = fresh();
  const reward = E.gameReward(state, 'team', 12, 18, { companionId: 'vovo' });
  assert.ok(reward.teamBonus);
  assert.equal(reward.teamBonus.companion.id, 'vovo');
  assert.ok(reward.teamBonus.gain >= 2);
  assert.ok(E.companionFriend(state, 'vovo').affinity >= 2);
  assert.match(reward.msg, /afinidade/);
});


test('v46 salvar não reinicia o relógio do jogo', () => {
  const state = fresh();
  const stamp = Date.now() - 10 * 60 * 1000;
  state.updatedAt = stamp;
  E.save(state);
  assert.equal(state.updatedAt, stamp);
  assert.equal(E.load().updatedAt, stamp);
  const before = state.pets[0].hunger;
  E.tick(state, stamp + 10 * 60 * 1000);
  assert.ok(state.pets[0].hunger < before, 'a fome deve cair com o tempo acumulado');
});

test('v46 save corrompido é preservado para restauração', () => {
  global.localStorage.store = {};
  global.localStorage.setItem(E.STORAGE_KEY, '{não é json');
  assert.equal(E.load(), null);
  assert.equal(E.corruptedSave(), '{não é json');
  const invalid = JSON.stringify({ version: 1, pets: [] });
  global.localStorage.setItem(E.STORAGE_KEY, invalid);
  assert.equal(E.load(), null);
  assert.equal(E.corruptedSave(), invalid);
  assert.equal(E.loadCorruptedSave(), null);
  const raw = JSON.stringify({ version: 1, pets: [{ id: 'p1', speciesId: 'draco', name: 'Resgatado' }], coins: 42 });
  global.localStorage.setItem(E.STORAGE_KEY, raw);
  global.localStorage.setItem('tamavida.save.corrupted', raw);
  const rescued = E.loadCorruptedSave();
  assert.ok(rescued);
  assert.equal(rescued.pets[0].name, 'Resgatado');
  assert.equal(rescued.coins, 42);
  E.clearCorruptedSave();
  assert.equal(E.corruptedSave(), null);
});

test('v46 recomeçar apaga backup automático e slots', () => {
  const state = fresh();
  E.save(state);
  E.autoBackup(state);
  E.saveSlot(state, 1);
  assert.ok(E.autoBackupInfo());
  assert.ok(E.listSlots()[0].savedAt);
  E.clearAutoBackup();
  E.deleteSlot(1);
  assert.equal(E.autoBackupInfo(), null);
  assert.equal(E.listSlots()[0].savedAt, null);
});

test('v46 elixir reanimou qualquer bichinho crítico', () => {
  const state = fresh();
  E.createPet(state, 'panda', 'Secundário');
  state.activePetId = state.pets[0].id;
  state.pets[1].status = 'critical';
  state.pets[1].health = 0;
  state.inventory.elixir = 1;
  const result = E.revive(state);
  assert.equal(result.ok, true);
  assert.equal(state.pets[1].status, 'alive');
  assert.equal(state.pets[0].status, 'alive');
  assert.match(result.msg, /Secundário/);
});

test('v46 nomes com HTML são neutralizados', () => {
  const state = fresh();
  const created = E.createPet(state, 'coala', '<img src=x>');
  assert.equal(created.pet.name, 'img src=x');
  const raw = JSON.parse(JSON.stringify(state));
  raw.pets[0].name = '<b>bold</b>';
  const clean = E.sanitizeSave(raw);
  assert.equal(clean.pets[0].name, 'bbold/b');
});

test('v46 sincronização leva diário e histórico', () => {
  const state = fresh();
  state.log = [{ t: Date.now(), text: 'Registro do diário', type: 'good' }];
  state.history[state.pets[0].id] = [{ t: Date.now(), hunger: 50, happiness: 60, energy: 70, hygiene: 80, health: 90 }];
  const decoded = Sync.decode(Sync.encode(state));
  assert.ok(decoded);
  assert.equal(decoded.log.length, 1);
  assert.equal(decoded.log[0].text, 'Registro do diário');
  assert.equal(decoded.history[state.pets[0].id].length, 1);
});

test('v46 ações informam os deltas de atributos', () => {
  const state = fresh();
  state.pets[0].hunger = 40;
  state.pets[0].hygiene = 40;
  state.inventory.apple = 1;
  const fed = E.useItem(state, 'apple');
  assert.equal(fed.ok, true);
  assert.ok(fed.deltas.length >= 1);
  assert.match(fed.deltas.join(' '), /fome/);
  const trained = E.freeAction(state, 'train');
  assert.equal(trained.ok, true);
  assert.ok(trained.deltas.some((delta) => /disciplina/.test(delta)));
});

test('v46 passeios aplicam o efeito próprio de cada lugar', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.xp = 2000;
  pet.level = 12;
  pet.energy = 100;
  pet.hygiene = 50;
  const before = state.coins;
  const city = E.goWalk(state, 'city');
  assert.equal(city.ok, true);
  assert.ok(city.coins > 0);
  assert.match(city.msg, /30% de moedas/);
  assert.ok(state.coins > before);
  pet.level = 12;
  pet.energy = 100;
  pet.hygiene = 50;
  const beach = E.goWalk(state, 'beach');
  assert.equal(beach.ok, true);
  assert.ok(pet.hygiene >= 50, 'o banho de mar não deve sujar o bichinho');
  assert.ok(beach.deltas.some((delta) => /higiene/.test(delta)));
});

test('v46 ranking pondera foco e carinhos', () => {
  const state = fresh();
  E.bumpRanking(state, 'focus', 60);
  E.bumpRanking(state, 'pet', 10);
  E.bumpRanking(state, 'feed', 4);
  const ranking = E.ensureRanking(state);
  assert.equal(ranking.scores.focus, 6);
  assert.equal(ranking.scores.pet, 2);
  assert.equal(ranking.scores.feed, 4);
});

test('v46 loja mostra itens equilibrados e horta informa o valor', () => {
  const apple = D.item('apple');
  const soap = D.item('soap');
  assert.ok(apple.hunger / apple.price <= 1, 'maçã não pode dominar o custo-benefício');
  assert.ok(soap.hygiene / soap.price <= 1.4, 'sabão não pode dominar o custo-benefício');
  const crops = D.CROPS.map((crop) => ({ crop, sale: Math.floor(D.item(crop.itemId).price * 0.5) * crop.amount }));
  crops.forEach((entry) => assert.ok(entry.sale > 0));
});

test('v47 save antigo é migrado para o schema atual', () => {
  const legacy = {
    version: 1,
    coin: 42,
    bag: { apple: 2 },
    pets: [{ id: 'p1', speciesId: 'draco', name: 'Pipoca', level: 3 }],
    activePetId: 'p1'
  };
  const migrated = E.migrateState(legacy);
  assert.equal(migrated.schemaVersion, E.SCHEMA_VERSION);
  assert.equal(migrated.coins, 42);
  assert.deepEqual(migrated.inventory, { apple: 2 });
  assert.equal(migrated.pets[0].path, null);
  assert.equal(typeof migrated.pets[0].skills, 'object');
  assert.equal(migrated.garden.plots.length, 4);
  assert.equal(typeof migrated.ranking.scores, 'object');
});

test('v47 save sem schemaVersion continua carregando do armazenamento', () => {
  global.localStorage.store = {};
  const state = fresh();
  const raw = JSON.parse(JSON.stringify(state));
  delete raw.schemaVersion;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  const loaded = E.load();
  assert.ok(loaded, 'o save antigo deve carregar');
  assert.equal(loaded.schemaVersion, E.SCHEMA_VERSION);
  assert.equal(loaded.pets[0].name, 'Teste');
});

test('v47 save de versão futura é preservado em vez de sobrescrito', () => {
  global.localStorage.store = {};
  const state = fresh();
  const raw = JSON.parse(JSON.stringify(state));
  raw.schemaVersion = E.SCHEMA_VERSION + 5;
  global.localStorage.setItem(E.STORAGE_KEY, JSON.stringify(raw));
  const loaded = E.load();
  assert.equal(loaded, null);
  assert.equal(E.lastLoadError(), 'too-new');
  assert.ok(E.corruptedSave(), 'a cópia do save deve ser preservada');
});

test('árvore de habilidades oferece opções por espécie e nível', () => {
  const state = fresh();
  const pet = E.activePet(state);
  const status = E.skillStatus(state, pet);
  assert.ok(status, 'o status das habilidades deve existir');
  assert.equal(status.tiers.length, D.SKILL_TIERS.length);
  status.tiers.forEach((tier) => {
    if (!tier.unlocked) {
      assert.equal(tier.options.length, 0);
      return;
    }
    assert.ok(tier.options.length > 0, 'nível liberado deve ter opções');
    tier.options.forEach((option) => {
      assert.equal(option.tier, tier.tier);
    });
  });
  const locked = status.tiers.filter((tier) => !tier.unlocked);
  assert.ok(locked.length > 0, 'tiers futuros começam bloqueados');
});

test('escolher habilidade registra no tier e bloqueia segunda escolha', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.level = 10;
  const options = D.skillOptions(pet.speciesId, 1);
  const chosen = E.chooseSkill(state, pet.id, options[0].id);
  assert.equal(chosen.ok, true);
  assert.equal(pet.skills.tier1, options[0].id);
  const again = E.chooseSkill(state, pet.id, options[1].id);
  assert.equal(again.ok, false);
  assert.equal(pet.skills.tier1, options[0].id);
});

test('escolher habilidade bloqueada por nível ou species é recusado', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.level = 1;
  const tier1 = D.skillOptions(pet.speciesId, 1)[0];
  const low = E.chooseSkill(state, pet.id, tier1.id);
  assert.equal(low.ok, false);
  assert.match(low.msg, /nível 10/);
  const outside = D.SKILLS.find((entry) => entry.tier === 1 && !D.skillOptions(pet.speciesId, 1).some((option) => option.id === entry.id));
  pet.level = 10;
  const alien = E.chooseSkill(state, pet.id, outside.id);
  assert.equal(alien.ok, false);
  assert.match(alien.msg, /não é uma opção/);
  pet.level = 20;
  const tier2 = D.skillOptions(pet.speciesId, 2)[0];
  const ok = E.chooseSkill(state, pet.id, tier2.id);
  assert.equal(ok.ok, true);
  assert.equal(pet.skills.tier2, tier2.id);
});

test('efeitos de habilidade alteram o ganho de comida e o XP', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.level = 10;
  pet.skills.tier1 = 'coruja';
  pet.hunger = 10;
  state.inventory.apple = 2;
  const beforeHunger = pet.hunger;
  const used = E.useItem(state, 'apple');
  assert.equal(used.ok, true);
  const gained = pet.hunger - beforeHunger;
  const base = D.item('apple').hunger;
  assert.ok(gained > base, 'a fome deve render mais com a habilidade');

  const plain = fresh();
  const plainPet = E.activePet(plain);
  plainPet.hunger = 10;
  plain.inventory.apple = 2;
  E.useItem(plain, 'apple');
  assert.ok(gained > plainPet.hunger - 10, 'sem a habilidade o ganho é menor');

  const xpState = fresh();
  const xpPet = E.activePet(xpState);
  xpPet.skills.tier3 = 'insight';
  xpState.inventory.apple = 2;
  const beforeXp = xpPet.xp;
  E.useItem(xpState, 'apple');
  assert.ok(xpPet.xp - beforeXp > D.item('apple').xp, 'o XP deve render mais');
});

test('skillEffects soma efeitos das habilidades escolhidas', () => {
  const state = fresh();
  const pet = E.activePet(state);
  pet.skills.tier1 = 'coruja';
  pet.skills.tier3 = 'mesa';
  const effects = E.skillEffects(pet);
  assert.equal(effects.food, 0.65);
  assert.equal(effects.heal, 0.1);
});

test('Réveillon: isNewYearEve e isNewYearPartyWindow marcam a virada do ano', () => {
  assert.equal(D.isNewYearEve(new Date(2026, 11, 31, 12, 0)), true);
  assert.equal(D.isNewYearEve(new Date(2026, 11, 30, 12, 0)), false);
  assert.equal(D.isNewYearEve(new Date(2027, 0, 1, 12, 0)), false);
  // Janela da festa: 31/12 a partir das 18h → 1/1 até as 2h
  assert.equal(D.isNewYearPartyWindow(new Date(2026, 11, 31, 18, 0)), true);
  assert.equal(D.isNewYearPartyWindow(new Date(2026, 11, 31, 17, 59)), false);
  assert.equal(D.isNewYearPartyWindow(new Date(2026, 11, 31, 12, 0)), false);
  assert.equal(D.isNewYearPartyWindow(new Date(2026, 11, 31, 23, 30)), true);
  assert.equal(D.isNewYearPartyWindow(new Date(2027, 0, 1, 0, 30)), true);
  assert.equal(D.isNewYearPartyWindow(new Date(2027, 0, 1, 1, 59)), true);
  assert.equal(D.isNewYearPartyWindow(new Date(2027, 0, 1, 2, 0)), false);
  assert.equal(D.isNewYearPartyWindow(new Date(2027, 0, 2, 12, 0)), false);
});

test('newYearCelebrated existe por padrão e persiste no save', () => {
  assert.equal(E.defaultState().newYearCelebrated, '');
  const state = fresh();
  state.newYearCelebrated = '2027';
  E.save(state);
  assert.equal(E.load().newYearCelebrated, '2027');
});

test('mensagem sazonal fica estável entre ticks (evita a tela piscar)', () => {
  // encontra um dia com evento sazonal/climático, de forma determinística
  const seasonalIds = ['natal', 'ano_novo', 'carnival', 'pascoa', 'halloween', 'chuva', 'neve', 'festival', 'lua'];
  let day = null;
  const base = new Date(2027, 0, 1, 12, 0, 0, 0);
  for (let d = 0; d < 400 && !day; d++) {
    const dt = new Date(base.getTime() + d * 86400000);
    if (seasonalIds.indexOf(D.eventForDay(dt).id) !== -1) day = dt.getTime();
  }
  assert.ok(day, 'deveria encontrar um dia sazonal');
  const state = fresh();
  const pet = E.activePet(state);
  pet.status = 'alive';
  pet.stageIndex = 2;
  // vários ticks no mesmo dia, dentro da janela de 45s do statusText:
  // a mensagem não pode oscilar a cada tick (era a causa do piscar)
  let first = null;
  for (let i = 0; i < 8; i++) {
    state.updatedAt = day - 1000;
    E.tick(state, day + i * 1000);
    if (first === null) first = pet.message;
    else assert.equal(pet.message, first, 'mensagem sazonal deve permanecer estável');
  }
});

test('load não ressuscita o kit inicial nem itens corrompidos', () => {
  const raw = {
    version: 1,
    coins: 100,
    inventory: { apple: 2, elixir: 1 },
    pets: [{ speciesId: 'draco', name: 'Teste' }]
  };
  const state = E.sanitizeSave(raw);
  assert.equal(state.inventory.apple, 2);
  assert.equal(state.inventory.elixir, 1);
  assert.equal(state.inventory.medicine, undefined, 'kit inicial não pode voltar no load');
  assert.equal(state.inventory.soap, undefined);
  // Consome o elixir até zerar (chave removida) e recarrega: não pode ressuscitar
  delete state.inventory.elixir;
  const reloaded = E.sanitizeSave(JSON.parse(JSON.stringify(state)));
  assert.equal(reloaded.inventory.elixir, undefined);
});

test('item especial (preço 0) não pode ser comprado nem vendido por moedas', () => {
  const state = fresh();
  const bought = E.buy(state, 'santahat');
  assert.equal(bought.ok, false);
  assert.equal(state.inventory.santahat, undefined);
  state.inventory.santahat = 1;
  const coins = state.coins;
  const sold = E.sell(state, 'santahat');
  assert.equal(sold.ok, true);
  assert.equal(state.coins, coins, 'vender item especial não pode render moedas');
  assert.equal(state.inventory.santahat, undefined);
});

test('xp corrompido recupera nível; xp 0 legítimo não vira nível 5/10', () => {
  const base = {
    version: 1,
    coins: 10,
    achievements: { level_5: Date.now() },
    pets: [{ speciesId: 'draco', name: 'Teste' }]
  };
  // xp ausente (save antigo/corrompido) com conquista level_5 → recupera para 320
  const corrupted = E.sanitizeSave(JSON.parse(JSON.stringify(base)));
  assert.equal(corrupted.pets[0].xp, 20 * 16);
  assert.equal(corrupted.pets[0].level, E.levelFromXp(20 * 16));
  // xp 0 legítimo (bichinho novo) → permanece 0 mesmo com a conquista
  const legit = JSON.parse(JSON.stringify(base));
  legit.pets[0].xp = 0;
  const kept = E.sanitizeSave(legit);
  assert.equal(kept.pets[0].xp, 0);
  assert.equal(kept.pets[0].level, 1);
  // sem conquista, xp corrompido não recebe recuperação
  const semConquista = JSON.parse(JSON.stringify(base));
  delete semConquista.achievements;
  const semRecup = E.sanitizeSave(semConquista);
  assert.equal(semRecup.pets[0].xp, 0);
});

test('Semana da Renovação: janela de 2 a 8 de janeiro', () => {
  assert.equal(D.isRenewalWeek(new Date(2027, 0, 2)), true);
  assert.equal(D.isRenewalWeek(new Date(2027, 0, 5)), true);
  assert.equal(D.isRenewalWeek(new Date(2027, 0, 8)), true);
  assert.equal(D.isRenewalWeek(new Date(2027, 0, 1)), false, '1º ainda é semana do ano novo');
  assert.equal(D.isRenewalWeek(new Date(2027, 0, 9)), false);
  assert.equal(D.isRenewalWeek(new Date(2027, 1, 2)), false);
  assert.equal(D.eventForDay(new Date(2027, 0, 5)).id, 'renovacao');
  // ofertas de hábitos saudáveis durante a semana
  const deals = D.dealsForDay(new Date(2027, 0, 5)).map((deal) => deal.itemId);
  assert.deepEqual(deals, ['milk', 'carrot', 'energy']);
});

test('Semana do Carnaval: 7 dias até a terça-feira de Carnaval', () => {
  // Carnaval 2027 cai em 9/2 (terça-feira)
  assert.equal(D.isCarnival(new Date(2027, 1, 9)), true);
  assert.equal(D.isCarnival(new Date(2027, 1, 8)), false);
  assert.equal(D.isCarnivalWeek(new Date(2027, 1, 3)), true);
  assert.equal(D.isCarnivalWeek(new Date(2027, 1, 9)), true);
  assert.equal(D.isCarnivalWeek(new Date(2027, 1, 2)), false);
  assert.equal(D.isCarnivalWeek(new Date(2027, 1, 10)), false);
  assert.equal(D.eventForDay(new Date(2027, 1, 6)).id, 'carnaval');
  // ofertas de carnaval durante a semana toda
  const deals = D.dealsForDay(new Date(2027, 1, 5)).map((deal) => deal.itemId);
  assert.ok(deals.indexOf('confete') !== -1);
});

test('check-in na Semana da Renovação desbloqueia Recomeço', () => {
  const state = fresh();
  const time = new Date(2027, 0, 5, 12, 0).getTime();
  const result = E.dailyCheckin(state, time);
  assert.equal(result.ok, true);
  assert.ok(state.achievements.renovacao);
  assert.ok(state.achievements.title_renovacao);
  // fora da semana não desbloqueia
  const other = fresh();
  E.dailyCheckin(other, new Date(2027, 0, 20, 12, 0).getTime());
  assert.equal(other.achievements.renovacao, undefined);
});

test('equipar Confete na Semana do Carnaval desbloqueia Folião', () => {
  const state = fresh();
  state.inventory.confete = 1;
  const original = D.isCarnivalWeek;
  D.isCarnivalWeek = () => true;
  try {
    const result = E.useItem(state, 'confete');
    assert.equal(result.ok, true);
    assert.ok(state.achievements.carnaval_hat);
    assert.ok(state.achievements.title_foliao);
  } finally {
    D.isCarnivalWeek = original;
  }
  // fora da semana do carnaval não desbloqueia (mock para não depender da data do CI)
  const other = fresh();
  other.inventory.confete = 1;
  D.isCarnivalWeek = () => false;
  try {
    E.useItem(other, 'confete');
  } finally {
    D.isCarnivalWeek = original;
  }
  assert.equal(other.achievements.carnaval_hat, undefined);
});

test('visitantes temáticos só aparecem na sua época', () => {
  function visitOn(month, day) {
    const state = fresh();
    const time = new Date(2027, month, day, 12, 0).getTime();
    state.createdAt = time - 60 * 60 * 1000;
    state.lastVisitAt = 0;
    const result = E.checkVisitors(state, time, 0.1);
    return result && result.visitor ? result.visitor : null;
  }
  const renew = visitOn(0, 5);
  assert.ok(renew && renew.onlyRenewalWeek === true, 'semana da renovação traz o amigo da renovação');
  const carnival = visitOn(1, 6);
  assert.ok(carnival && carnival.onlyCarnivalWeek === true, 'semana do carnaval traz o bloco');
  const generic = visitOn(4, 15);
  assert.ok(generic, 'dia comum ainda tem visitante');
  assert.ok(!generic.onlyNewYearWeek && !generic.onlyCarnivalWeek && !generic.onlyRenewalWeek && !generic.onlyChristmasDay,
    'visitante genérico não pode ser temático');
});

console.log('\n' + passed + ' testes passaram.');
