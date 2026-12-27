MyCat.CatPotions = {
  active: null, // 'levitation' | 'speed' | null
  variant: 0,
  lastVariants: { levitation: -1, speed: -1 },
  timer: 0,
  duration: 6.5,
  fxAcc: 0,

  pickVariant(type) {
    const count = 3;
    let next = Math.floor(Math.random() * count);
    if (next === this.lastVariants[type]) {
      next = (next + 1) % count;
    }
    this.lastVariants[type] = next;
    return next;
  },

  drink(type) {
    const st = MyCat.State.data;
    const cost = 15;
    if (st.coins < cost) {
      MyCat.UI.toast('Нужно 15 изумрудов на зелье!');
      return;
    }
    st.coins -= cost;
    st.sleeping = false;
    this.active = type;
    this.variant = this.pickVariant(type);
    this.duration = 6.5;
    this.timer = this.duration;
    this.fxAcc = 0;

    MyCat.Audio.eat();
    MyCat.State.addXp(20);
    MyCat.UI.renderTray();
    MyCat.UI.toast(
      type === 'levitation'
        ? 'Зелье левитации: кот парит над шерстью!'
        : 'Зелье скорости II: турбо-кот!'
    );
  },

  update(dt, time) {
    if (!this.active) return;

    this.timer -= dt;
    if (this.timer <= 0) {
      this.active = null;
      const p = MyCat.CatModel.parts;
      if (p && p.root) {
        p.root.position.set(0.5, 1.0, 0.5);
        p.root.rotation.set(0, 0, 0);
      }
      return;
    }

    const p = MyCat.CatModel.parts;
    if (!p || !p.root) return;
    const s = 0.072;

    this.fxAcc += dt;
    if (this.fxAcc >= 0.18) {
      this.fxAcc = 0;
      MyCat.Room3D.spawnFX(
        this.active === 'levitation' ? 'heart' : 'freeze',
        2,
        p.root.position.y + 0.3
      );
    }

    const progress = Math.max(0, Math.min(1, 1 - this.timer / this.duration));

    if (this.active === 'levitation' && MyCat.CatPotionLevitation) {
      MyCat.CatPotionLevitation.apply(p, s, time, progress, this.variant);
    } else if (this.active === 'speed' && MyCat.CatPotionSpeed) {
      MyCat.CatPotionSpeed.apply(p, s, time, progress, this.variant);
    }
  }
};