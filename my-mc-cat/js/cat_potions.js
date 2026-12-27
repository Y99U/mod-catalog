MyCat.CatPotions = {
  active: null, // 'levitation' | 'speed' | null
  timer: 0,
  fxAcc: 0,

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
    this.timer = 6.5;
    this.fxAcc = 0;

    MyCat.Audio.eat();
    MyCat.State.addXp(20);
    MyCat.UI.renderTray();
    MyCat.UI.toast(type === 'levitation' ? 'Зелье левитации: кот парит над шерстью!' : 'Зелье скорости II: турбо-кот!');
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
      MyCat.Room3D.spawnFX(this.active === 'levitation' ? 'heart' : 'freeze', 2, p.root.position.y + 0.3);
    }

    if (this.active === 'levitation') {
      // Умеренная высота подъёма (0.42 блока) — кот целиком остаётся в центре кадра!
      const k = Math.sin((1 - this.timer / 6.5) * Math.PI);
      const lift = Math.min(1, k * 2.4) * 0.42;
      p.root.position.set(0.5 + Math.sin(time * 2.2) * 0.1, 1.0 + lift + Math.sin(time * 4.2) * 0.05, 0.5);
      p.root.rotation.set(Math.sin(time * 2.5) * 0.12, time * 0.9, Math.cos(time * 2.1) * 0.14);

      p.bodyPivot.position.set(0, 9.2 * s, 3.8 * s);
      p.bodyPivot.rotation.x = 0.08;
      p.head.position.set(0, 10.6 * s, 6.2 * s);
      p.head.rotation.set(-0.15, 0, 0);

      p.fl.position.set(-1.1 * s, 9.2 * s, 4.0 * s);
      p.fr.position.set(1.1 * s, 9.2 * s, 4.0 * s);
      p.bl.position.set(-1.1 * s, 6.0 * s, -4.5 * s);
      p.br.position.set(1.1 * s, 6.0 * s, -4.5 * s);

      p.fl.rotation.x = -0.45 + Math.sin(time * 12) * 0.35;
      p.fr.rotation.x = -0.45 - Math.sin(time * 12) * 0.35;
      p.bl.rotation.x = 0.35 + Math.cos(time * 12) * 0.35;
      p.br.rotation.x = 0.35 - Math.cos(time * 12) * 0.35;
      p.tail1.position.set(0, 10.2 * s, -5.8 * s);
      p.tail1.rotation.z = Math.sin(time * 10) * 0.55;
    } else if (this.active === 'speed') {
      const ang = time * 8.5;
      const r = 0.28;
      p.root.position.set(0.5 + Math.cos(ang) * r, 1.0 + Math.abs(Math.sin(time * 24)) * 0.06, 0.5 + Math.sin(ang) * r);
      p.root.rotation.set(0, -ang, 0.25);

      p.bodyPivot.position.set(0, 9.2 * s, 3.8 * s);
      p.bodyPivot.rotation.x = 0.05;
      p.head.position.set(0, 10.2 * s, 6.2 * s);
      p.head.rotation.set(-0.15, 0, -0.2);

      const run = Math.sin(time * 28) * 0.85;
      p.fl.position.set(-1.1 * s, 9.2 * s, 4.0 * s);
      p.fr.position.set(1.1 * s, 9.2 * s, 4.0 * s);
      p.bl.position.set(-1.1 * s, 6.0 * s, -4.5 * s);
      p.br.position.set(1.1 * s, 6.0 * s, -4.5 * s);
      p.fl.rotation.x = run; p.fr.rotation.x = -run;
      p.bl.rotation.x = -run; p.br.rotation.x = run;
      p.tail1.position.set(0, 10.2 * s, -5.8 * s);
      p.tail1.rotation.x = -0.65;
    }
  }
};
