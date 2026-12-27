MyCat.CatPoses = {
  zzzAcc: 0,

  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  applySleep(p, s, time, dt = 0.016) {
    if (p.tongue) p.tongue.visible = false;
    MyCat.CatSkin.setBlink(true);

    this.zzzAcc += dt;
    if (this.zzzAcc >= 1.8) {
      this.zzzAcc = 0;
      MyCat.Room3D.spawnFX('note', 1, 1.45);
    }

    p.root.position.y = 1.0;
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
  },

  applySitBase(p, s, time) {
    if (p.tongue) p.tongue.visible = false;
    p.root.position.y = 1.0;
    p.bodyPivot.position.set(0, 10.6 * s, 4.0 * s);
    p.bodyPivot.rotation.set(-0.74, 0, 0);

    p.head.position.set(0, 12.2 * s, 5.2 * s);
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
  },

  applyAction(p, s, action, time, progress = 0.5) {
    if (action === 'happy') {
      p.root.position.y += Math.abs(Math.sin(time * 10)) * 0.14;
      p.head.rotation.z = Math.sin(time * 8) * 0.18;
      p.tail1.rotation.z = Math.sin(time * 14) * 0.55;
      p.fl.rotation.x = -0.35; p.fr.rotation.x = -0.35;
    } else if (action === 'dance') {
      // Фирменный танец под Нотный блок: ритмично качает головой и пританцовывает корпусом в такт!
      const beat = Math.sin(time * 11);
      p.root.position.y += Math.abs(Math.cos(time * 11)) * 0.09;
      p.root.rotation.z = beat * 0.08;
      p.head.rotation.set(Math.abs(beat) * 0.22, Math.sin(time * 5.5) * 0.35, -beat * 0.38);
      p.tail1.rotation.z = -beat * 0.55;
      p.fl.rotation.x = -0.15 + Math.max(0, beat) * 0.35;
      p.fr.rotation.x = -0.15 + Math.max(0, -beat) * 0.35;
    } else if (action === 'groom') {
      const lick = Math.sin(time * 13);
      p.head.position.set(0.15 * s, 11.4 * s, 5.6 * s);
      p.head.rotation.set(0.68 - lick * 0.18, 0.28, -0.22);
      if (p.tongue) {
        p.tongue.visible = true;
        p.tongue.rotation.x = 0.35;
        p.tongue.position.z = (2.8 + Math.max(0, lick) * 0.85) * s;
      }
      p.tail1.rotation.z = Math.sin(time * 4) * 0.25;
    } else if (action === 'scratch') {
      p.head.position.set(0.35 * s, 11.6 * s, 5.4 * s);
      p.head.rotation.set(0.32, -0.25, -0.32);
      p.br.position.set(2.35 * s, 4.2 * s, 1.2 * s);
      p.br.rotation.set(-2.35 + Math.sin(time * 28) * 0.22, 0.15, -0.24);
    } else if (action === 'stretch') {
      const k = Math.sin(progress * Math.PI);
      const ease = k * k * (3 - 2 * k);

      p.bodyPivot.position.y = this.lerp(10.6, 8.6, ease) * s;
      p.bodyPivot.position.z = this.lerp(4.0, 3.6, ease) * s;
      p.bodyPivot.rotation.x = this.lerp(-0.74, 0.28, ease);

      p.head.position.y = this.lerp(12.2, 8.8, ease) * s;
      p.head.position.z = this.lerp(5.2, 6.4, ease) * s;
      p.head.rotation.set(this.lerp(0, 0.38, ease), 0, Math.sin(time * 6) * 0.05 * ease);

      p.fl.position.y = this.lerp(9.8, 8.4, ease) * s;
      p.fr.position.y = this.lerp(9.8, 8.4, ease) * s;
      p.fl.position.z = this.lerp(3.8, 4.4, ease) * s;
      p.fr.position.z = this.lerp(3.8, 4.4, ease) * s;
      p.fl.rotation.x = this.lerp(-0.04, -0.42, ease);
      p.fr.rotation.x = this.lerp(-0.04, -0.42, ease);

      p.bl.position.set(this.lerp(-1.45, -1.1, ease) * s, this.lerp(1.0, 6.2, ease) * s, this.lerp(-4.2, -4.6, ease) * s);
      p.br.position.set(this.lerp(1.45, 1.1, ease) * s, this.lerp(1.0, 6.2, ease) * s, this.lerp(-4.2, -4.6, ease) * s);
      p.bl.rotation.x = this.lerp(-Math.PI * 0.5, 0.16, ease);
      p.br.rotation.x = this.lerp(-Math.PI * 0.5, 0.16, ease);

      p.tail1.position.y = this.lerp(1.8, 11.2, ease) * s;
      p.tail1.position.z = this.lerp(-5.4, -5.8, ease) * s;
      p.tail1.rotation.x = this.lerp(-1.18, -0.25, ease);
      p.tail1.rotation.z = Math.sin(time * 18) * 0.14 * ease;
    } else if (action === 'eat') {
      p.head.rotation.x = 0.45 + Math.sin(time * 18) * 0.22;
      if (p.tongue) {
        p.tongue.visible = Math.sin(time * 18) > 0;
        p.tongue.position.z = 3.2 * s;
      }
    } else if (action === 'poke') {
      p.root.rotation.z = Math.sin(time * 24) * 0.18;
      p.head.rotation.x = -0.25;
    } else if (action === 'wash') {
      p.root.rotation.z = Math.sin(time * 16) * 0.12;
      p.tail1.rotation.z = Math.sin(time * 16) * 0.45;
    }
  }
};
