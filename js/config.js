window.MyCat = window.MyCat || {};

MyCat.CONFIG = {
  SKINS: [
    { id: 'red', name: 'Рыжий (Tabby Red)', cost: 0, tex: ['cat_cat_red', 'cat_red'], color: '#e07a32' },
    { id: 'tabby', name: 'Полосатый (Tabby)', cost: 25, tex: ['cat_cat_tabby', 'cat_tabby'], color: '#8f6b4b' },
    { id: 'siamese', name: 'Сиамский', cost: 40, tex: ['cat_cat_siamese', 'cat_siamese'], color: '#e3d2b9' },
    { id: 'tuxedo', name: 'Смокинг (Чёрно-белый)', cost: 55, tex: ['cat_cat_black', 'cat_black'], color: '#23242b' },
    { id: 'calico', name: 'Трёхцветный (Calico)', cost: 70, tex: ['cat_cat_calico', 'cat_calico'], color: '#f5efe6' },
    { id: 'british', name: 'Британский', cost: 85, tex: ['cat_cat_british_shorthair', 'cat_british_shorthair'], color: '#7d8594' },
    { id: 'persian', name: 'Персидский', cost: 100, tex: ['cat_cat_persian', 'cat_persian'], color: '#f2d0a9' },
    { id: 'ragdoll', name: 'Рэгдолл', cost: 115, tex: ['cat_cat_ragdoll', 'cat_ragdoll'], color: '#f7f3eb' },
    { id: 'jellie', name: 'Джелли (Jellie)', cost: 130, tex: ['cat_cat_jellie', 'cat_jellie'], color: '#9aa0a6' },
    { id: 'white', name: 'Белый', cost: 145, tex: ['cat_cat_white', 'cat_white'], color: '#f8f9fa' },
    { id: 'all_black', name: 'Чёрный (Ведьмин)', cost: 160, tex: ['cat_cat_all_black', 'cat_all_black'], color: '#141418' },
    { id: 'ocelot', name: 'Оцелот', cost: 200, tex: ['cat_ocelot', 'ocelot'], color: '#e8b948' }
  ],
  FOODS: [
    { id: 'fish', name: '🐟 Сырая треска', cost: 5, food: 22, happy: 8, effect: 'eat' },
    { id: 'salmon', name: '🍣 Лосось', cost: 10, food: 35, happy: 15, effect: 'eat' },
    { id: 'milk', name: '🥛 Молоко', cost: 6, food: 18, happy: 12, effect: 'eat' },
    { id: 'chili', name: '🌶️ Острый перец', cost: 14, food: 15, happy: 25, effect: 'fire' },
    { id: 'ice', name: '🍦 Мороженое', cost: 12, food: 20, happy: 20, effect: 'freeze' }
  ],
  ROOMS: {
    living: { wall: '#d8b48a', floor: '#8f653c', light: 1.0 },
    kitchen: { wall: '#e8dfc8', floor: '#b8945f', light: 1.0 },
    bath: { wall: '#9cd3e8', floor: '#5e9bb8', light: 1.05 },
    bed: { wall: '#4d476e', floor: '#5c422c', light: 0.45 }
  }
};
