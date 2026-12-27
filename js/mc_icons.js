MyCat.Icons = {
  MAP: {
    emerald: ['item_emerald'],
    xp: ['item_experience_bottle', 'item_nether_star'],
    cat: ['item_lead', 'item_name_tag', 'item_rabbit_hide'],
    living: ['oak_planks', 'item_painting'],
    kitchen: ['item_cooked_salmon', 'item_cake', 'furnace_front'],
    bath: ['item_water_bucket', 'sponge'],
    bed: ['item_red_bed', 'red_wool'],
    pet: ['particle_heart', 'item_feather'],
    groom: ['item_shears', 'item_string'],
    scratch: ['item_bone', 'item_stick'],
    stretch: ['item_feather', 'item_rabbit_foot'],
    fish: ['item_cod'],
    salmon: ['item_salmon'],
    milk: ['item_milk_bucket'],
    chili: ['item_blaze_powder', 'item_magma_cream'],
    ice: ['item_snowball', 'item_sugar'],
    soap: ['sponge', 'item_slime_ball'],
    shower: ['item_water_bucket'],
    moon: ['item_clock_00', 'glowstone'],
    sun: ['item_sunflower', 'glowstone'],
    levitation: ['item_shulker_shell', 'item_chorus_fruit', 'item_feather'],
    speed: ['item_sugar', 'item_rabbit_foot', 'item_glowstone_dust']
  },

  cleanEdge(uri, varName, edgeColor) {
    if (!uri) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      ctx.fillStyle = edgeColor;
      ctx.fillRect(0, 0, 2, c.height);
      document.documentElement.style.setProperty(varName, `url("${c.toDataURL()}")`);
    };
    img.src = uri;
  },

  applyGuiTextures() {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    if (!pack) return;
    const root = document.documentElement.style;
    const bind = (varName, key) => {
      if (pack[key]) root.setProperty(varName, `url("${pack[key]}")`);
    };
    bind('--mc-btn-bg', 'gui_button');
    bind('--mc-btn-hover', 'gui_button_highlighted');
    bind('--mc-slot-sel', 'gui_hotbar_selection');

    this.cleanEdge(pack['gui_experience_bar_background'], '--mc-xp-bg', '#0e1610');
    this.cleanEdge(pack['gui_experience_bar_progress'], '--mc-xp-fill', '#162b10');
  },

  html(key, size = 22) {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const keys = this.MAP[key] || [key];
    const found = pack && keys.find(k => pack[k]);
    if (!found) return '';
    return `<img src="${pack[found]}" width="${size}" height="${size}" class="mc-ico" alt="">`;
  }
};
