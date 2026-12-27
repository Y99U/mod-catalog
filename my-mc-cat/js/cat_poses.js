MyCat.CatPoses = {
  zzzAcc: 0,

  applySleep(p, s, time, dt = 0.016, variant = 0) {
    if (p.tongue) p.tongue.visible = false;
    MyCat.CatSkin.setBlink(true);

    this.zzzAcc += dt;
    if (this.zzzAcc >= 1.8) {
      this.zzzAcc = 0;
      MyCat.Room3D.spawnFX('note', 1, 1.45);
    }

    const v = variant % 3;
    p.root.position.y = 1.0;

    if (v === 0) {
      p.root.rotation.set(0, 0, 0);
      p.bodyPivot.position.set(0, 3.8 * s, 4.0 * s);
      p.bodyPivot.rotation.set(0, 0, 0);
      p.head.position.set(0, 3.2 * s, 6.4 * s);
      p.head.rotation.set(0.12, 0.22, 0.15);
      p.fl.position.set(-1.1 * s, 1.05 * s, 4.2 * s);
      p.fr.position.set(1.1 * s, 1.05 * s, 4.2 * s);
      p.fl.rotation.set(-Math.PI * 0.5, 0.08, 0);
      p.fr.rotation.set(-Math.PI * 0.5, -0.08, 0);
      p.bl.position.set(-1.15 * s, 1.05 * s, -4.5 * s);
      p.br.position.set(1.15 * s, 1.05 * s, -4.5 * s);
      p.bl.rotation.set(Math.PI * 0.5, -0.06, 0);
      p.br.rotation.set(Math.PI * 0.5, 0.06, 0);
      p.tail1.position.set(0, 2.2 * s, -5.8 * s);
      p.tail1.rotation.set(-1.45, 0, Math.sin(time * 1.4) * 0.12);
      p.tail2.rotation.set(0.15, 0, Math.cos(time * 1.4) * 0.1);
    } else if (v === 1) {
      p.root.rotation.set(0, 0.2, Math.PI * 0.46);
      p.bodyPivot.position.set(0, 3.2 * s, 2.0 * s);
      p.bodyPivot.rotation.set(0, 0, 0);
      p.head.position.set(0.4 * s, 3.0 * s, 5.2 * s);
      p.head.rotation.set(0.25, -0.15, -0.35);
      p.fl.position.set(-1.2 * s, 1.8 * s, 3.2 * s);
      p.fr.position.set(1.2 * s, 2.6 * s, 3.5 * s);
      p.fl.rotation.set(-1.2, 0, 0.2);
      p.fr.rotation.set(-1.0, 0, -0.15);
      p.bl.position.set(-1.2 * s, 1.8 * s, -4.2 * s);
      p.br.position.set(1.2 * s, 2.6 * s, -4.0 * s);
      p.bl.rotation.set(-1.1, 0, 0.1);
      p.br.rotation.set(-0.9, 0, -0.1);
      p.tail1.position.set(0, 2.2 * s, -5.6 * s);
      p.tail1.rotation.set(-0.9, 0.4, Math.sin(time * 1.2) * 0.15);
      p.tail2.rotation.set(0.3, 0.3, 0);
    } else {
      p.root.rotation.set(0, -0.15, 0);
      p.bodyPivot.position.set(0, 3.6 * s, 3.2 * s);
      p.bodyPivot.rotation.set(0.06, 0, 0);
      p.head.position.set(0, 2.6 * s, 5.8 * s);
      p.head.rotation.set(0.42, 0, 0.05);
      p.fl.position.set(-0.9 * s, 1.0 * s, 4.4 * s);
      p.fr.position.set(0.9 * s, 1.0 * s, 4.4 * s);
      p.fl.rotation.set(-Math.PI * 0.5, 0.25, 0);
      p.fr.rotation.set(-Math.PI * 0.5, -0.25, 0);
      p.bl.position.set(-1.2 * s, 1.0 * s, -4.0 * s);
      p.br.position.set(1.2 * s, 1.0 * s, -4.0 * s);
      p.bl.rotation.set(Math.PI * 0.5, 0, 0);
      p.br.rotation.set(Math.PI * 0.5, 0, 0);
      p.tail1.position.set(0, 2.0 * s, -5.4 * s);
      p.tail1.rotation.set(-1.5, 0.65, 0.2);
      p.tail2.rotation.set(0.1, 0.55, Math.sin(time * 1.5) * 0.08);
    }
  },

  applySitBase(p, s, time, variant = 0) {
    if (p.tongue) p.tongue.visible = false;
    p.root.position.y = 1.0;

    const v = variant % 3;
    p.bodyPivot.position.set(0, 10.6 * s, 4.0 * s);
    p.bodyPivot.rotation.set(-0.74, 0, 0);
    p.head.position.set(0, 12.2 * s, 5.2 * s);

    if (v === 0) {
      p.fl.position.set(-1.1 * s, 9.8 * s, 3.8 * s);
      p.fr.position.set(1.1 * s, 9.8 * s, 3.8 * s);
      p.fl.rotation.set(-0.04, 0, 0);
      p.fr.rotation.set(-0.04, 0, 0);
      p.bl.position.set(-1.45 * s, 1.0 * s, -4.2 * s);
      p.br.position.set(1.45 * s, 1.0 * s, -4.2 * s);
      p.bl.rotation.set(-Math.PI * 0.5, 0, 0);
      p.br.rotation.set(-Math.PI * 0.5, 0, 0);
      p.tail1.position.set(0, 1.8 * s, -5.4 * s);
      p.tail1.rotation.set(-1.18, 0, Math.sin(time * 3.0) * 0.22);
      p.tail2.rotation.set(0.45, 0, Math.cos(time * 3.0) * 0.18);
    } else if (v === 1) {
      p.bodyPivot.rotation.set(-0.74, 0.08, 0.06);
      p.fl.position.set(-1.25 * s, 9.8 * s, 3.7 * s);
      p.fr.position.set(1.0 * s, 9.8 * s, 4.0 * s);
      p.fl.rotation.set(-0.08, -0.12, 0.05);
      p.fr.rotation.set(0.02, 0.1, -0.04);
      p.bl.position.set(-1.55 * s, 1.0 * s, -4.0 * s);
      p.br.position.set(1.35 * s, 1.0 * s, -4.4 * s);
      p.bl.rotation.set(-Math.PI * 0.5, -0.15, 0);
      p.br.rotation.set(-Math.PI * 0.5, 0.1, 0);
      p.tail1.position.set(0, 1.8 * s, -5.4 * s);
      p.tail1.rotation.set(-1.45, 0.55, Math.sin(time * 1.8) * 0.08);
      p.tail2.rotation.set(0.2, 0.5, 0.1);
    } else {
      p.bodyPivot.rotation.set(-0.68, 0, 0);
      p.head.position.set(0, 12.4 * s, 5.4 * s);
      p.fl.position.set(-1.05 * s, 9.9 * s, 4.0 * s);
      p.fr.position.set(1.05 * s, 9.9 * s, 4.0 * s);
      p.fl.rotation.set(-0.1, 0, 0);
      p.fr.rotation.set(-0.1, 0, 0);
      p.bl.position.set(-1.4 * s, 1.0 * s, -4.2 * s);
      p.br.position.set(1.4 * s, 1.0 * s, -4.2 * s);
      p.bl.rotation.set(-Math.PI * 0.5, 0, 0);
      p.br.rotation.set(-Math.PI * 0.5, 0, 0);
      p.tail1.position.set(0, 2.0 * s, -5.4 * s);
      p.tail1.rotation.set(-0.75, 0, Math.sin(time * 4.5) * 0.32);
      p.tail2.rotation.set(0.35, 0, Math.cos(time * 4.5) * 0.25);
    }
  },

  applyAction(p, s, action, time, progress = 0.5, variant = 0) {
    if (action === 'dance') {
      if (MyCat.CatDances) MyCat.CatDances.apply(p, s, time, progress, variant);
      return;
    }

    const v = variant % 3;

    if (action === 'happy') {
      if (v === 0) {
        p.root.position.y += Math.abs(Math.sin(time * 10)) * 0.14;
        p.head.rotation.z = Math.sin(time * 8) * 0.18;
        p.tail1.rotation.z = Math.sin(time * 14) * 0.55;
        p.fl.rotation.x = -0.35;
        p.fr.rotation.x = -0.35;
      } else if (v === 1) {
        const rub = Math.sin(time * 6.5);
        p.bodyPivot.rotation.z = rub * 0.12;
        p.head.position.x = rub * 0.65 * s;
        p.head.rotation.set(-0.18, rub * 0.35, rub * 0.32);
        p.tail1.rotation.set(-0.65, 0, Math.sin(time * 8) * 0.35);
      } else {
        const wave = Math.sin(time * 11);
        p.root.position.y += Math.abs(Math.sin(time * 5.5)) * 0.06;
        p.head.rotation.set(-0.15, -0.2, -0.18);
        p.fr.position.set(1.2 * s, 11.4 * s, 4.6 * s);
        p.fr.rotation.set(-1.85 + wave * 0.25, -0.15, 0.2);
        p.tail1.rotation.z = Math.sin(time * 12) * 0.5;
      }
    } else if (action === 'groom') {
      if (v === 0) {
        const lick = Math.sin(time * 13);
        p.head.position.set(0.15 * s, 11.4 * s, 5.6 * s);
        p.head.rotation.set(0.68 - lick * 0.18, 0.28, -0.22);
        if (p.tongue) {
          p.tongue.visible = true;
          p.tongue.rotation.x = 0.35;
          p.tongue.position.z = (2.8 + Math.max(0, lick) * 0.85) * s;
        }
        p.tail1.rotation.z = Math.sin(time * 4) * 0.25;
      } else if (v === 1) {
        const lick = Math.sin(time * 12);
        p.head.position.set(0.25 * s, 11.6 * s, 5.5 * s);
        p.head.rotation.set(0.56 - lick * 0.16, 0.32, -0.2);
        p.fl.position.set(-0.65 * s, 10.6 * s, 5.4 * s);
        p.fl.rotation.set(-1.35, 0.35, 0.18);
        if (p.tongue) {
          p.tongue.visible = true;
          p.tongue.rotation.x = 0.28;
          p.tongue.position.z = (2.75 + Math.max(0, lick) * 0.85) * s;
        }
        p.tail1.rotation.z = Math.sin(time * 3.5) * 0.2;
      } else {
        const lick = Math.sin(time * 12);
        p.head.position.set(-0.25 * s, 11.6 * s, 5.5 * s);
        p.head.rotation.set(0.56 - lick * 0.16, -0.32, 0.2);
        p.fr.position.set(0.65 * s, 10.6 * s, 5.4 * s);
        p.fr.rotation.set(-1.35, -0.35, -0.18);
        if (p.tongue) {
          p.tongue.visible = true;
          p.tongue.rotation.x = 0.28;
          p.tongue.position.z = (2.75 + Math.max(0, lick) * 0.85) * s;
        }
        p.tail1.rotation.z = Math.sin(time * 3.5) * 0.2;
      }
    } else if (action === 'scratch') {
      if (v === 0) {
        // 1. Чешет правое ушко правой задней лапой
        p.head.position.set(0.35 * s, 11.6 * s, 5.4 * s);
        p.head.rotation.set(0.32, -0.25, -0.32);
        p.br.position.set(2.35 * s, 4.2 * s, 1.2 * s);
        p.br.rotation.set(-2.35 + Math.sin(time * 28) * 0.22, 0.15, -0.24);
      } else if (v === 1) {
        // 2. Чешет левое ушко левой задней лапой
        p.head.position.set(-0.35 * s, 11.6 * s, 5.4 * s);
        p.head.rotation.set(0.32, 0.25, 0.32);
        p.bl.position.set(-2.35 * s, 4.2 * s, 1.2 * s);
        p.bl.rotation.set(-2.35 + Math.sin(time * 28) * 0.22, -0.15, 0.24);
      } else {
        // 3. Задрал подбородок и балдеет, почёсывая шейку задней лапой
        MyCat.CatSkin.setBlink(true);
        p.head.position.set(0.15 * s, 12.1 * s, 5.2 * s);
        p.head.rotation.set(-0.28, -0.18, -0.25);
        p.br.position.set(2.15 * s, 4.0 * s, 1.6 * s);
        p.br.rotation.set(-2.15 + Math.sin(time * 30) * 0.24, 0.22, -0.28);
        p.tail1.rotation.z = Math.sin(time * 7) * 0.3;
      }
    } else if (MyCat.CatPosesExtra) {
      MyCat.CatPosesExtra.apply(p, s, action, time, progress, v);
    }
  }
};