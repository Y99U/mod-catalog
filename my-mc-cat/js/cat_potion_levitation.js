MyCat.CatPotionLevitation = {
  COUNT: 3,

  apply(p, s, time, progress, variant = 0) {
    const v = variant % this.COUNT;
    const k = Math.sin(progress * Math.PI);
    const lift = Math.min(1, k * 2.4) * 0.42;

    if (v === 0) {
      // 1. Классическое парение в невесомости с перебиранием лапок
      p.root.position.set(
        0.5 + Math.sin(time * 2.2) * 0.1,
        1.0 + lift + Math.sin(time * 4.2) * 0.05,
        0.5
      );
      p.root.rotation.set(Math.sin(time * 2.5) * 0.12, time * 0.9, Math.cos(time * 2.1) * 0.14);

      p.bodyPivot.position.set(0, 9.2 * s, 3.8 * s);
      p.bodyPivot.rotation.set(0.08, 0, 0);
      p.head.position.set(0, 10.6 * s, 6.2 * s);
      p.head.rotation.set(-0.15, 0, 0);

      p.fl.position.set(-1.1 * s, 9.2 * s, 4.0 * s);
      p.fr.position.set(1.1 * s, 9.2 * s, 4.0 * s);
      p.bl.position.set(-1.1 * s, 6.0 * s, -4.5 * s);
      p.br.position.set(1.1 * s, 6.0 * s, -4.5 * s);

      p.fl.rotation.set(-0.45 + Math.sin(time * 12) * 0.35, 0, 0);
      p.fr.rotation.set(-0.45 - Math.sin(time * 12) * 0.35, 0, 0);
      p.bl.rotation.set(0.35 + Math.cos(time * 12) * 0.35, 0, 0);
      p.br.rotation.set(0.35 - Math.cos(time * 12) * 0.35, 0, 0);

      p.tail1.position.set(0, 10.2 * s, -5.8 * s);
      p.tail1.rotation.set(-0.6, 0, Math.sin(time * 10) * 0.55);
    } else if (v === 1) {
      // 2. Дзен-медитация в воздухе (сидит с закрытыми глазами и плавно покачивается)
      MyCat.CatSkin.setBlink(true);
      p.root.position.set(0.5, 1.0 + lift * 1.15 + Math.sin(time * 3.0) * 0.06, 0.5);
      p.root.rotation.set(Math.sin(time * 2.0) * 0.06, Math.sin(time * 1.3) * 0.45, Math.cos(time * 2.0) * 0.08);

      p.bodyPivot.position.set(0, 10.6 * s, 4.0 * s);
      p.bodyPivot.rotation.set(-0.74, 0, 0);
      p.head.position.set(0, 12.2 * s, 5.2 * s);
      p.head.rotation.set(-0.12, 0, Math.sin(time * 2.5) * 0.12);

      p.fl.position.set(-1.35 * s, 9.8 * s, 4.1 * s);
      p.fr.position.set(1.35 * s, 9.8 * s, 4.1 * s);
      p.fl.rotation.set(-0.55, 0.35, -0.35);
      p.fr.rotation.set(-0.55, -0.35, 0.35);

      p.bl.position.set(-1.45 * s, 1.0 * s, -4.2 * s);
      p.br.position.set(1.45 * s, 1.0 * s, -4.2 * s);
      p.bl.rotation.set(-Math.PI * 0.5, 0.25, 0);
      p.br.rotation.set(-Math.PI * 0.5, -0.25, 0);

      p.tail1.position.set(0, 1.8 * s, -5.4 * s);
      p.tail1.rotation.set(-1.35, 0, Math.sin(time * 2.5) * 0.25);
    } else {
      // 3. Полёт «Супер-кота» по восьмёрке с вытянутыми лапками
      const ang = time * 2.6;
      p.root.position.set(
        0.5 + Math.sin(ang) * 0.22,
        1.0 + lift + Math.sin(time * 5.2) * 0.04,
        0.5 + Math.sin(ang * 2) * 0.12
      );
      p.root.rotation.set(0.18, Math.cos(ang) * 0.65, -Math.cos(ang) * 0.25);

      p.bodyPivot.position.set(0, 8.8 * s, 3.8 * s);
      p.bodyPivot.rotation.set(0.12, 0, 0);
      p.head.position.set(0, 10.2 * s, 6.4 * s);
      p.head.rotation.set(-0.28, 0, 0);

      p.fl.position.set(-1.0 * s, 9.0 * s, 4.6 * s);
      p.fr.position.set(1.0 * s, 9.0 * s, 4.6 * s);
      p.fl.rotation.set(-1.45, 0, 0);
      p.fr.rotation.set(-1.45, 0, 0);

      p.bl.position.set(-1.0 * s, 8.4 * s, -4.6 * s);
      p.br.position.set(1.0 * s, 8.4 * s, -4.6 * s);
      p.bl.rotation.set(1.35, 0, 0);
      p.br.rotation.set(1.35, 0, 0);

      p.tail1.position.set(0, 9.8 * s, -5.8 * s);
      p.tail1.rotation.set(-0.15, 0, Math.sin(time * 18) * 0.45);
    }
  }
};