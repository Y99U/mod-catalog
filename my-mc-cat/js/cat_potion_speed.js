MyCat.CatPotionSpeed = {
  COUNT: 3,

  apply(p, s, time, progress, variant = 0) {
    const v = variant % this.COUNT;
    const run = Math.sin(time * 28) * 0.85;

    p.bodyPivot.position.set(0, 9.2 * s, 3.8 * s);
    p.bodyPivot.rotation.set(0.05, 0, 0);
    p.head.position.set(0, 10.2 * s, 6.2 * s);

    p.fl.position.set(-1.1 * s, 9.2 * s, 4.0 * s);
    p.fr.position.set(1.1 * s, 9.2 * s, 4.0 * s);
    p.bl.position.set(-1.1 * s, 6.0 * s, -4.5 * s);
    p.br.position.set(1.1 * s, 6.0 * s, -4.5 * s);

    p.fl.rotation.set(run, 0, 0);
    p.fr.rotation.set(-run, 0, 0);
    p.bl.rotation.set(-run, 0, 0);
    p.br.rotation.set(run, 0, 0);

    p.tail1.position.set(0, 10.2 * s, -5.8 * s);
    p.tail1.rotation.set(-0.65, 0, Math.sin(time * 24) * 0.35);

    if (v === 0) {
      // 1. Классический турбо-круг вокруг центра пуфика с наклоном в поворот
      const ang = time * 8.5;
      const r = 0.28;
      p.root.position.set(
        0.5 + Math.cos(ang) * r,
        1.0 + Math.abs(Math.sin(time * 24)) * 0.06,
        0.5 + Math.sin(ang) * r
      );
      p.root.rotation.set(0, -ang, 0.25);
      p.head.rotation.set(-0.15, 0, -0.2);
    } else if (v === 1) {
      // 2. Безумный «тыгыдык-зигзаг» по восьмёрке с резкими разворотами
      const ang = time * 6.5;
      const x = Math.sin(ang) * 0.34;
      const z = Math.sin(ang * 2) * 0.18;
      const dx = Math.cos(ang) * 0.34;
      const dz = Math.cos(ang * 2) * 0.36;
      const yaw = Math.atan2(dx, dz);
      p.root.position.set(
        0.5 + x,
        1.0 + Math.abs(Math.sin(time * 26)) * 0.09,
        0.5 + z
      );
      p.root.rotation.set(0.06, yaw, Math.sin(ang * 2) * 0.22);
      p.head.rotation.set(-0.2, Math.cos(ang) * 0.25, 0);
    } else {
      // 3. Сверхзвуковой спринт по углам с высокими прыжками-рывка́ми
      const step = Math.floor(time * 4.5) % 4;
      const sub = (time * 4.5) % 1;
      const hop = Math.sin(sub * Math.PI) * 0.22;
      const corners = [
        [0.24, 0.24, Math.PI * 0.25],
        [0.76, 0.24, -Math.PI * 0.25],
        [0.76, 0.76, -Math.PI * 0.75],
        [0.24, 0.76, Math.PI * 0.75]
      ];
      const c = corners[step];
      p.root.position.set(c[0], 1.0 + hop, c[1]);
      p.root.rotation.set(-hop * 0.5, c[2], Math.sin(time * 32) * 0.14);
      p.head.rotation.set(-0.25, 0, 0);
    }
  }
};