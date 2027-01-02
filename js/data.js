(function (global) {
  'use strict';

  var STAGES = [
    { id: 'egg', name: 'Ovo', min: 0, care: 0, size: 0.7 },
    { id: 'baby', name: 'Bebê', min: 1, care: 5, size: 0.82 },
    { id: 'child', name: 'Criança', min: 10, care: 15, size: 0.92 },
    { id: 'teen', name: 'Adolescente', min: 30, care: 30, size: 1 },
    { id: 'adult', name: 'Adulto', min: 75, care: 50, size: 1.06 },
    { id: 'elder', name: 'Idoso', min: 180, care: 75, size: 1.02 }
  ];

  var SPECIES = [
    {
      id: 'draco',
      skillTags: ['play', 'train'],
      name: 'Dragozinho',
      emoji: '🐉',
      colors: ['#7cf0b8', '#41c98f', '#1f8f68'],
      rate: { hunger: 1.05, happiness: 1, energy: 0.95, hygiene: 1 },
      names: ['Ovo de dragão', 'Pequeno dragão', 'Dragonzinho', 'Dragão jovem', 'Dragão majestoso', 'Dragão sábio'],
      description: 'Curioso e corajoso. Adora brincar de voar.'
    },
    {
      id: 'mimi',
      skillTags: ['mood', 'care'],
      name: 'Mimoso',
      emoji: '🐱',
      colors: ['#ffd6a5', '#ffac7d', '#e27657'],
      rate: { hunger: 1, happiness: 1.2, energy: 1.1, hygiene: 1.1 },
      names: ['Ovo fofinho', 'Gatinho', 'Mimoso', 'Gato esperto', 'Gato elegante', 'Gato ancião'],
      description: 'Muito carinhoso, mas se irrita se for ignorado.'
    },
    {
      id: 'robo',
      skillTags: ['train', 'tech'],
      name: 'Robozinho',
      emoji: '🤖',
      colors: ['#a9c7ff', '#6f95f5', '#4568c4'],
      rate: { hunger: 0.9, happiness: 0.9, energy: 1.35, hygiene: 0.85 },
      names: ['Cápsula', 'Mini bot', 'Robôzinho', 'Robô adolescente', 'Robô de estimação', 'Robô clássico'],
      description: 'Precisa de recargas frequentes. Nunca fica sujo.'
    },
    {
      id: 'fada',
      skillTags: ['care', 'mood'],
      name: 'Fadinha',
      emoji: '🧚',
      colors: ['#f7b8ff', '#d987f0', '#a152c7'],
      rate: { hunger: 1, happiness: 1.1, energy: 1, hygiene: 1.35 },
      names: ['Ovo brilhante', 'Pequena fada', 'Fadinha', 'Fada adolescente', 'Fada encantadora', 'Fada imortal'],
      description: 'Delicada e brilhante. Ama banhos e bugigangas.'
    },
    {
      id: 'bunu',
      skillTags: ['mood', 'food'],
      name: 'Buninho',
      emoji: '🐰',
      colors: ['#ffe6f2', '#ffb0ce', '#d26498'],
      rate: { hunger: 1.1, happiness: 1.25, energy: 1, hygiene: 1.1 },
      names: ['Ovo algodão', 'Coelhinho', 'Buninho', 'Coelho esperto', 'Coelho elegante', 'Coelho ancião'],
      description: 'Muito sensível: fica triste com facilidade, mas adora carinho.'
    },
    {
      id: 'urso',
      skillTags: ['food', 'sleep'],
      name: 'Ursinho',
      emoji: '🐻',
      colors: ['#f2cfaa', '#c99263', '#8b5b3c'],
      rate: { hunger: 1.25, happiness: 0.9, energy: 0.85, hygiene: 1.05 },
      names: ['Ovo mel', 'Ursinho', 'Urso gordinho', 'Urso jovem', 'Urso imponente', 'Urso sábio'],
      description: 'Comilão e dorminhoco. Precisa de comida constante.'
    },
    {
      id: 'panda',
      skillTags: ['food', 'calm'],
      name: 'Pandinha',
      emoji: '🐼',
      colors: ['#f7f7f7', '#2b2b35', '#7ecb9c'],
      rate: { hunger: 1.1, happiness: 1.05, energy: 0.9, hygiene: 1.1 },
      names: ['Ovo de panda', 'Pandinha', 'Panda travesso', 'Panda jovem', 'Panda elegante', 'Panda ancião'],
      description: 'Calmo e guloso. Adora folhas frescas e sonecas longas.'
    },
    {
      id: 'nuvem',
      skillTags: ['mood', 'calm'],
      name: 'Nuvem',
      emoji: '🌈',
      colors: ['#a8e6ff', '#f6c1ff', '#fff3a6'],
      rate: { hunger: 0.9, happiness: 1.2, energy: 1.1, hygiene: 0.95 },
      names: ['Ovo de arco-íris', 'Nuvenzinha', 'Nuvem fofinha', 'Nuvem saltitante', 'Nuvem guardiã', 'Nuvem serena'],
      description: 'Alegre e leve. Seu humor melhora até em dias chuvosos.'
    },
    {
      id: 'tartaruga',
      skillTags: ['calm', 'train'],
      name: 'Tartaruga',
      emoji: '🐢',
      colors: ['#8fd6a0', '#4b8f6b', '#e6d27a'],
      rate: { hunger: 0.8, happiness: 0.95, energy: 0.7, hygiene: 1.15 },
      names: ['Ovo de tartaruga', 'Tartaruguinha', 'Tartaruga ágil', 'Tartaruga jovem', 'Tartaruga sábia', 'Tartaruga anciã'],
      description: 'Lenta e serena. Economiza energia e envelhece com sabedoria.'
    },
    {
      id: 'raposa',
      skillTags: ['play', 'train'],
      name: 'Raposinha',
      emoji: '🦊',
      colors: ['#ff9a55', '#e2632f', '#ffe8c9'],
      rate: { hunger: 1.15, happiness: 1.1, energy: 1.05, hygiene: 0.9 },
      names: ['Ovo de raposa', 'Raposinha', 'Raposa esperta', 'Raposa jovem', 'Raposa elegante', 'Raposa lendária'],
      description: 'Esperta e brincalhona. Adora passeios e pequenas surpresas.'
    },
    {
      id: 'coala',
      skillTags: ['sleep', 'food'],
      name: 'Coalinha',
      emoji: '🐨',
      colors: ['#c6d2d8', '#8fa3ad', '#b7c98a'],
      rate: { hunger: 0.95, happiness: 1.05, energy: 1.15, hygiene: 1.05 },
      names: ['Ovo de coala', 'Coalinha', 'Coala tranquilo', 'Coala jovem', 'Coala elegante', 'Coala sábio'],
      description: 'Dorminhoca e carinhosa. Passa o dia abraçada ao seu bambu.'
    },
    {
      id: 'baleia',
      skillTags: ['mood', 'play'],
      name: 'Baleia',
      emoji: '🐳',
      colors: ['#8fd8ff', '#4aa3dd', '#d7f3ff'],
      rate: { hunger: 1.2, happiness: 1.1, energy: 0.9, hygiene: 0.95 },
      names: ['Ovo de baleia', 'Baleia pequena', 'Baleia curiosa', 'Baleia jovem', 'Baleia majestosa', 'Baleia anciã'],
      description: 'Grande e gentil. Nada devagar, mas enche o quarto de alegria.'
    }
  ];

  var ITEMS = [
    { id: 'apple', name: 'Maçã', emoji: '🍎', type: 'food', price: 15, hunger: 14, weight: 1, xp: 3, desc: 'Um lanche saudável e simples.' },
    { id: 'carrot', name: 'Cenoura', emoji: '🥕', type: 'food', price: 18, hunger: 18, weight: 0, xp: 4, desc: 'Snack leve que não engorda.' },
    { id: 'milk', name: 'Leite', emoji: '🥛', type: 'food', price: 38, hunger: 26, health: 4, weight: 2, xp: 6, desc: 'Fortalece e mata a fome.' },
    { id: 'cookie', name: 'Biscoito', emoji: '🍪', type: 'food', price: 28, hunger: 24, happiness: 4, weight: 3, xp: 5, desc: 'Crocante e delicioso.' },
    { id: 'sushi', name: 'Sushi', emoji: '🍣', type: 'food', price: 46, hunger: 38, happiness: 6, weight: 3, xp: 9, desc: 'Uma refeição completa.' },
    { id: 'cake', name: 'Bolo', emoji: '🍰', type: 'food', price: 72, hunger: 48, happiness: 14, weight: 6, xp: 14, desc: 'Festa instantânea, mas engorda.' },
    { id: 'energy', name: 'Energético', emoji: '⚡', type: 'food', price: 65, hunger: 18, energy: 32, weight: 1, xp: 8, desc: 'Recarrega as baterias.' },
    { id: 'soup', name: 'Sopa da horta', emoji: '🍲', type: 'food', price: 88, hunger: 42, happiness: 6, weight: 4, xp: 12, buff: 'soup', buffMinutes: 30, desc: 'Fome mais lenta por 30 min.' },
    { id: 'juice', name: 'Suco energético', emoji: '🧃', type: 'food', price: 92, hunger: 28, energy: 20, weight: 2, xp: 12, buff: 'juice', buffMinutes: 30, desc: 'Energia mais lenta por 30 min.' },
    { id: 'luckpie', name: 'Torta da sorte', emoji: '🥧', type: 'food', price: 105, hunger: 36, happiness: 10, weight: 5, xp: 14, buff: 'luck', buffMinutes: 20, desc: '+25% de moedas em jogos por 20 min.' },
    { id: 'shineTea', name: 'Chá brilhante', emoji: '🍵', type: 'food', price: 110, hunger: 20, happiness: 12, weight: 1, xp: 14, buff: 'tea', buffMinutes: 20, desc: '+25% de XP por 20 min.' },
    { id: 'fish', name: 'Peixe prateado', emoji: '🐟', type: 'food', price: 36, hunger: 20, happiness: 3, weight: 2, xp: 7, desc: 'Pescado comum, rico em proteína.' },
    { id: 'tropicalfish', name: 'Peixe tropical', emoji: '🐠', type: 'food', price: 58, hunger: 24, happiness: 6, weight: 2, xp: 10, desc: 'Um peixe colorido dos dias de festa.' },
    { id: 'pufferfish', name: 'Baiacu', emoji: '🐡', type: 'food', price: 66, hunger: 28, happiness: 8, weight: 3, xp: 12, desc: 'Pescado esperto, encontrado na chuva e na neve.' },
    { id: 'bubbletea', name: 'Chá com bolhas', emoji: '🧋', type: 'food', price: 95, hunger: 26, happiness: 16, energy: 10, weight: 3, xp: 12, desc: 'Doce e refrescante. Anima até o bichinho mais tímido.' },
    { id: 'mooncake', name: 'Bolo da lua', emoji: '🥮', type: 'food', price: 120, hunger: 34, happiness: 20, health: 4, weight: 4, xp: 16, desc: 'Um bolinho dourado que alegra e fortalece.' },
    { id: 'soap', name: 'Sabão', emoji: '🧼', type: 'care', price: 28, hygiene: 38, happiness: 2, xp: 4, desc: 'Tira a sujeira do dia.' },
    { id: 'shampoo', name: 'Shampoo', emoji: '🫧', type: 'care', price: 50, hygiene: 65, happiness: 8, xp: 7, desc: 'Banho completo e cheiroso.' },
    { id: 'brush', name: 'Escova', emoji: '🪥', type: 'care', price: 40, hygiene: 18, discipline: 14, xp: 6, desc: 'Higiene e disciplina em um só item.' },
    { id: 'medicine', name: 'Remédio', emoji: '💊', type: 'care', price: 58, health: 38, cures: true, xp: 6, desc: 'Cura doenças e fortalece a saúde.' },
    { id: 'bandage', name: 'Bandagem', emoji: '🩹', type: 'care', price: 44, health: 28, cures: true, xp: 8, desc: 'Cura doenças rapidamente.' },
    { id: 'perfume', name: 'Perfume', emoji: '🌸', type: 'care', price: 52, hygiene: 30, happiness: 12, xp: 8, desc: 'Cheiroso e animado.' },
    { id: 'elixir', name: 'Elixir da vida', emoji: '🧪', type: 'care', price: 160, health: 100, energy: 40, xp: 30, desc: 'Reanima um bichinho em estado crítico.' },
    { id: 'sponge', name: 'Esponja mágica', emoji: '🧽', type: 'care', price: 44, hygiene: 30, happiness: 4, xp: 6, desc: 'Remove sujeira teimosa sem gastar muito.' },
    { id: 'vitamin', name: 'Vitamina', emoji: '🍊', type: 'care', price: 70, health: 20, energy: 12, xp: 8, desc: 'Um reforço diário de saúde e disposição.' },
    { id: 'ball', name: 'Bola', emoji: '⚽', type: 'toy', price: 44, happiness: 22, energy: 8, xp: 8, desc: 'Brincadeira clássica.' },
    { id: 'piano', name: 'Pianinho', emoji: '🎹', type: 'toy', price: 96, happiness: 38, energy: 10, xp: 15, desc: 'Seu bichinho vai amar fazer música.' },
    { id: 'console', name: 'Videogame', emoji: '🎮', type: 'toy', price: 185, happiness: 58, energy: 14, xp: 24, desc: 'Diversão garantida por horas.' },
    { id: 'musicbox', name: 'Caixa de música', emoji: '🎵', type: 'toy', price: 110, happiness: 42, energy: 6, xp: 18, desc: 'Uma melodia que acalma e diverte.' },
    { id: 'gift', name: 'Presente surpresa', emoji: '🎁', type: 'toy', price: 100, happiness: 50, health: 10, xp: 20, desc: 'Uma caixa misteriosa. Perfeita para aniversários.' },
    { id: 'kite', name: 'Pipeta colorida', emoji: '🪁', type: 'toy', price: 74, happiness: 32, energy: 12, xp: 12, desc: 'Correr atrás do vento nunca foi tão divertido.' },
    { id: 'puzzle', name: 'Quebra-cabeça', emoji: '🧩', type: 'toy', price: 120, happiness: 40, discipline: 10, xp: 16, desc: 'Diversão que também exercita a paciência.' },
    { id: 'hat', name: 'Boné', emoji: '🧢', type: 'accessory', price: 120, bonus: { happiness: 0.18 }, desc: 'Estilo despojado. Reduz a tristeza.' },
    { id: 'glasses', name: 'Óculos', emoji: '👓', type: 'accessory', price: 150, bonus: { hunger: 0.16 }, desc: 'Parece inteligente. Fica com fome mais devagar.' },
    { id: 'crown', name: 'Coroa', emoji: '👑', type: 'accessory', price: 320, bonus: { hygiene: 0.25, happiness: 0.15 }, desc: 'Realeza absoluta. Sujeira e tristeza mais lentas.' },
    { id: 'wings', name: 'Asas', emoji: '🪽', type: 'accessory', price: 280, bonus: { energy: 0.22 }, desc: 'Voar cansa menos.' },
    { id: 'scarf', name: 'Cachecol', emoji: '🧣', type: 'accessory', price: 130, warmth: 0.1, bonus: { happiness: 0.08 }, desc: 'Aquece o pescoço e anima em dias frios.' },
    { id: 'gloves', name: 'Luvas', emoji: '🧤', type: 'accessory', price: 150, warmth: 0.12, bonus: { hygiene: 0.08 }, desc: 'Protege as patinhas e evita sujeira na neve.' },
    { id: 'boots', name: 'Botas de neve', emoji: '🥾', type: 'accessory', price: 190, warmth: 0.15, bonus: { energy: 0.08 }, desc: 'Caminha na neve sem cansar tanto.' },
    { id: 'coat', name: 'Casaco pesado', emoji: '🧥', type: 'accessory', price: 260, warmth: 0.2, bonus: { happiness: 0.12 }, desc: 'O melhor abrigo para o Dia nevado.' },
    { id: 'headphones', name: 'Fones de ouvido', emoji: '🎧', type: 'accessory', price: 210, bonus: { happiness: 0.14, energy: 0.08 }, desc: 'Música o dia todo. Menos tédio e menos cansaço.' },
    { id: 'cape', name: 'Capa de herói', emoji: '🦸', type: 'accessory', price: 240, warmth: 0.08, bonus: { hygiene: 0.12, happiness: 0.1 }, desc: 'Visual de herói com um pouco de proteção extra.' },
    { id: 'rug', name: 'Tapete feliz', emoji: '🧶', type: 'decor', decor: 'cozy', price: 90, xp: 5, desc: 'Deixa o quarto aconchegante.' },
    { id: 'aquarium', name: 'Aquário', emoji: '🐠', type: 'decor', decor: 'ocean', price: 180, xp: 10, desc: 'Peixes coloridos para relaxar.' },
    { id: 'galaxy', name: 'Mural galáxia', emoji: '🌌', type: 'decor', decor: 'space', price: 260, xp: 15, desc: 'Um céu estrelado dentro de casa.' },
    { id: 'lantern', name: 'Lanterna de papel', emoji: '🏮', type: 'decor', decor: 'lantern', price: 140, xp: 8, desc: 'Uma luz quentinha para o quarto à noite.' },
    { id: 'bookshelf', name: 'Estante de livros', emoji: '📚', type: 'decor', decor: 'library', price: 220, xp: 12, desc: 'Histórias e conforto em cada prateleira.' },
    { id: 'melon', name: 'Melão doce', emoji: '🍈', type: 'food', price: 74, hunger: 30, happiness: 10, weight: 3, xp: 11, desc: 'Doce e suculento. Acalma a fome sem pesar.' },
    { id: 'icecream', name: 'Sorvete', emoji: '🍦', type: 'food', price: 88, hunger: 18, happiness: 26, energy: 6, weight: 3, xp: 12, desc: 'Um refresco cremoso que alegra qualquer dia.' },
    { id: 'sorbet', name: 'Sorbete refrescante', emoji: '🍧', type: 'food', price: 150, hunger: 22, happiness: 30, health: 3, weight: 4, xp: 16, buff: 'sorbet', buffMinutes: 25, desc: 'Feito na cozinha. Fome e humor ficam mais lentos.' },
    { id: 'towel', name: 'Toalha quente', emoji: '🧺', type: 'care', price: 40, hygiene: 34, happiness: 6, xp: 7, desc: 'Seca e aquece depois do banho.' },
    { id: 'yoyo', name: 'Ioiô colorido', emoji: '🪀', type: 'toy', price: 60, happiness: 28, discipline: 8, xp: 10, desc: 'Brincadeira simples que exercita a paciência.' },
    { id: 'bow', name: 'Laço de festa', emoji: '🎀', type: 'accessory', price: 170, bonus: { happiness: 0.12, hygiene: 0.06 }, desc: 'Charme extra com menos tristeza e sujeira.' },
    { id: 'terrarium', name: 'Mini jardim', emoji: '🪴', type: 'decor', decor: 'garden', price: 200, xp: 11, desc: 'Um cantinho verde dentro de casa.' },
    { id: 'bamboo', name: 'Broto de bambu', emoji: '🎋', type: 'food', price: 80, hunger: 34, happiness: 8, weight: 2, xp: 13, desc: 'Crocante e leve. O lanche favorito da Coalinha.' },
    { id: 'compass', name: 'Bússola', emoji: '🧭', type: 'toy', price: 84, happiness: 26, discipline: 12, xp: 13, desc: 'Brincadeira que desperta o espírito explorador.' },
    { id: 'bell', name: 'Sininho', emoji: '🔔', type: 'accessory', price: 180, bonus: { happiness: 0.1, energy: 0.06 }, desc: 'Um som alegre que anima e cansa menos.' },
    { id: 'santahat', name: 'Chapéu de Natal', emoji: '🎅', type: 'accessory', price: 0, bonus: { happiness: 0.1 }, desc: 'Chapéu de papai noel. Aparece automaticamente no Natal.' },
    { id: 'shell', name: 'Concha brilhante', emoji: '🐚', type: 'decor', decor: 'seashell', price: 210, xp: 12, desc: 'Um brilho do mar para enfeitar o quarto.' },
    { id: 'beach_dec', name: 'Quarto da praia', emoji: '🏖️', type: 'decor', decor: 'beach', price: 240, xp: 14, desc: 'Areia, sol e maresia no seu quarto.' },
    { id: 'xmas_dec', name: 'Quarto de Natal', emoji: '🎄', type: 'decor', decor: 'christmas', price: 260, xp: 18, desc: 'Árvore, lareira e presente sob a árvore para o Natal.' },
    { id: 'berry', name: 'Fruta do bosque', emoji: '🫐', type: 'food', price: 38, hunger: 20, happiness: 8, weight: 1, xp: 8, desc: 'Pequena, doce e cheia de energia.' },
    { id: 'postcard', name: 'Cartão postal', emoji: '💌', type: 'toy', price: 68, happiness: 24, discipline: 6, xp: 10, desc: 'Uma lembrança dos passeios e dos amigos.' },
    { id: 'panettone', name: 'Panetone', emoji: '🎂', type: 'food', price: 90, hunger: 40, happiness: 18, weight: 4, xp: 14, desc: 'Doce natalino que alegra e alimenta.' },
    { id: 'champagne', name: 'Espumante', emoji: '🍾', type: 'food', price: 120, hunger: 20, happiness: 30, energy: 10, weight: 3, xp: 16, desc: 'Brilho e celebração para o Ano Novo.' },
    { id: 'confete', name: 'Confete', emoji: '🎊', type: 'accessory', price: 100, bonus: { happiness: 0.1 }, desc: 'Confetes coloridos para o Carnaval.' },
    { id: 'ovo_chocolate', name: 'Ovo de Chocolate', emoji: '🍫', type: 'food', price: 70, hunger: 30, happiness: 20, weight: 3, xp: 12, desc: 'Ovo de chocolate da Páscoa.' },
    { id: 'abobora', name: 'Abóbora', emoji: '🎃', type: 'food', price: 60, hunger: 25, happiness: 15, weight: 2, xp: 10, desc: 'Abóbora de Halloween.' },
    { id: 'candy', name: 'Doce', emoji: '🍬', type: 'food', price: 22, hunger: 10, happiness: 20, weight: 1, xp: 6, desc: 'Doce de Halloween.' }
  ];

  var QUESTS = [
    { id: 'feed3', key: 'feed', target: 3, reward: 60, emoji: '🍎', name: 'Alimente 3 vezes' },
    { id: 'games2', key: 'game', target: 2, reward: 80, emoji: '🎮', name: 'Jogue 2 minigames' },
    { id: 'bath1', key: 'bath', target: 1, reward: 50, emoji: '🛁', name: 'Dê 1 banho' },
    { id: 'sleep1', key: 'sleep', target: 1, reward: 45, emoji: '😴', name: 'Deixe dormir 1 vez' },
    { id: 'train2', key: 'train', target: 2, reward: 55, emoji: '💪', name: 'Treine 2 vezes' },
    { id: 'pet5', key: 'pet', target: 5, reward: 40, emoji: '🤗', name: 'Faça 5 carinhos' },
    { id: 'earn150', key: 'earn', target: 150, reward: 70, emoji: '🪙', name: 'Ganhe 150 moedas' },
    { id: 'walks2', key: 'walk', target: 2, reward: 65, emoji: '🌳', name: 'Vá passear 2 vezes' },
    { id: 'battles2', key: 'battle', target: 2, reward: 75, emoji: '⚔️', name: 'Enfrente 2 batalhas' },
    { id: 'focus15', key: 'focus', target: 15, reward: 70, emoji: '⏱️', name: 'Foque por 15 minutos' }
  ];

  var WEATHER_QUESTS = {
    feira: { id: 'q-feira', key: 'feed', target: 3, reward: 70, emoji: '🍎', name: 'Banquete da feira' },
    chuva: { id: 'q-chuva', key: 'bath', target: 2, reward: 80, emoji: '🛁', name: 'Banhos na chuva' },
    festival: { id: 'q-festival', key: 'game', target: 2, reward: 90, emoji: '🎮', name: 'Diversão do festival' },
    lua: { id: 'q-lua', key: 'sleep', target: 1, reward: 85, emoji: '🌕', name: 'Sonho sob a lua' },
    neve: { id: 'q-neve', key: 'walk', target: 1, reward: 95, emoji: '🥾', name: 'Passeio na neve' },
    ensolarado: { id: 'q-ensolarado', key: 'game', target: 2, reward: 85, emoji: '☀️', name: 'Brincar no sol' },
    ventoso: { id: 'q-ventoso', key: 'walk', target: 1, reward: 80, emoji: '💨', name: 'Passeio ventoso' },
    nevoa: { id: 'q-nevoa', key: 'sleep', target: 1, reward: 85, emoji: '🌫️', name: 'Sono na nevoa' },
    tempestade: { id: 'q-tempestade', key: 'bath', target: 1, reward: 90, emoji: '⛈️', name: 'Banho na tempestade' },
    nublado: { id: 'q-nublado', key: 'sleep', target: 1, reward: 75, emoji: '☁️', name: 'Soneca nublada' },
    arcoiris: { id: 'q-arcoiris', key: 'game', target: 3, reward: 100, emoji: '🌈', name: 'Brincar no arco-íris' }
  };

  var CROPS = [
    { id: 'carrot', name: 'Cenoura', emoji: '🥕', cost: 20, minutes: 15, itemId: 'carrot', amount: 2 },
    { id: 'apple', name: 'Maçã', emoji: '🍎', cost: 25, minutes: 18, itemId: 'apple', amount: 2 },
    { id: 'cookie', name: 'Biscoito', emoji: '🍪', cost: 35, minutes: 22, itemId: 'cookie', amount: 2 },
    { id: 'soap', name: 'Sabão', emoji: '🧼', cost: 40, minutes: 26, itemId: 'soap', amount: 1 },
    { id: 'milk', name: 'Leite', emoji: '🥛', cost: 55, minutes: 32, itemId: 'milk', amount: 1 },
    { id: 'ball', name: 'Bola', emoji: '⚽', cost: 80, minutes: 45, itemId: 'ball', amount: 1 }
  ];

  var ROUTINE_OPTIONS = [
    { key: 'feed', label: 'Alimentar', emoji: '🍗', default: '08:00' },
    { key: 'bath', label: 'Banho', emoji: '🛁', default: '20:00' },
    { key: 'play', label: 'Brincar', emoji: '🎮', default: '15:00' }
  ];

  var RANKING_KEYS = ['feed', 'game', 'bath', 'sleep', 'train', 'pet', 'walk', 'battle', 'focus', 'checkin'];

  var WEEKLY_QUESTS = [
    { id: 'wfeed20', key: 'feed', target: 20, reward: 240, emoji: '🍎', name: 'Banquete da semana' },
    { id: 'wgame7', key: 'game', target: 7, reward: 220, emoji: '🎮', name: 'Semana jogando' },
    { id: 'wbath5', key: 'bath', target: 5, reward: 180, emoji: '🛁', name: 'Banhos da semana' },
    { id: 'wsleep5', key: 'sleep', target: 5, reward: 180, emoji: '😴', name: 'Sonhos da semana' },
    { id: 'wtrain7', key: 'train', target: 7, reward: 200, emoji: '💪', name: 'Treinos da semana' },
    { id: 'wpet15', key: 'pet', target: 15, reward: 160, emoji: '🤗', name: 'Carinhos da semana' },
    { id: 'wwalk5', key: 'walk', target: 5, reward: 210, emoji: '🌳', name: 'Passeios da semana' },
    { id: 'wbattle5', key: 'battle', target: 5, reward: 230, emoji: '⚔️', name: 'Batalhas da semana' },
    { id: 'wfocus60', key: 'focus', target: 60, reward: 220, emoji: '🧠', name: 'Hora de foco na semana' },
    { id: 'wcompanion3', key: 'companion', target: 3, reward: 210, emoji: '🤝', name: 'Pedidos da semana' },
    { id: 'wstory2', key: 'story', target: 2, reward: 180, emoji: '📖', name: 'Histórias da semana' }
  ];

  var PERSONALITIES = [
    {
      id: 'curioso', name: 'Curioso', emoji: '🔎', desc: 'Fica mais feliz brincando e conversando.',
      rates: { happiness: 0.88, energy: 1.05 }, moodBonus: 3,
      lines: { play: ['Qual foi o truque? 🤔', 'De novo! Quero ver!'], talk: ['Me conta mais!', 'O que tem ali?'] }
    },
    {
      id: 'manhoso', name: 'Manhoso', emoji: '💜', desc: 'Adora carinho, mas sente falta dele mais rápido.',
      rates: { happiness: 1.12, hygiene: 1.03 }, moodBonus: 0,
      lines: { pet: ['Hummm, não pare! 💜', 'Só mais um carinho...'], talk: ['Atenção aqui!', 'Você me ignorou?'] }
    },
    {
      id: 'dorminhoco', name: 'Dorminhoco', emoji: '😴', desc: 'Gasta energia devagar e dorme profundamente.',
      rates: { energy: 0.75, hunger: 1.08 }, moodBonus: 2,
      lines: { sleep: ['Zzz... finalmente...', 'Sonhando com nuvens ☁️'] }
    },
    {
      id: 'guloso', name: 'Guloso', emoji: '🍽️', desc: 'Fica faminto mais rápido, mas agradece com carinho.',
      rates: { hunger: 1.25, happiness: 0.92 }, moodBonus: 1,
      lines: { feed: ['Hmm, tem mais? 😋', 'Meu prato favorito!'] }
    }
  ];

  var SKILL_TIERS = [
    { tier: 1, level: 10, name: 'Habilidade inicial', emoji: '🌱', options: 2 },
    { tier: 2, level: 20, name: 'Habilidade avançada', emoji: '⚡', options: 2 },
    { tier: 3, level: 30, name: 'Habilidade rara', emoji: '🌟', options: 1 }
  ];

  var SKILLS = [
    { id: 'coruja', tier: 1, name: 'Fome de coruja', emoji: '🦉', tags: ['food'], desc: 'Comida rende +25% de fome.', effects: { food: 0.25 } },
    { id: 'seda', tier: 1, name: 'Toque de seda', emoji: '✨', tags: ['care'], desc: 'Cuidados rendem +25% de higiene.', effects: { hygiene: 0.25 } },
    { id: 'colo', tier: 1, name: 'Colo quente', emoji: '💜', tags: ['mood'], desc: 'Carinhos rendem +25% de felicidade.', effects: { mood: 0.25 } },
    { id: 'ferro', tier: 1, name: 'Disciplina de ferro', emoji: '🎓', tags: ['train'], desc: 'Treinos rendem +25% de disciplina.', effects: { discipline: 0.25 } },
    { id: 'sol', tier: 1, name: 'Energia solar', emoji: '☀️', tags: ['play'], desc: 'Brinquedos rendem +25% de energia.', effects: { energy: 0.25 } },
    { id: 'caderno', tier: 1, name: 'Caderno de notas', emoji: '📚', tags: ['tech', 'train'], desc: 'Tudo rende +15% de XP.', effects: { xp: 0.15 } },
    { id: 'patas', tier: 1, name: 'Patas leves', emoji: '🐾', tags: ['calm'], desc: 'Carinhos e conversas esperam 20% menos.', effects: { cooldown: 0.2 } },
    { id: 'soneca', tier: 1, name: 'Soneca boa', emoji: '😴', tags: ['sleep'], desc: 'Recupera 8 de energia por hora acordado.', effects: { regen: 8 } },
    { id: 'tesouro', tier: 2, name: 'Faro de tesouro', emoji: '💰', tags: ['play', 'tech'], desc: 'Passeios rendem +20% de moedas.', effects: { coins: 0.2 } },
    { id: 'ervas', tier: 2, name: 'Ervas da floresta', emoji: '🌿', tags: ['care', 'food'], desc: 'Itens de cura rendem +20% de saúde.', effects: { heal: 0.2 } },
    { id: 'licao', tier: 2, name: 'Lição diária', emoji: '🧠', tags: ['train', 'tech'], desc: 'Treinos rendem +35% de disciplina.', effects: { discipline: 0.35 } },
    { id: 'brasa', tier: 2, name: 'Brasa do coração', emoji: '❤️', tags: ['mood', 'care'], desc: 'Felicidade cai 20% mais devagar.', effects: { happinessDecay: 0.2 } },
    { id: 'folego', tier: 2, name: 'Fôlego de montanha', emoji: '🏔️', tags: ['sleep', 'calm'], desc: 'Energia cai 25% mais devagar.', effects: { energyDecay: 0.25 } },
    { id: 'mapa', tier: 2, name: 'Mappa da trilha', emoji: '🧭', tags: ['play', 'calm'], desc: 'Passeios rendem +30% de XP.', effects: { walkXp: 0.3 } },
    { id: 'chama', tier: 3, name: 'Chama eterna', emoji: '🔥', tags: ['mood', 'play'], desc: 'Carinhos rendem +40% de felicidade.', effects: { mood: 0.4 } },
    { id: 'mesa', tier: 3, name: 'Mesa farta', emoji: '🍽️', tags: ['food'], desc: 'Comida rende +40% de fome e +10% de saúde.', effects: { food: 0.4, heal: 0.1 } },
    { id: 'insight', tier: 3, name: 'Estrela-guia', emoji: '💡', tags: ['tech', 'train'], desc: 'Tudo rende +25% de XP.', effects: { xp: 0.25 } },
    { id: 'escudo', tier: 3, name: 'Escudo do quarto', emoji: '🛡️', tags: ['care', 'calm'], desc: 'Saúde e higiene caem 25% mais devagar.', effects: { healthDecay: 0.25, hygieneDecay: 0.25 } }
  ];

  function skill(skillId) {
    return SKILLS.find(function (entry) { return entry.id === skillId; }) || null;
  }

  function skillTier(tier) {
    return SKILL_TIERS.find(function (entry) { return entry.tier === tier; }) || null;
  }

  function skillOptions(speciesId, tier) {
    var species = SPECIES.find(function (entry) { return entry.id === speciesId; }) || SPECIES[0];
    var tags = species.skillTags || [];
    var pool = SKILLS.filter(function (entry) {
      if (entry.tier !== tier) return false;
      return entry.tags.some(function (tag) { return tags.indexOf(tag) !== -1; });
    });
    if (!pool.length) pool = SKILLS.filter(function (entry) { return entry.tier === tier; });
    var seed = 0;
    for (var index = 0; index < speciesId.length; index += 1) seed += speciesId.charCodeAt(index) * (tier + 1);
    var count = SKILL_TIERS.find(function (entry) { return entry.tier === tier; });
    var wanted = count ? count.options : 2;
    var picked = [];
    var attempt = 0;
    while (picked.length < wanted && attempt < pool.length * 4) {
      var candidate = pool[(seed + attempt) % pool.length];
      if (picked.indexOf(candidate) === -1) picked.push(candidate);
      attempt += 1;
    }
    var fallback = SKILLS.filter(function (entry) { return entry.tier === tier; });
    attempt = 0;
    while (picked.length < wanted && attempt < fallback.length) {
      var extra = fallback[(seed + attempt) % fallback.length];
      if (picked.indexOf(extra) === -1) picked.push(extra);
      attempt += 1;
    }
    return picked;
  }

  var PATHS = [
    {
      id: 'sabio', name: 'Sábio', emoji: '🧠', desc: 'Feliz e descansado: felicidade e energia caem mais devagar.',
      bonus: { happiness: 0.85, energy: 0.85 }, stats: { happiness: 15, energy: 15 }, xp: 40, coins: 80
    },
    {
      id: 'guardiao', name: 'Guardião', emoji: '🛡️', desc: 'Resiliente: saúde e higiene caem mais devagar.',
      bonus: { health: 0.8, hygiene: 0.85 }, stats: { health: 20, hygiene: 15 }, xp: 40, coins: 80
    }
  ];

  var VISITORS = [
    { id: 'vovo', name: 'Vovó Biju', emoji: '👵', msg: 'trouxe biscoitos e moedas', gift: { coins: 35, item: 'cookie', qty: 2 } },
    { id: 'fada', name: 'Fada madrinha', emoji: '✨', msg: 'deixou pó de figurinha', gift: { dust: 3 } },
    { id: 'amigo', name: 'Amigo da escola', emoji: '🧑‍🤝‍🧑', msg: 'veio brincar e trouxe uma figurinha', gift: { coins: 10, sticker: true } },
    { id: 'capitao', name: 'Capitão Bússola', emoji: '🧭', msg: 'contou histórias de viagem e trouxe um cartão', gift: { coins: 20, item: 'postcard', qty: 1 } },
    { id: 'papai_noel', name: 'Papai Noel', emoji: '🎅', msg: 'deixou presentes sob o trono!', gift: { coins: 80, item: 'panettone', qty: 1 }, onlyChristmasDay: true },
    { id: 'amigo_ano_novo', name: 'Amigo do Ano Novo', emoji: '🎊', msg: 'trouxe espumante e confetes!', gift: { coins: 60, item: 'champagne', qty: 1 }, onlyNewYearWeek: true },
    { id: 'fada_ano_novo', name: 'Fada do Ano Novo', emoji: '🧚‍♀️', msg: 'deixou foguetes de celebração!', gift: { coins: 45, dust: 3, item: 'bell', qty: 1 }, onlyNewYearWeek: true },
    { id: 'amigo_estoura_fogos', name: 'Amigo dos Fogos', emoji: '🎆', msg: 'veio estourar fogos e trouxe presentes!', gift: { coins: 70, sticker: true, item: 'cake', qty: 1 }, onlyNewYearWeek: true },
    { id: 'amigo_renovacao', name: 'Amigo da Renovação', emoji: '🌱', msg: 'veio recomeçar o ano com você!', gift: { coins: 50, item: 'carrot', qty: 2 }, onlyRenewalWeek: true },
    { id: 'bloco_carnaval', name: 'Bloco de Carnaval', emoji: '🎭', msg: 'passou cantando e trouxe confetes!', gift: { coins: 55, item: 'confete', qty: 1 }, onlyCarnivalWeek: true }
  ];

  var COMPANIONS = [
    {
      id: 'vovo', name: 'Vovó Biju', emoji: '👵', trait: 'Culinária e carinho',
      requests: [
        { id: 'vovo-feed', key: 'feed', target: 3, coins: 32, item: 'cookie', qty: 1, affinity: 6, text: 'Alimente seu bichinho 3 vezes e ganhe um biscoito.' }
      ],
      stories: [
        { id: 'vovo-receita', minAffinity: 6, title: 'A receita secreta', text: 'A Vovó Biju ensinou que o segredo da receita não é o açúcar: é preparar com calma e dividir com alguém.' },
        { id: 'vovo-jardim', minAffinity: 14, title: 'O jardim da vovó', text: 'Ela contou que cada vaso da janela tem um nome. O seu favorito é o pequeno vaso de hortelã que nunca falta.' }
      ],
      gifts: [
        { id: 'vovo-gift10', minAffinity: 10, item: 'cake', qty: 1, coins: 40, text: 'A Vovó Biju mandou um bolo caseiro.' },
        { id: 'vovo-gift20', minAffinity: 20, item: 'shineTea', qty: 1, coins: 60, text: 'A Vovó Biju preparou um chá relaxante.' }
      ]
    },
    {
      id: 'fada', name: 'Fada madrinha', emoji: '✨', trait: 'Brilho e banhos',
      requests: [
        { id: 'fada-bath', key: 'bath', target: 2, coins: 38, item: 'perfume', qty: 1, affinity: 6, text: 'Dê 2 banhos e ganhe um perfume cheiroso.' }
      ],
      stories: [
        { id: 'fada-varinha', minAffinity: 6, title: 'A varinha emprestada', text: 'A fada deixou a varinha sobre a mesa por uma noite. Seu bichinho olhou, piscou e decidiu que brilhar também é cuidar.' },
        { id: 'fada-lua', minAffinity: 14, title: 'Pó de lua cheia', text: 'Ela guarda pó de lua em pequenos frascos. Só abre quando alguém aprende a acalmar um amigo sem dizer nada.' }
      ],
      gifts: [
        { id: 'fada-gift10', minAffinity: 10, item: 'perfume', qty: 1, coins: 45, text: 'A Fada madrinha deixou um perfume brilhante.' },
        { id: 'fada-gift20', minAffinity: 20, item: 'bubbletea', qty: 2, coins: 70, text: 'A Fada madrinha deixou chá com bolhas na sua bolsa.' }
      ]
    },
    {
      id: 'amigo', name: 'Amigo da escola', emoji: '🧑‍🤝‍🧑', trait: 'Brincadeiras e trocas',
      requests: [
        { id: 'amigo-play', key: 'game', target: 3, coins: 30, item: 'ball', qty: 1, affinity: 6, text: 'Jogue 3 minigames e ganhe uma bola nova.' }
      ],
      stories: [
        { id: 'amigo-recreio', minAffinity: 6, title: 'O recreio mais longo', text: 'Ele jurava que o recreio podia durar para sempre. Um dia, descobriu que bastava convidar alguém para brincar.' },
        { id: 'amigo-caderno', minAffinity: 14, title: 'O caderno de desenhos', text: 'No caderno dele, cada bichinho do grupo tem uma página. A do seu está cheia de estrelas e rabiscos felizes.' }
      ],
      gifts: [
        { id: 'amigo-gift10', minAffinity: 10, item: 'ball', qty: 1, coins: 35, text: 'O Amigo da escola emprestou uma bola nova.' },
        { id: 'amigo-gift20', minAffinity: 20, item: 'yoyo', qty: 1, coins: 55, text: 'O Amigo da escola ensinou um truque de ioiô.' }
      ]
    },
    {
      id: 'capitao', name: 'Capitão Bússola', emoji: '🧭', trait: 'Passeios e descobertas',
      requests: [
        { id: 'capitao-walk', key: 'walk', target: 2, coins: 44, item: 'postcard', qty: 1, affinity: 6, text: 'Faça 2 passeios e ganhe um cartão postal.' }
      ],
      stories: [
        { id: 'capitao-mapa', minAffinity: 6, title: 'O mapa com rugas', text: 'O mapa do capitão tem uma mancha de chá no lugar onde deveria estar o norte. Ele diz que é ali que as melhores histórias começam.' },
        { id: 'capitao-farol', minAffinity: 14, title: 'A luz do farol', text: 'Ele já viu o farol acender centenas de vezes, mas nunca viu duas noites iguais. Guarda cada uma num cartão diferente.' }
      ],
      gifts: [
        { id: 'capitao-gift10', minAffinity: 10, item: 'postcard', qty: 2, coins: 50, text: 'O Capitão Bússola trouxe cartões postais da viagem.' },
        { id: 'capitao-gift20', minAffinity: 20, item: 'compass', qty: 1, coins: 75, text: 'O Capitão Bússola presenteou você com uma bússola.' }
      ]
    }
  ];

  var EVENTS = [
    { id: 'feira', name: 'Feira de comidas', emoji: '🍎', desc: 'Comidas recuperam +25% de fome.', effect: { food: 1.25 }, weight: 10 },
    { id: 'chuva', name: 'Dia chuvoso', emoji: '🌧️', desc: 'A higiene cai 30% mais rápido e batalhas causam 15% menos dano.', effect: { hygiene: 1.3, battle: 0.85 }, weight: 15 },
    { id: 'festival', name: 'Festival de jogos', emoji: '🎪', desc: 'Minigames pagam +25% de moedas.', effect: { coins: 1.25 }, weight: 10 },
    { id: 'lua', name: 'Lua cheia', emoji: '🌕', desc: 'Dormir recupera 30% mais energia.', effect: { sleep: 1.3 }, weight: 10 },
    { id: 'neve', name: 'Dia nevado', emoji: '❄️', desc: 'A energia cai 30% mais rápido e passeios rendem 25% menos.', effect: { energy: 1.3, walk: 0.75 }, weight: 10 },
    { id: 'ensolarado', name: 'Dia ensolarado', emoji: '☀️', desc: 'Felicidade e energia duram mais.', effect: { happiness: 0.92, energy: 0.92 }, weight: 15 },
    { id: 'ventoso', name: 'Dia ventoso', emoji: '💨', desc: 'Higiene cai mais devagar e minigames pagam +10%.', effect: { hygiene: 0.85, coins: 1.1 }, weight: 10 },
    { id: 'nevoa', name: 'Dia de nevoa', emoji: '🌫️', desc: 'Passeios rendem 25% menos e batalhas são mais difíceis.', effect: { walk: 0.75, battle: 1.2 }, weight: 5 },
    { id: 'tempestade', name: 'Tempestade', emoji: '⛈️', desc: 'Energia cai mais rápido e batalhas causam +25% mais dano.', effect: { energy: 1.3, battle: 0.85 }, weight: 5 },
    { id: 'nublado', name: 'Dia nublado', emoji: '☁️', desc: 'Sono mais tranquilo e fome cai mais devagar.', effect: { sleep: 1.2, hunger: 0.9 }, weight: 5 },
    { id: 'arcoiris', name: 'Arco-íris', emoji: '🌈', desc: 'Sorte dupla: moedas +20% e felicidade +20%.', effect: { coins: 1.2, happiness: 1.2 }, weight: 5 }
  ];

  var NATAL_EVENT = { id: 'natal', name: 'Natal', emoji: '🎄', desc: 'Chapéu de natal nos bichinhos e companheiros. Dura até 25/12.', effect: {} };
  var ANO_NOVO_EVENT = { id: 'ano_novo', name: 'Ano Novo', emoji: '🎆', desc: 'Semana do ano novo: moedas em dobro e brilho no ar.', effect: { coins: 1.5 } };
  var RENOVACAO_EVENT = { id: 'renovacao', name: 'Semana da Renovação', emoji: '🌱', desc: 'Semana de recomeços: felicidade cai mais devagar e há visitantes especiais.', effect: { happiness: 0.85 } };
  var CARNAVAL_EVENT = { id: 'carnaval', name: 'Carnaval', emoji: '🎭', desc: 'Semana do Carnaval: confetes no ar e minigames pagam +50% de moedas.', effect: { coins: 1.5 } };
  var PASCOA_EVENT = { id: 'pascoa', name: 'Páscoa', emoji: '🐰', desc: 'Ovos de chocolate dão +50% de fome e felicidade.', effect: { food: 1.5, happiness: 1.5 } };
  var HALLOWEEN_EVENT = { id: 'halloween', name: 'Halloween', emoji: '🎃', desc: 'Doces dão +50% de felicidade e batalhas causam 25% mais dano.', effect: { happiness: 1.5, battle: 1.25 } };

  function isChristmas(date) {
    var d = date || new Date();
    return d.getMonth() === 11 && d.getDate() >= 1 && d.getDate() < 25;
  }

  function isChristmasDay(date) {
    var d = date || new Date();
    return d.getMonth() === 11 && d.getDate() === 25;
  }

  function isNewYearWeek(date) {
    var d = date || new Date();
    // 26/12 até 1º/01 (semana do ano novo)
    return (d.getMonth() === 11 && d.getDate() >= 26) || (d.getMonth() === 0 && d.getDate() <= 1);
  }

  // Semana da Renovação: 2 a 8 de janeiro (recomeço do ano, depois do Réveillon)
  function isRenewalWeek(date) {
    var d = date || new Date();
    return d.getMonth() === 0 && d.getDate() >= 2 && d.getDate() <= 8;
  }

  // Réveillon: véspera de ano novo (31/12)
  function isNewYearEve(date) {
    var d = date || new Date();
    return d.getMonth() === 11 && d.getDate() === 31;
  }

  // Janela da festa: da noite do dia 31 (a partir das 18h) até as 2h do dia 1º.
  // É quando os bichinhos se reúnem no display para assistir aos fogos juntos.
  function isNewYearPartyWindow(date) {
    var d = date || new Date();
    var m = d.getMonth();
    var day = d.getDate();
    var h = d.getHours();
    if (m === 11 && day === 31 && h >= 18) return true;
    if (m === 0 && day === 1 && h < 2) return true;
    return false;
  }

  // Calcula a data da Páscoa (algoritmo de Meeus/Jones/Butcher)
  function easterDate(year) {
    var a = year % 19;
    var b = Math.floor(year / 100);
    var c = year % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function isEaster(date) {
    var d = date || new Date();
    var easter = easterDate(d.getFullYear());
    return d.getDate() === easter.getDate() && d.getMonth() === easter.getMonth() && d.getFullYear() === easter.getFullYear();
  }

  // Terça-feira de Carnaval: 47 dias antes da Páscoa
  function carnivalDate(date) {
    var d = date || new Date();
    var easter = easterDate(d.getFullYear());
    var carnival = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate());
    carnival.setDate(carnival.getDate() - 47);
    return carnival;
  }

  function isCarnival(date) {
    var d = date || new Date();
    var carnival = carnivalDate(d);
    return d.getDate() === carnival.getDate() && d.getMonth() === carnival.getMonth() && d.getFullYear() === carnival.getFullYear();
  }

  // Semana do Carnaval: 7 dias até a terça-feira de Carnaval (inclusive)
  function isCarnivalWeek(date) {
    var d = date || new Date();
    var index = dayIndex(d);
    var carnivalIndex = dayIndex(carnivalDate(d));
    return index >= carnivalIndex - 6 && index <= carnivalIndex;
  }

  function isHalloween(date) {
    var d = date || new Date();
    return d.getMonth() === 9 && d.getDate() === 31; // outubro
  }

  // Gerador de número aleatório determinístico por seed (mantém o mesmo clima no mesmo dia)
  function seededRandom(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  // Seleciona um evento baseado em pesos, usando o dia como seed para ser consistente
  function weightedRandomEvent(items, seed) {
    var totalWeight = 0;
    items.forEach(function (item) { totalWeight += item.weight || 1; });
    var random = seededRandom(seed) * totalWeight;
    var current = 0;
    for (var i = 0; i < items.length; i++) {
      current += items[i].weight || 1;
      if (random < current) return items[i];
    }
    return items[items.length - 1];
  }

  function dayIndex(date) {
    var value = date || new Date();
    return Math.floor(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / 86400000);
  }

  var CHECKIN_ITEMS = ['apple', 'carrot', 'milk', 'soap', 'brush', 'bandage', 'ball', 'musicbox', 'cookie', 'energy'];

  function checkinItemForDay(date) {
    return CHECKIN_ITEMS[dayIndex(date) % CHECKIN_ITEMS.length];
  }

  function questsForDay(date) {
    var index = dayIndex(date);
    var event = eventForDay(date);
    var weather = WEATHER_QUESTS[event.id];
    var pool;
    var templates;
    if (weather) {
      pool = QUESTS.filter(function (quest) { return quest.key !== weather.key; });
      templates = [weather, pool[index % pool.length], pool[(index + 3) % pool.length]];
    } else {
      pool = QUESTS;
      templates = [pool[index % pool.length], pool[(index + 3) % pool.length], pool[(index + 7) % pool.length]];
    }
    return templates.map(function (template) {
      return {
        id: template.id + '-' + index,
        key: template.key,
        target: template.target,
        reward: template.reward,
        emoji: template.emoji,
        name: template.name,
        weather: weather ? event.id : null,
        progress: 0,
        claimed: false
      };
    });
  }

  function weekKey(date) {
    var value = date || new Date();
    var monday = new Date(value.getFullYear(), value.getMonth(), value.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return monday.getFullYear() + '-' + String(monday.getMonth() + 1).padStart(2, '0') + '-' + String(monday.getDate()).padStart(2, '0');
  }

  function questsForWeek(date) {
    var key = weekKey(date);
    var index = Math.floor(dayIndex(new Date(key + 'T12:00:00')) / 7);
    return [0, 1, 2].map(function (offset) {
      var template = WEEKLY_QUESTS[(index + offset * 3 + Math.floor(index / 5)) % WEEKLY_QUESTS.length];
      return {
        id: template.id + '-' + key,
        key: template.key,
        target: template.target,
        reward: template.reward,
        emoji: template.emoji,
        name: template.name,
        progress: 0,
        claimed: false
      };
    });
  }

  function eventForDay(date) {
    var d = date || new Date();
    // Respeita mock injetado via TamaData.eventForDay (útil em testes)
    var injected = global.TamaData && global.TamaData.eventForDay;
    if (injected && injected !== eventForDay) {
      return injected(d);
    }
    if (isChristmas(d) || isChristmasDay(d)) return NATAL_EVENT;
    if (isNewYearWeek(d)) return ANO_NOVO_EVENT;
    if (isRenewalWeek(d)) return RENOVACAO_EVENT;
    if (isCarnivalWeek(d)) return CARNAVAL_EVENT;
    if (isEaster(d)) return PASCOA_EVENT;
    if (isHalloween(d)) return HALLOWEEN_EVENT;
    // Seleção aleatória ponderada, consistente por dia
    return weightedRandomEvent(EVENTS, dayIndex(d));
  }

  function fishForDay(date) {
    var weather = eventForDay(date).id;
    var available = FISH.filter(function (fish) { return fish.weather.indexOf(weather) !== -1; });
    return available.length ? available : FISH.slice(0, 1);
  }

  function gameForDay(date) {
    return GAMES[dayIndex(date) % GAMES.length];
  }

  // Jogos disponíveis hoje: os sazonais (santa/fogos) só fora da sua época.
  function gamesForToday(date) {
    var d = date || new Date();
    return GAMES.filter(function (game) {
      if (game.id === 'santa') return isChristmas(d);
      if (game.id === 'fireworks') return isNewYearWeek(d);
      return true;
    });
  }

  var ACHIEVEMENTS = [
    { id: 'first_feed', name: 'Primeira mordida', emoji: '🍎', desc: 'Alimente seu bichinho pela primeira vez.' },
    { id: 'first_play', name: 'Diversão começa', emoji: '🎈', desc: 'Brinque com seu bichinho.' },
    { id: 'first_bath', name: 'Cheiroso!', emoji: '🛁', desc: 'Dê o primeiro banho.' },
    { id: 'feeds_25', name: 'Bem alimentado', emoji: '🍽️', desc: 'Alimente 25 vezes.' },
    { id: 'feeds_100', name: 'Mestre da cozinha', emoji: '👨‍🍳', desc: 'Alimente 100 vezes.' },
    { id: 'games_10', name: 'Campeão', emoji: '🏆', desc: 'Jogue 10 minigames.' },
    { id: 'games_50', name: 'Lenda dos minigames', emoji: '🥇', desc: 'Jogue 50 minigames.' },
    { id: 'level_5', name: 'Crescendo', emoji: '⭐', desc: 'Alcance o nível 5.' },
    { id: 'level_10', name: 'Experiente', emoji: '🌟', desc: 'Alcance o nível 10.' },
    { id: 'stage_adult', name: 'Maturidade', emoji: '🎓', desc: 'Cuidados até a fase adulta.' },
    { id: 'stage_elder', name: 'Sabedoria', emoji: '🕊️', desc: 'Cuidados até a fase idosa.' },
    { id: 'rich', name: 'Coin stack', emoji: '💰', desc: 'Tenha 1000 moedas de uma vez.' },
    { id: 'perfect', name: 'Cuidado perfeito', emoji: '💯', desc: 'Deixe todos os stats acima de 90.' },
    { id: 'revive', name: 'Segunda chance', emoji: '✨', desc: 'Reanime um bichinho crítico.' },
    { id: 'collector', name: 'Colecionador', emoji: '🐾', desc: 'Adote todas as espécies.' },
    { id: 'accessory', name: 'Estiloso', emoji: '😎', desc: 'Equipe um acessório.' },
    { id: 'sleep', name: 'Boa noite', emoji: '🌙', desc: 'Deixe seu bichinho dormir.' },
    { id: 'discipline_100', name: 'Muito obediente', emoji: '🎖️', desc: 'Chegue a 100 de disciplina.' },
    { id: 'streak_7', name: 'Sete dias seguidos', emoji: '🔥', desc: 'Volte ao TamaVida por 7 dias seguidos.' },
    { id: 'crafter', name: 'Mãos de fada', emoji: '🛠️', desc: 'Crie seu primeiro item na oficina.' },
    { id: 'birthday', name: 'Feliz aniversário!', emoji: '🎂', desc: 'Celebre o aniversário do seu bichinho.' },
    { id: 'focus_5', name: 'Mente focada', emoji: '🧠', desc: 'Conclua 5 sessões de foco.' },
    { id: 'sticker_10', name: 'Álbum crescendo', emoji: '📔', desc: 'Colecione 10 figurinhas.' },
    { id: 'deals_5', name: 'Caçador de ofertas', emoji: '🏷️', desc: 'Compre 5 itens em ofertas do dia.' },
    { id: 'moment_5', name: 'Memórias felizes', emoji: '📸', desc: 'Registre 5 momentos no diário ilustrado.' },
    { id: 'walk_5', name: 'Passeio longo', emoji: '🌳', desc: 'Vá passear 5 vezes.' },
    { id: 'battle_10', name: 'Aventureiro', emoji: '⚔️', desc: 'Enfrente 10 batalhas.' },
    { id: 'boss', name: 'Campeão do reino', emoji: '🗿', desc: 'Derrote o golem de pedra.' },
    { id: 'path_chosen', name: 'Destino traçado', emoji: '🌟', desc: 'Escolha o caminho do seu bichinho na fase adulta.' },
    { id: 'visitor_1', name: 'Boa visita', emoji: '🎁', desc: 'Receba a visita de um amigo.' },
    { id: 'fish_10', name: 'Pescador', emoji: '🎣', desc: 'Pesque 10 peixes.' },
    { id: 'checkin_7', name: 'Sete presentes', emoji: '🎁', desc: 'Faça check-in por 7 dias.' },
    { id: 'harvest_10', name: 'Horta produtiva', emoji: '🌾', desc: 'Colha 10 vezes na horta.' },
    { id: 'visitor_3', name: 'Casa cheia', emoji: '🏡', desc: 'Receba 3 visitas de amigos.' },
    { id: 'santa_visit', name: 'Visita do Papai Noel', emoji: '🎅', desc: 'Receba a visita do Papai Noel no dia de Natal.' },
    { id: 'walks_10', name: 'Explorador', emoji: '🧭', desc: 'Vá passear 10 vezes.' },
    { id: 'friend_3', name: 'Círculo de amigos', emoji: '🤝', desc: 'Receba 3 companheiros diferentes.' },
    { id: 'request_5', name: 'Amigo confiável', emoji: '✅', desc: 'Conclua 5 pedidos de companheiros.' },
    { id: 'story_3', name: 'Histórias compartilhadas', emoji: '📖', desc: 'Desbloqueie 3 histórias de amizade.' },
    { id: 'espumante', name: 'Brinde de Ano Novo', emoji: '🍾', desc: 'Beba um Espumante na semana do Ano Novo.' },
    { id: 'carnaval_hat', name: 'Folião', emoji: '🎭', desc: 'Use o acessório Confete no Carnaval.' },
    { id: 'easter_egg', name: 'Caça ao Ovo', emoji: '🍫', desc: 'Coma um Ovo de Chocolate na Páscoa.' },
    { id: 'halloween_treat', name: 'Doces ou Travessuras', emoji: '🎃', desc: 'Coma uma Abóbora ou Doce no Halloween.' },
    { id: 'renovacao', name: 'Recomeço', emoji: '🌱', desc: 'Faça check-in durante a Semana da Renovação.' },
    { id: 'generation_2', name: 'Segunda Geração', emoji: '👶', desc: 'Crie um filho(a) do seu bichinho.' },
    { id: 'generation_5', name: 'Família Grande', emoji: '👨‍👩‍👧‍👦', desc: 'Alcance 5 gerações de bichinhos.' },
    { id: 'generation_10', name: 'Dinastia', emoji: '👑', desc: 'Alcance 10 gerações de bichinhos.' },
    { id: 'title_foliao', name: 'Folião', emoji: '🎭', desc: 'Use o acessório Confete no Carnaval. Título: Folião.' },
    { id: 'title_ano_novo', name: 'Ano Novo', emoji: '🍾', desc: 'Beba Espumante na semana do Ano Novo. Título: Ano Novo.' },
    { id: 'title_pascoa', name: 'Coelhinho', emoji: '🐰', desc: 'Coma um Ovo de Chocolate na Páscoa. Título: Coelhinho.' },
    { id: 'title_halloween', name: 'Assustador', emoji: '🎃', desc: 'Coma uma Abóbora ou Doce no Halloween. Título: Assustador.' },
    { id: 'title_renovacao', name: 'Renovado', emoji: '🌱', desc: 'Faça check-in na Semana da Renovação. Título: Renovado.' },
    { id: 'title_sabio', name: 'Sábio', emoji: '🧙‍♂️', desc: 'Alcance o nível 10 com seu bichinho. Título: Sábio.' },
    { id: 'title_colecionador', name: 'Colecionador', emoji: '🐾', desc: 'Adote todas as espécies. Título: Colecionador.' },
    { id: 'title_perfeito', name: 'Perfeito', emoji: '💯', desc: 'Deixe todos os stats acima de 90. Título: Perfeito.' }
  ];

  var MOODS = [
    { id: 'happy', label: 'Feliz', emoji: '😄', min: 80 },
    { id: 'ok', label: 'Bem', emoji: '🙂', min: 60 },
    { id: 'meh', label: 'Mais ou menos', emoji: '😐', min: 40 },
    { id: 'sad', label: 'Triste', emoji: '🙁', min: 20 },
    { id: 'bad', label: 'Muito triste', emoji: '😢', min: 0 }
  ];

  var GAMES = [
    { id: 'catch', name: 'Pega comida', emoji: '🍕', desc: 'Clique nas comidas antes que caiam.', color: '#ffb86b' },
    { id: 'tap', name: 'Tap Tap', emoji: '💥', desc: 'Toque nos corações que aparecem.', color: '#ff7ba9' },
    { id: 'memory', name: 'Memória', emoji: '🧠', desc: 'Repita a sequência de cores.', color: '#8b7bff' },
    { id: 'fish', name: 'Pesca do clima', emoji: '🎣', desc: 'Pesque peixes que aparecem conforme o tempo.', color: '#6cc6ff' },
    { id: 'quiz', name: 'Quiz do cuidado', emoji: '🧠', desc: 'Responda perguntas rápidas sobre cuidados.', color: '#a78bfa' },
    { id: 'bubble', name: 'Bolhas em ordem', emoji: '🫧', desc: 'Estoure as bolhas na sequência certa.', color: '#67e8f9' },
    { id: 'team', name: 'Missão em equipe', emoji: '🤝', desc: 'Jogue junto com um companheiro e ganhe afinidade.', color: '#5ce0a8' },
    { id: 'santa', name: 'Pegue o presente', emoji: '🎁', desc: 'Pegue os presentes que caem do céu antes que o tempo acabe.', color: '#ff7ba9' },
    { id: 'fireworks', name: 'Estourar fogos', emoji: '🎆', desc: 'Estoure os fogos antes que explodam no ar.', color: '#ffd700' }
  ];

  var SPEED_LABELS = { 1: 'Normal', 3: 'Rápida', 10: 'Turbo' };
  var NARRATION_RATE_LABELS = { 0.75: 'Lenta', 1: 'Normal', 1.25: 'Rápida', 1.5: 'Bem rápida' };

  var CONTRAST_LABELS = { normal: 'Padrão', high: 'Alto contraste', max: 'Contraste máximo' };
  var FONT_LABELS = { normal: 'Normal', large: 'Ampliada' };
  var LANGUAGE_LABELS = { pt: 'Português', en: 'English' };
  var PALETTE_LABELS = { classic: 'Clássica', candy: 'Doce', forest: 'Floresta', ocean: 'Oceano', sunset: 'Pôr do sol' };
  var SHORTCUT_LABELS = { Space: 'Espaço', KeyC: 'C', KeyJ: 'J', KeyG: 'G', KeyH: 'H', KeyF: 'F', Slash: '? (barra)' };
  var SHORTCUT_OPTIONS = [
    { key: 'feed', label: 'Fazer carinho', default: 'Space' },
    { key: 'shop', label: 'Abrir loja', default: 'KeyC' },
    { key: 'games', label: 'Minigame aleatório', default: 'KeyJ' },
    { key: 'help', label: 'Abrir ajuda', default: 'Slash' }
  ];

  var TUTORIAL = [
    { emoji: '👋', title: 'Bem-vindo ao TamaVida!', text: 'Seu bichinho nasceu de um ovo. Cuide dele para vê-lo crescer e evoluir.' },
    { emoji: '🍎', title: 'Alimente', text: 'Use Alimentar para abrir a bolsa. Comida recupera a fome, mas suja um pouco.' },
    { emoji: '🎮', title: 'Brinque', text: 'Minigames dão moedas, XP e diversão. Dá para jogar com o teclado também.' },
    { emoji: '💊', title: 'Cuide da saúde', text: 'Banho e remédio evitam doenças. Fique de olho nos alertas e nas missões diárias.' },
    { emoji: '🔥', title: 'Volte todo dia', text: 'Cada dia seguido aumenta sua sequência e rende moedas extras. Bons cuidados!' }
  ];

  var RECIPES = [
    { id: 'cake', name: 'Bolo caseiro', emoji: '🍰', ingredients: { apple: 2, carrot: 1 }, result: 'cake', amount: 1, xp: 10, desc: 'Um bolo fofo para comemorar.' },
    { id: 'bandage', name: 'Bandagem', emoji: '🩹', ingredients: { soap: 1, brush: 1 }, result: 'bandage', amount: 1, xp: 8, desc: 'Cura doenças e limpa o pelo.' },
    { id: 'perfume', name: 'Perfume', emoji: '🌸', ingredients: { soap: 1, apple: 1, milk: 1 }, result: 'perfume', amount: 1, xp: 12, desc: 'Higiene e humor em um frasco.' },
    { id: 'rug', name: 'Tapete feliz', emoji: '🧶', ingredients: { ball: 1, brush: 2 }, result: 'rug', amount: 1, xp: 14, desc: 'Decora o quarto com estilo.' },
    { id: 'musicbox', name: 'Caixa de música', emoji: '🎵', ingredients: { ball: 1, piano: 1 }, result: 'musicbox', amount: 1, xp: 18, desc: 'Une brincadeira e música.' },
    { id: 'elixir', name: 'Elixir da vida', emoji: '🧪', ingredients: { medicine: 1, milk: 2, energy: 1 }, result: 'elixir', amount: 1, xp: 30, desc: 'Reanima um bichinho crítico.' },
    { id: 'bubbleRecipe', name: 'Chá com bolhas', emoji: '🧋', ingredients: { milk: 1, juice: 1, cookie: 1 }, result: 'bubbletea', amount: 2, xp: 16, desc: 'Um refresco doce feito em casa.' },
    { id: 'kiteRecipe', name: 'Pipeta colorida', emoji: '🪁', ingredients: { ball: 1, brush: 1, carrot: 1 }, result: 'kite', amount: 1, xp: 14, desc: 'Junta papel, linha e muita diversão.' },
    { id: 'melonRecipe', name: 'Salada de melão', emoji: '🍈', ingredients: { apple: 1, milk: 1, carrot: 1 }, result: 'melon', amount: 2, xp: 18, desc: 'Um lanche fresco feito com a horta.' },
    { id: 'bowRecipe', name: 'Laço artesanal', emoji: '🎀', ingredients: { ball: 1, brush: 1, cookie: 1 }, result: 'bow', amount: 1, xp: 16, desc: 'Um enfeite novo para o bichinho.' },
    { id: 'vitaminRecipe', name: 'Vitamina caseira', emoji: '🍊', ingredients: { apple: 1, milk: 1, carrot: 1 }, result: 'vitamin', amount: 2, xp: 14, desc: 'Um reforço de saúde feito na oficina.' },
    { id: 'bambooRecipe', name: 'Salada de bambu', emoji: '🎋', ingredients: { carrot: 2, melon: 1 }, result: 'bamboo', amount: 2, xp: 17, desc: 'Fresquinha e cheia de energia.' },
    { id: 'bellRecipe', name: 'Sininho artesanal', emoji: '🔔', ingredients: { musicbox: 1, bow: 1, cookie: 1 }, result: 'bell', amount: 1, xp: 18, desc: 'Música e festa em um só acessório.' },
    { id: 'shellRecipe', name: 'Concha polida', emoji: '🐚', ingredients: { soap: 2, brush: 1, melon: 1 }, result: 'shell', amount: 1, xp: 20, desc: 'Uma lembrança do mar para o quarto.' }
  ];

  var BATTLE_HEALS = { medicine: 35, bandage: 25, milk: 20, apple: 14, vitamin: 22 };

  var BUFFS = {
    soup: { name: 'Sopa da horta', emoji: '🍲', minutes: 30, desc: 'A fome diminui 25% mais devagar.' },
    juice: { name: 'Suco energético', emoji: '🧃', minutes: 30, desc: 'A energia diminui 25% mais devagar.' },
    luck: { name: 'Torta da sorte', emoji: '🥧', minutes: 20, desc: 'Minigames rendem 25% mais moedas.' },
    tea: { name: 'Chá brilhante', emoji: '🍵', minutes: 20, desc: 'Todas as atividades rendem 25% mais XP.' },
    sorbet: { name: 'Sorbete refrescante', emoji: '🍧', minutes: 25, desc: 'Fome e humor diminuem 25% mais devagar.' }
  };

  var DISHES = [
    { id: 'soup', name: 'Sopa da horta', emoji: '🍲', ingredients: { carrot: 2, milk: 1 }, result: 'soup', amount: 2, xp: 14, desc: 'Fome lenta por 30 min.' },
    { id: 'juice', name: 'Suco energético', emoji: '🧃', ingredients: { apple: 2, energy: 1 }, result: 'juice', amount: 2, xp: 14, desc: 'Energia lenta por 30 min.' },
    { id: 'luckpie', name: 'Torta da sorte', emoji: '🥧', ingredients: { milk: 1, apple: 1, cake: 1 }, result: 'luckpie', amount: 1, xp: 18, desc: 'Mais moedas em jogos por 20 min.' },
    { id: 'shineTea', name: 'Chá brilhante', emoji: '🍵', ingredients: { carrot: 1, milk: 1, cookie: 1 }, result: 'shineTea', amount: 2, xp: 18, desc: 'Mais XP por 20 min.' },
    { id: 'sorbetDish', name: 'Sorbete de frutas', emoji: '🍧', ingredients: { icecream: 1, milk: 1, apple: 1 }, result: 'sorbet', amount: 2, xp: 20, desc: 'Fome e humor lentos por 25 min.' }
  ];

  var TRADES = [
    { id: 'tradeCarrot', name: 'Cesta de cenouras', emoji: '🥕', dust: 2, duplicates: 2, result: 'carrot', amount: 5, desc: 'Ótimo para plantar e cozinhar.' },
    { id: 'tradeEnergy', name: 'Kit energético', emoji: '⚡', dust: 3, duplicates: 2, result: 'energy', amount: 2, desc: 'Recupera energia para novas aventuras.' },
    { id: 'tradeCake', name: 'Festa em caixa', emoji: '🍰', dust: 4, duplicates: 3, result: 'cake', amount: 2, desc: 'Dois bolos para comemorar.' },
    { id: 'tradeElixir', name: 'Reserva de emergência', emoji: '🧪', dust: 8, duplicates: 6, result: 'elixir', amount: 1, desc: 'Um elixir para salvar um bichinho crítico.' },
    { id: 'tradeBow', name: 'Enfeite de festa', emoji: '🎀', dust: 5, duplicates: 4, result: 'bow', amount: 1, desc: 'Um laço novo para enfeitar o bichinho.' }
  ];

  var FISH = [
    { id: 'silver', name: 'Peixe prateado', emoji: '🐟', itemId: 'fish', weather: ['feira', 'lua', 'calmo', 'festival'] },
    { id: 'tropical', name: 'Peixe tropical', emoji: '🐠', itemId: 'tropicalfish', weather: ['feira', 'festival', 'lua'] },
    { id: 'puffer', name: 'Baiacu', emoji: '🐡', itemId: 'pufferfish', weather: ['chuva', 'neve'] }
  ];

  var WALKS = [
    { id: 'park', name: 'Parque', emoji: '🌳', desc: 'Um passeio tranquilo, cheio de folhas e borboletas.', cost: 8, minLevel: 1, coins: [4, 10], xp: [4, 9], loot: ['apple', 'ball'], hint: 'Fácil • 8 ⚡', perkText: '🌈 +6 de felicidade', perk: { effects: [{ stat: 'happiness', value: 6 }] } },
    { id: 'forest', name: 'Floresta', emoji: '🌲', desc: 'Trilhas sombrias com cogumelos e surpresas.', cost: 12, minLevel: 3, coins: [8, 16], xp: [8, 14], loot: ['milk', 'carrot', 'soap'], hint: 'Médio • 12 ⚡', perkText: '🥾 +7 de disciplina', perk: { effects: [{ stat: 'discipline', value: 7 }] } },
    { id: 'beach', name: 'Praia', emoji: '🏖️', desc: 'Areia, conchas e um mergulho revigorante.', cost: 16, minLevel: 5, coins: [12, 22], xp: [12, 20], loot: ['sushi', 'cake', 'perfume'], hint: 'Médio • 16 ⚡', perkText: '🌊 banho de mar: +12 higiene', perk: { effects: [{ stat: 'hygiene', value: 12 }], clean: true } },
    { id: 'city', name: 'Cidade', emoji: '🏙️', desc: 'Vitrines, praças e o cheiro de padaria.', cost: 20, minLevel: 8, coins: [18, 30], xp: [18, 28], loot: ['cake', 'piano', 'musicbox'], hint: 'Difícil • 20 ⚡', perkText: '💰 +30% de moedas', perk: { coins: 0.3 } },
    { id: 'botanic', name: 'Jardim botânico', emoji: '🌷', desc: 'Estufas, borboletas e um cheiro de terra molhada.', cost: 18, minLevel: 6, coins: [14, 24], xp: [14, 22], loot: ['melon', 'icecream', 'towel'], hint: 'Médio • 18 ⚡', perkText: '🌿 +10 de saúde', perk: { effects: [{ stat: 'health', value: 10 }] } },
    { id: 'mountain', name: 'Montanha', emoji: '🏔️', desc: 'Ar puro, trilhas íngremes e vistas que valem o esforço.', cost: 24, minLevel: 10, coins: [22, 36], xp: [22, 34], loot: ['bamboo', 'compass', 'bell'], hint: 'Difícil • 24 ⚡', perkText: '🏔️ +10 disciplina, +6 ⚡ de gasto', perk: { effects: [{ stat: 'discipline', value: 10 }], energy: 6 } },
    { id: 'river', name: 'Rio sereno', emoji: '🏞️', desc: 'Água corrente, pedras lisas e frutas do bosque.', cost: 14, minLevel: 4, coins: [12, 20], xp: [10, 16], loot: ['berry', 'fish'], hint: 'Médio • 14 ⚡', perkText: '💧 +8 de energia (descanso)', perk: { effects: [{ stat: 'energy', value: 8 }] } },
    { id: 'lighthouse', name: 'Farol da praia', emoji: '🗼', desc: 'Uma subida até a luz que brilha sobre o mar.', cost: 26, minLevel: 9, coins: [28, 44], xp: [24, 36], loot: ['postcard', 'shell', 'sushi'], hint: 'Difícil • 26 ⚡', perkText: '🌙 +35% de moedas à noite', perk: { nightCoins: 0.35 } }
  ];

  var ENEMIES = [
    { id: 'slime', name: 'Slime', emoji: '🟢', desc: 'Gelatinoso e atrapalhado, mas persistente.', hp: 18, atk: 4, def: 1, coins: 8, xp: 8, minLevel: 1, loot: 'apple' },
    { id: 'rato', name: 'Rato fominha', emoji: '🐀', desc: 'Rápido e faminto. Cuidado com a mordida!', hp: 26, atk: 6, def: 2, coins: 12, xp: 12, minLevel: 3, loot: 'carrot' },
    { id: 'morcego', name: 'Morcego', emoji: '🦇', desc: 'Ataca no escuro e desvia com facilidade.', hp: 34, atk: 8, def: 3, coins: 17, xp: 17, minLevel: 5, loot: 'medicine' },
    { id: 'raposinha', name: 'Raposa travessa', emoji: '🦊', desc: 'Rápida e esperta. Tenta roubar seu laço!', hp: 40, atk: 9, def: 4, coins: 22, xp: 22, minLevel: 6, loot: 'bow' },
    { id: 'golem', name: 'Golem de pedra', emoji: '🗿', desc: 'Lento, mas muito resistente. O chefe da floresta!', hp: 48, atk: 11, def: 5, coins: 28, xp: 30, minLevel: 8, loot: 'elixir', boss: true },
    { id: 'lobo', name: 'Lobo da montanha', emoji: '🐺', desc: 'Ágil e teimoso. Guarda as trilhas mais altas.', hp: 56, atk: 13, def: 6, coins: 36, xp: 38, minLevel: 10, loot: 'compass' }
  ];

  function stickerKey(speciesId, stageIndex) {
    return speciesId + ':' + stageIndex;
  }

  var STAGE_STICKER_EMOJIS = ['🥚', '🐣', '🐾', '🌟', '👑', '🕊️'];

  var STICKERS = [];
  SPECIES.forEach(function (species) {
    STAGES.forEach(function (stage, index) {
      STICKERS.push({
        id: stickerKey(species.id, index),
        speciesId: species.id,
        stageIndex: index,
        name: species.name + ' ' + stage.name,
        emoji: species.emoji,
        stageEmoji: STAGE_STICKER_EMOJIS[index],
        stageName: stage.name,
        rare: index >= STAGES.length - 2
      });
    });
  });

  function dealsForDay(date) {
    var d = date || new Date();
    if (isChristmas(d)) {
      return [
        { itemId: 'panettone', discount: 50, price: Math.max(1, Math.ceil(90 * 0.5)), stock: 5 },
        { itemId: 'cake', discount: 40, price: Math.max(1, Math.ceil(72 * 0.6)), stock: 3 },
        { itemId: 'milk', discount: 30, price: Math.max(1, Math.ceil(38 * 0.7)), stock: 8 }
      ];
    }
    var index = dayIndex(date);
    if (isNewYearWeek(d)) {
      return [
        { itemId: 'champagne', discount: 40, price: Math.max(1, Math.ceil(120 * 0.6)), stock: 5 },
        { itemId: 'panettone', discount: 30, price: Math.max(1, Math.ceil(90 * 0.7)), stock: 5 },
        { itemId: 'cake', discount: 35, price: Math.max(1, Math.ceil(72 * 0.65)), stock: 4 }
      ];
    }
    if (isRenewalWeek(d)) {
      return [
        { itemId: 'milk', discount: 35, price: Math.max(1, Math.ceil(38 * 0.65)), stock: 6 },
        { itemId: 'carrot', discount: 30, price: Math.max(1, Math.ceil(18 * 0.7)), stock: 8 },
        { itemId: 'energy', discount: 25, price: Math.max(1, Math.ceil(65 * 0.75)), stock: 4 }
      ];
    }
    if (isCarnivalWeek(d)) {
      return [
        { itemId: 'confete', discount: 50, price: Math.max(1, Math.ceil(100 * 0.5)), stock: 5 },
        { itemId: 'champagne', discount: 30, price: Math.max(1, Math.ceil(120 * 0.7)), stock: 4 },
        { itemId: 'cookie', discount: 40, price: Math.max(1, Math.ceil(28 * 0.6)), stock: 8 }
      ];
    }
    if (isEaster(d)) {
      return [
        { itemId: 'ovo_chocolate', discount: 40, price: Math.max(1, Math.ceil(70 * 0.6)), stock: 5 },
        { itemId: 'carrot', discount: 30, price: Math.max(1, Math.ceil(18 * 0.7)), stock: 8 },
        { itemId: 'milk', discount: 35, price: Math.max(1, Math.ceil(38 * 0.65)), stock: 6 }
      ];
    }
    if (isHalloween(d)) {
      return [
        { itemId: 'abobora', discount: 40, price: Math.max(1, Math.ceil(60 * 0.6)), stock: 5 },
        { itemId: 'cookie', discount: 35, price: Math.max(1, Math.ceil(28 * 0.65)), stock: 6 },
        { itemId: 'candy', discount: 30, price: Math.max(1, Math.ceil(22 * 0.7)), stock: 8 }
      ];
    }
    return [0, 1, 2].map(function (offset) {
      var item = ITEMS[(index * 3 + offset * 7 + Math.floor(index / 5)) % ITEMS.length];
      var discount = [20, 30, 40][(index + offset) % 3];
      return {
        itemId: item.id,
        discount: discount,
        price: Math.max(1, Math.ceil(item.price * (100 - discount) / 100)),
        stock: 5
      };
    });
  }

  var CHANGES = [
    {
      version: 'v59',
      title: 'Semana da Renovação, Semana do Carnaval e correções',
      items: [
        'Nova Semana da Renovação (2 a 8 de janeiro): felicidade cai mais devagar, visitante especial, ofertas de hábitos saudáveis e a conquista Recomeço ao fazer check-in.',
        'O Carnaval agora dura a semana inteira: 7 dias até a terça-feira de Carnaval, com confetes no ar, minigames +50% de moedas, ofertas especiais e a conquista Folião ao equipar o acessório Confete.',
        'Efeitos sazonais finalmente visíveis: fogos, confetes, ovos, abóboras e climas eram renderizados numa camada invisível (opacidade zero) e agora aparecem na tela.',
        'Itens usados não voltam mais ao inventário após recarregar o jogo — acabou o elixir e o remédio infinito.',
        'Itens especiais de preço zero (como o Chapéu de Natal) não podem ser comprados nem vendidos; o loop de moedas foi fechado.',
        'Bichinhos novos com XP zero não sobem para o nível 5/10 indevidamente ao carregar saves antigos.',
        'Minigame fogos de artifício: só pontua o foguete estourado por você; os que sobem sozinhos explodem sem ponto.',
        'Conquistas sazonais corrigidas: Folião, Caça ao Ovo e Doces ou Travessuras (e os títulos correspondentes) agora desbloqueiam de verdade.',
        'Timer de foco, cooldowns e balão de fala continuam atualizando a cada segundo mesmo quando o resto da tela não muda.'
      ]
    },
    {
      version: 'v58',
      title: 'Botão Banho corrigido: só conta itens de banho',
      items: [
        'O botão "Banho" marcava 7 itens no começo do jogo, mas só 1 era de banho de verdade — remédio e elixir (saúde) entravam na conta.',
        'Agora o "Banho" mostra e filtra só itens de higiene (sabão, shampoo, escova, perfume, esponja e toalha).',
        'Novo filtro "🛁 Banho" no inventário; o filtro "Cuidado" continua com todos os itens de cuidado.'
      ]
    },
    {
      version: 'v57',
      title: 'Correção: o fundo não pisca mais preto e branco no celular',
      items: [
        'No celular, o fundo do app podia piscar preto e branco o tempo todo. Corrigido: removido o background-attachment:fixed, que causava esse flicker em navegadores mobile.',
        'Fundo com cor sólida de fallback para evitar qualquer flash branco.'
      ]
    },
    {
      version: 'v56',
      title: 'Correção de vez: a tela não pisca mais nos dias de evento',
      items: [
        'Em dias de chuva, neve, festival, lua cheia ou festa, a mensagem do bichinho não trocava sozinha a cada segundo — e a tela "piscava". Agora o balão de fala fica estável.',
        'As reações quando você alimenta, brinca ou cuida finalmente aparecem (antes a mensagem sazonal as sobrescrevia em 1 segundo).',
        'Mensagem sazonal vira uma por dia, combinando com o evento do dia.'
      ]
    },
    {
      version: 'v55',
      title: 'Acessibilidade, minigames sazonais e downloads mais confiáveis',
      items: [
        'As reações do bichinho (balão de fala) agora são anunciadas para leitores de tela.',
        'O minigame aleatório do atalho só inclui Papai Noel e fogos na época certa (Natal e Réveillon).',
        'Links diretos de alimentação e jogo funcionam de forma mais confiável ao voltar ao app.',
        'Todos os downloads (backup, histórico, cartão e foto) usam um fluxo único e mais robusto.'
      ]
    },
    {
      version: 'v54',
      title: 'Modo foto consertado e ajustes nos minigames',
      items: [
        'O botão "Baixar Foto" do modo foto agora salva a imagem de verdade (antes ele só avisava para usar outro botão).',
        'A foto é gerada por blob, corrigindo a download que não era liberada corretamente em alguns navegadores.',
        'Minigame da pesca: a dica de teclado foi corrigida (as teclas vão de 1 a 9).',
        'Progresso mais enxuto: o histórico de avisos não cresce mais sem limite no armazenamento.'
      ]
    },
    {
      version: 'v53',
      title: 'Alertas de cuidado corrigidos e app mais econômico',
      items: [
        'O painel de cuidados voltou a mostrar os avisos (fome, cansaço, banho, doença) em vez de linhas em branco.',
        'A interface só é redesenhada quando algo muda de verdade: menos piscadas e mais bateria preservada.',
        'Minigames e a lista de bichinhos não roubam mais o foco do teclado enquanto o jogo roda.',
        'Timers pausam com o app em segundo plano, economizando bateria no celular.'
      ]
    },
    {
      version: 'v52',
      title: 'Correção: tela não pisca mais durante o jogo',
      items: [
        'A tela não pisca mais enquanto o jogo roda: a interface só é redesenhada quando algo muda de verdade.',
        'Atualizações em tempo real mais leves e econômicas para a bateria do celular.'
      ]
    },
    {
      version: 'v51',
      title: 'Réveillon: bichinhos assistindo aos fogos juntos',
      items: [
        'Réveillon: na noite do dia 31 (das 18h às 2h do dia 1º), os bichinhos se reúnem no display e assistem aos fogos de artifício juntos.',
        'À meia-noite: fogos na tela, confetes, mensagem de Feliz Ano Novo e uma memória no diário ilustrado.'
      ]
    },
    {
      version: 'v50',
      title: 'Robustez do salvamento e acessibilidade no gráfico',
      items: [
        'Aviso quando o progresso não pode ser salvo (armazenamento do navegador cheio ou bloqueado).',
        'Lembretes de rotina re-agendados ao voltar ao app, corrigindo avisos atrasados no celular.',
        'Gráfico de histórico com rótulo acessível para leitores de tela.'
      ]
    },
    {
      version: 'v49',
      title: 'Correções de confiabilidade, cache e efeitos sazonais',
      items: [
        'Notificações de fundo só avisam quando ativadas nas configurações e o bichinho realmente precisa de cuidados.',
        'Service worker mais resiliente: instalação asset a asset, guarda de conteúdo (nunca serve HTML no lugar de JS) e fallback offline correto.',
        'Corrigidos cinco efeitos sazonais que não apareciam na tela: fogos de artifício, confetes, ovos de Páscoa, abóboras e folhas.',
        'Corrigidos erros ao importar um código de presente e ao compartilhar o código em navegadores sem Web Share API.',
        'Novo Content-Security-Policy, ESLint/Prettier no projeto e testes do módulo de sincronização.'
      ]
    },
    {
      version: 'v48',
      title: 'Natal, Ano Novo e CI com deploy no GitHub Pages',
      items: [
        'Evento de Natal de 1 a 24 de dezembro: chapéu de natal automático nos bichinhos e companheiros, com animação de balanço.',
        'Ofertas especiais de Natal na loja: Panetone -50%, Bolo -40% e Leite -30%.',
        'Novo minigame de Natal: Pegue o presente, pegue os presentes que caem do céu antes que o tempo acabe.',
        'Semana do Ano Novo (26/12 a 1/1): moedas em dobro, ofertas especiais de Espumante e fogos de artifício no ar.',
        'Item Panetone adicionado ao catálogo e traduzido para inglês.',
        'CI com GitHub Actions: roda testes e faz deploy automático para o GitHub Pages a cada push na main.',
        'Visita do Papai Noel no dia 25/12: ele chega ao trono deixando presentes (moedas e panetone) com animação de flocos de neve.',
        'Contador de visitas do Papai Noel: registre quantas vezes ele entregou presentes (estatísticas).',
        'Neve permanente no dia de Natal (25/12): flocos caem o dia todo na tela do pet.',
        'Eventos sazonais rotativos: Carnaval, Páscoa e Halloween com itens, ofertas e efeitos visuais especiais.',
        'Itens Confete, Ovo de Chocolate, Abóbora e Doce adicionados ao catálogo.',
        'Conquista Brinde de Ano Novo: desbloqueie bebendo Espumante na semana do Ano Novo.',
        'Contador de presentes recebidos: veja quantos itens você ganhou de visitantes nas estatísticas.',
        'Música de natal automática: toca "Jingle Bells" durante dezembro (pode ser desligada em Configurações).',
        'Opção de Música de Natal em Configurações → Sons, com ativação/desativação independente.',
        'Climas aleatórios com pesos: Dia ensolarado, Dia ventoso, Dia de nevoa, Tempestade, Dia nublado e Arco-íris.',
        'Novos cenários de quarto: Quarto da praia (decoração com areia, sol e maresia) e Quarto de Natal (árvore, lareira e presente sob a árvore).',
        'Efeitos visuais animados para cada clima: raios de sol, folhas voando, neblina, relâmpagos, nuvens e arco-íris.',
        'Missões diárias específicas para cada clima.',
        'Visitantes temáticos de Ano Novo: durante a semana do Ano Novo (26/12 a 1/1), visitantes especiais trazem espumante, fogos e presentes de celebração.',
        'Minigame Estourar fogos: estoure foguetes antes que explodam para ganhar moedas e XP temáticos.',
        'Contador de presentes por tipo: veja quantas moedas, itens, pó e figurinhas você recebeu de visitantes nas estatísticas.',
        'Som ao salvar backup: o app toca um som discreto quando o backup automático grava a cada 10 minutos.',
        'Alerta de inventário cheio: aviso visual quando você acumula muitos itens na bolsa.',
        'Narração sazonal: seu bichinho comenta eventos especiais (Natal, Ano Novo, Carnaval, Páscoa, Halloween e climas).',
        'Conquistas sazonais: Folião (Carnaval), Caça ao Ovo (Páscoa) e Doces ou Travessuras (Halloween).',
        'Presentes compartilhados: gere um código de item para enviar a outro dispositivo e receba presentes de outros jogadores.',
        'Sistema de Legado: quando um bichinho parte, crie um novo como filho(a) que herda XP e geração.',
        'Gerações: acompanhe quantas gerações de bichinhos você já criou.',
        'Conquistas de geração: desbloqueie ao atingir 2, 5 e 10 gerações de bichinhos.',
        'Estatísticas de vida: acompanhe quantas vezes seu pet morreu, ficou doente e evoluiu nas Estatísticas.',
        'Títulos de bichinho: ganhe títulos como Folião, Ano Novo, Coelhinho, Assustador, Sábio, Colecionador e Perfeito baseados em conquistas.',
        'Estatísticas de tempo jogado: acompanhe quanto tempo passou com seus bichinhos nas Estatísticas.',
      ]
    },
    {
      version: 'v47',
      title: 'Dicionário completo, saves versionados e árvore de habilidades',
      items: [
        'Todo o catálogo do jogo tem tradução para inglês, com teste de CI que falha se alguma string nova ficar sem tradução.',
        'Saves carregam schemaVersion e migram automaticamente do formato antigo; saves de versões futuras são preservados em vez de sobrescritos.',
        'Árvore de habilidades por espécie: três níveis desbloqueados conforme o bichinho evolui, com bônus de fome, higiene, humor, disciplina, energia, XP, moedas e desaceleramento de decaimento.',
        'Nova aba Habilidades com aviso no painel quando há uma escolha disponível.'
      ]
    },
    {
      version: 'v46',
      title: 'Correções de progressão e leitura mais clara',
      items: [
        'O relógio do jogo não zera mais quando a aba fica em segundo plano: o desgaste de fome e higiene volta a ser aplicado.',
        'Recomeçar do zero apaga também o backup automático e os slots, e saves corrompidos são preservados para restauração.',
        'Elixir da vida agora reanimou qualquer bichinho crítico, e a sincronização leva diário e histórico junto.',
        'Passeios ganhou efeitos próprios, ranking pesos por ação, horta mostra o valor de cada semente e a loja mostra o efeito por moeda.',
        'Contraste do tema dia no padrão WCAG AA, foco do teclado preservado ao redesenhar a tela e modais aninhados que não fecham o anterior.'
      ]
    },
    {
      version: 'v45',
      title: 'Idiomas, temas e sincronização',
      items: [
        'Interface em português e inglês, cinco paletas de cores e notificações em segundo plano quando o navegador permite.',
        'Código de sincronização compacto, link compartilhável e recebimento de textos pelo menu de compartilhar.',
        'Novo minigame cooperativo Missão em equipe, com afinidade extra para o companheiro.',
        'Testes end-to-end com Playwright e novas verificações de PWA.'
      ]
    },
    {
      version: 'v44',
      title: 'Kit de cuidados e amizades mais vivas',
      items: [
        'Novos saves começam com 3 Elixires da vida e 3 Remédios; pedido do Amigo da escola agora conta minigames.',
        'Companheiros ganham presentes por afinidade e missões semanais de amizade e histórias.',
        'Desafio diário de minigame, narração com voz e velocidade ajustáveis e foco mais estável nos modais.',
        'Restaurador avisa quando o progresso atual é mais recente e há download do save em arquivo.'
      ]
    },
    {
      version: 'v43',
      title: 'Amigos, histórias e acessibilidade',
      items: [
        'Dois minijogos novos: Quiz do cuidado e Bolhas em ordem, além dos passeios Rio sereno e Farol da praia.',
        'Companheiros recorrentes com afetividade, pedidos diários, presentes e histórias para desbloquear.',
        'Contraste máximo, narração de eventos e atalhos de teclado personalizáveis.',
        'Backup automático com restauração guiada, além de correções de navegação e do instalador.'
      ]
    },
    {
      version: 'v42',
      title: 'Novas descobertas e cuidados',
      items: [
        'Duas espécies novas: Coalinha e Baleia, com figurinhas para todas as fases.',
        'Quatro itens, quatro receitas, um passeio e um inimigo inéditos.',
        'Vitamina agora pode ser craftada e usada em batalhas; foco conta nas missões diárias e semanais.',
        'Quatro conquistas novas para pesca, check-in, horta e visitas; dicas e tutorial mais claros.'
      ]
    },
    {
      version: 'v41',
      title: 'Correções de robustez',
      items: [
        'Sorbete agora ativa o buff de fome e humor corretamente.',
        'Decorações voltam para a bolsa ao trocar ou remover e sobrevivem ao save.',
        'Botão ⬆️ do topo aplica a atualização pendente; busca da loja mantém o termo e aceita sem acentos.',
        'Atalhos e modais não interceptam mais a digitação; avisos usam o nome do pet correto.'
      ]
    },
    {
      version: 'v40',
      title: 'Mais amigos e descobertas',
      items: [
        'Duas espécies novas: tartaruga e raposinha.',
        'Sete itens novos, um prato, duas receitas, troca, passeio e batalha inéditos.',
        'Busca na loja, painel de novidades e aviso ao concluir uma atualização.'
      ]
    },
    {
      version: 'v39',
      title: 'Atualização mais esperta',
      items: [
        'Checagem automática ao abrir, voltar ou a cada 10 minutos.',
        'Botão ⬆️ fixo no topo, com destaque quando há nova versão.',
        'Versão exibida em Configurações e Ajuda.'
      ]
    },
    {
      version: 'v38',
      title: 'Aviso de nova versão',
      items: [
        'Faixa de atualização com “Atualizar agora” e “Depois”.',
        'Aplicação da nova versão sem fechar o app.'
      ]
    }
  ];

  global.TamaData = {
    VERSION: 'v59',
    CHANGES: CHANGES,
    STAGES: STAGES,
    SPECIES: SPECIES,
    PERSONALITIES: PERSONALITIES,
    PATHS: PATHS,
    SKILLS: SKILLS,
    SKILL_TIERS: SKILL_TIERS,
    skill: skill,
    skillTier: skillTier,
    skillOptions: skillOptions,
    VISITORS: VISITORS,
    COMPANIONS: COMPANIONS,
    ITEMS: ITEMS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    MOODS: MOODS,
    GAMES: GAMES,
    QUESTS: QUESTS,
    WEEKLY_QUESTS: WEEKLY_QUESTS,
    EVENTS: EVENTS,
    RECIPES: RECIPES,
    BATTLE_HEALS: BATTLE_HEALS,
    BUFFS: BUFFS,
    DISHES: DISHES,
    TRADES: TRADES,
    FISH: FISH,
    WALKS: WALKS,
    ENEMIES: ENEMIES,
    STICKERS: STICKERS,
    STAGE_STICKER_EMOJIS: STAGE_STICKER_EMOJIS,
    stickerKey: stickerKey,
    dealsForDay: dealsForDay,
    TUTORIAL: TUTORIAL,
    SPEED_LABELS: SPEED_LABELS,
    NARRATION_RATE_LABELS: NARRATION_RATE_LABELS,
    CONTRAST_LABELS: CONTRAST_LABELS,
    FONT_LABELS: FONT_LABELS,
    LANGUAGE_LABELS: LANGUAGE_LABELS,
    PALETTE_LABELS: PALETTE_LABELS,
    SHORTCUT_LABELS: SHORTCUT_LABELS,
    SHORTCUT_OPTIONS: SHORTCUT_OPTIONS,
    dayIndex: dayIndex,
    CHECKIN_ITEMS: CHECKIN_ITEMS,
    checkinItemForDay: checkinItemForDay,
    WEATHER_QUESTS: WEATHER_QUESTS,
    CROPS: CROPS,
    ROUTINE_OPTIONS: ROUTINE_OPTIONS,
    RANKING_KEYS: RANKING_KEYS,
    questsForDay: questsForDay,
    weekKey: weekKey,
    questsForWeek: questsForWeek,
    eventForDay: eventForDay,
    isChristmas: isChristmas,
    isChristmasDay: isChristmasDay,
    isNewYearWeek: isNewYearWeek,
    isNewYearEve: isNewYearEve,
    isNewYearPartyWindow: isNewYearPartyWindow,
    isRenewalWeek: isRenewalWeek,
    isCarnival: isCarnival,
    isCarnivalWeek: isCarnivalWeek,
    carnivalDate: carnivalDate,
    isEaster: isEaster,
    isHalloween: isHalloween,
    seededRandom: seededRandom,
    weightedRandomEvent: weightedRandomEvent,
    fishForDay: fishForDay,
    gameForDay: gameForDay,
    gamesForToday: gamesForToday,
    item: function (id) {
      return ITEMS.find(function (item) { return item.id === id; }) || null;
    },
    crop: function (id) {
      return CROPS.find(function (crop) { return crop.id === id; }) || null;
    },
    species: function (id) {
      return SPECIES.find(function (species) { return species.id === id; }) || SPECIES[0];
    },
    personality: function (id) {
      return PERSONALITIES.find(function (personality) { return personality.id === id; }) || PERSONALITIES[0];
    },
    path: function (id) {
      return PATHS.find(function (path) { return path.id === id; }) || null;
    },
    visitor: function (id) {
      return VISITORS.find(function (visitor) { return visitor.id === id; }) || null;
    },
    companion: function (id) {
      return COMPANIONS.find(function (companion) { return companion.id === id; }) || null;
    },
    stage: function (index) {
      return STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
    },
    walk: function (id) {
      return WALKS.find(function (item) { return item.id === id; }) || null;
    },
    enemy: function (id) {
      return ENEMIES.find(function (item) { return item.id === id; }) || null;
    }
  };
})(window);
