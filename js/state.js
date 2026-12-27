MyCat.State = {
  data: null,
  init() {
    const raw = localStorage.getItem('my_mc_cat_v1');
    if (raw) {
      try {
        this.data = Object.assign(this.defaults(), JSON.parse(raw));
        return;
      } catch (e) { console.warn(e); }
    }
    this.data = this.defaults();
  },
  defaults() {
    return {
      coins: 120,
      xp: 0,
      level: 1,
      room: 'living',
      sleeping: false,
      isBaby: false,
      volume: 0.5,
      skin: 'red',
      ownedSkins: ['red'],
      lastTick: Date.now()
    };
  },
  addXp(amount) {
    this.data.xp += amount;
    const need = this.data.level * 100;
    if (this.data.xp >= need) {
      this.data.xp -= need;
      this.data.level++;
      this.data.coins += 30;
      MyCat.Audio.levelUp();
      MyCat.UI.toast(`Уровень ${this.data.level}! +30 изумрудов`);
    } else {
      MyCat.Audio.xp();
    }
  },
  save() {
    this.data.lastTick = Date.now();
    localStorage.setItem('my_mc_cat_v1', JSON.stringify(this.data));
  }
};
