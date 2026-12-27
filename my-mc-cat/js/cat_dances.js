MyCat.CatDances = {
  COUNT: 10,

  apply(p, s, time, progress, variant = 0) {
    const v = variant % this.COUNT;

    if (v === 0) {
      const b = Math.sin(time * 11);
      p.root.position.y += Math.abs(Math.cos(time * 11)) * 0.09;
      p.root.rotation.z = b * 0.08;
      p.head.rotation.set(Math.abs(b) * 0.22, Math.sin(time * 5.5) * 0.35, -b * 0.38);
      p.tail1.rotation.z = -b * 0.55;
      p.fl.rotation.x = -0.15 + Math.max(0, b) * 0.35;
      p.fr.rotation.x = -0.15 + Math.max(0, -b) * 0.35;
    } else if (v === 1) {
      const j = Math.abs(Math.sin(time * 9.5));
      p.root.position.y += j * 0.24;
      p.bodyPivot.rotation.x = -0.74 + j * 0.18;
      p.head.rotation.set(-j * 0.28, 0, Math.sin(time * 4.75) * 0.25);
      p.fl.rotation.x = -0.2 - j * 0.65;
      p.fr.rotation.x = -0.2 - j * 0.65;
      p.tail1.rotation.x = -1.18 + j * 0.55;
      p.tail1.rotation.z = Math.sin(time * 19) * 0.35;
    } else if (v === 2) {
      p.root.position.y += Math.abs(Math.sin(time * 12)) * 0.1;
      p.root.rotation.y = progress * Math.PI * 2;
      p.head.rotation.set(-0.15, Math.sin(time * 6) * 0.3, Math.cos(time * 6) * 0.2);
      p.fl.rotation.set(-0.6, 0, -0.35);
      p.fr.rotation.set(-0.6, 0, 0.35);
      p.tail1.rotation.z = Math.sin(time * 12) * 0.6;
    } else if (v === 3) {
      const b = Math.sin(time * 8.5);
      p.root.position.y += Math.abs(b) * 0.08;
      p.root.rotation.z = b * 0.12;
      p.head.rotation.set(-0.2, b * 0.4, -b * 0.25);
      if (b >= 0) {
        p.fl.position.y = 11.2 * s;
        p.fl.rotation.set(-2.2, 0, -0.3);
        p.fr.rotation.set(0.1, 0, 0);
      } else {
        p.fr.position.y = 11.2 * s;
        p.fr.rotation.set(-2.2, 0, 0.3);
        p.fl.rotation.set(0.1, 0, 0);
      }
      p.tail1.rotation.z = -b * 0.7;
    } else if (v === 4) {
      const tw = Math.sin(time * 10);
      p.root.position.y += Math.abs(Math.cos(time * 10)) * 0.07;
      p.root.rotation.y = tw * 0.48;
      p.bodyPivot.rotation.y = tw * 0.22;
      p.head.rotation.set(0.1, -tw * 0.62, tw * 0.22);
      p.fl.rotation.y = -tw * 0.3;
      p.fr.rotation.y = -tw * 0.3;
      p.tail1.rotation.z = -tw * 0.75;
    } else if (v === 5) {
      const st = Math.floor(time * 5) % 4;
      p.root.position.y += (st % 2) * 0.08;
      if (st === 0) {
        p.head.rotation.set(0.25, -0.45, 0);
        p.fl.rotation.set(-1.3, 0, 0);
        p.fr.rotation.set(0.1, 0, 0);
      } else if (st === 1) {
        p.head.rotation.set(-0.2, 0, 0.35);
        p.fl.rotation.set(-1.3, 0, 0);
        p.fr.rotation.set(-1.3, 0, 0);
      } else if (st === 2) {
        p.head.rotation.set(0.25, 0.45, 0);
        p.fl.rotation.set(0.1, 0, 0);
        p.fr.rotation.set(-1.3, 0, 0);
      } else {
        p.head.rotation.set(-0.25, 0, -0.35);
        p.fl.rotation.set(-0.5, 0, -0.4);
        p.fr.rotation.set(-0.5, 0, 0.4);
      }
      p.tail1.rotation.z = (st - 1.5) * 0.35;
    } else if (v === 6) {
      const cl = Math.sin(time * 14);
      const op = Math.max(0, cl);
      p.root.position.y += op * 0.1;
      p.head.rotation.set(cl * 0.15, 0, Math.sin(time * 7) * 0.2);
      p.fl.position.x = (-1.45 + (1 - op) * 0.75) * s;
      p.fr.position.x = (1.45 - (1 - op) * 0.75) * s;
      p.fl.rotation.set(-1.1, 0.35 * (1 - op), -0.35 * op);
      p.fr.rotation.set(-1.1, -0.35 * (1 - op), 0.35 * op);
      p.tail1.rotation.z = Math.sin(time * 14) * 0.5;
    } else if (v === 7) {
      // 8. Бодрая сальса: поочерёдно топчет лапками, покачивает головой и крутит хвостом
      const step = Math.sin(time * 13);
      const side = Math.sin(time * 6.5);
      p.root.position.y += Math.abs(step) * 0.11;
      p.root.rotation.y = side * 0.32;
      p.root.rotation.z = side * 0.12;
      p.head.rotation.set(-0.15 + Math.abs(step) * 0.15, -side * 0.4, side * 0.28);
      p.fl.position.y = (9.8 + Math.max(0, step) * 1.1) * s;
      p.fr.position.y = (9.8 + Math.max(0, -step) * 1.1) * s;
      p.fl.rotation.set(-0.4 - Math.max(0, step) * 0.5, 0, -0.15);
      p.fr.rotation.set(-0.4 - Math.max(0, -step) * 0.5, 0, 0.15);
      p.tail1.rotation.set(-0.9, 0, Math.sin(time * 13) * 0.65);
    } else if (v === 8) {
      const w1 = Math.sin(time * 8);
      const w2 = Math.sin(time * 8 - 1.1);
      const w3 = Math.sin(time * 8 - 2.2);
      p.root.position.y += (w1 + 1) * 0.06;
      p.bodyPivot.rotation.x = -0.74 + w1 * 0.24;
      p.head.position.y = (12.2 + w2 * 0.9) * s;
      p.head.rotation.set(-w2 * 0.38, Math.sin(time * 4) * 0.2, 0);
      p.fl.rotation.x = -0.4 - w1 * 0.5;
      p.fr.rotation.x = -0.4 - w1 * 0.5;
      p.tail1.rotation.x = -1.18 + w3 * 0.65;
      p.tail2.rotation.x = 0.45 + w3 * 0.55;
    } else {
      const st = Math.sin(time * 12);
      p.root.position.y += Math.abs(Math.sin(time * 24)) * 0.07;
      p.root.rotation.y = Math.sin(time * 3) * 0.5;
      p.bodyPivot.rotation.x = -0.82;
      p.head.rotation.set(-0.22, -Math.sin(time * 3) * 0.45, st * 0.18);
      p.fl.position.set(-1.3 * s, 12.2 * s, 4.2 * s);
      p.fl.rotation.set(-2.5, 0.3, -0.5);
      p.fr.position.set(2.2 * s, 9.6 * s, 3.8 * s);
      p.fr.rotation.set(-0.4, -0.4, 0.9 + st * 0.25);
      p.tail1.rotation.set(-0.8, 0, Math.sin(time * 12) * 0.45);
    }
  }
};