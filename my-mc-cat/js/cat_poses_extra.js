MyCat.CatPosesExtra = {
  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  apply(p, s, action, time, progress, v) {
    if (action === 'stretch') {
      const k = Math.sin(progress * Math.PI);
      const ease = k * k * (3 - 2 * k);

      if (v === 0) {
        p.bodyPivot.position.y = this.lerp(10.6, 8.6, ease) * s;
        p.bodyPivot.position.z = this.lerp(4.0, 3.6, ease) * s;
        p.bodyPivot.rotation.x = this.lerp(-0.74, 0.28, ease);
        p.head.position.y = this.lerp(12.2, 8.8, ease) * s;
        p.head.position.z = this.lerp(5.2, 6.4, ease) * s;
        p.head.rotation.set(this.lerp(0, 0.38, ease), 0, Math.sin(time * 6) * 0.05 * ease);
        p.fl.position.set(-1.1 * s, this.lerp(9.8, 8.4, ease) * s, this.lerp(3.8, 4.4, ease) * s);
        p.fr.position.set(1.1 * s, this.lerp(9.8, 8.4, ease) * s, this.lerp(3.8, 4.4, ease) * s);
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
      } else if (v === 1) {
        p.bodyPivot.position.y = this.lerp(10.6, 12.2, ease) * s;
        p.bodyPivot.rotation.x = this.lerp(-0.74, -1.05, ease);
        p.head.position.y = this.lerp(12.2, 14.0, ease) * s;
        p.head.rotation.set(this.lerp(0, -0.48, ease), 0, Math.sin(time * 14) * 0.04 * ease);
        p.fl.position.y = this.lerp(9.8, 13.0, ease) * s;
        p.fr.position.y = this.lerp(9.8, 13.0, ease) * s;
        p.fl.rotation.set(this.lerp(-0.04, -2.6, ease), 0, -0.25 * ease);
        p.fr.rotation.set(this.lerp(-0.04, -2.6, ease), 0, 0.25 * ease);
        p.tail1.rotation.z = Math.sin(time * 16) * 0.2 * ease;
      } else {
        p.bodyPivot.rotation.x = this.lerp(-0.74, -0.45, ease);
        p.head.position.y = this.lerp(12.2, 11.6, ease) * s;
        p.head.position.z = this.lerp(5.2, 6.0, ease) * s;
        p.head.rotation.set(this.lerp(0, -0.35, ease), 0, Math.sin(time * 10) * 0.06 * ease);
        p.fl.position.z = this.lerp(3.8, 4.8, ease) * s;
        p.fr.position.z = this.lerp(3.8, 4.8, ease) * s;
        p.fl.rotation.x = this.lerp(-0.04, -0.55, ease);
        p.fr.rotation.x = this.lerp(-0.04, -0.55, ease);
        if (p.tongue && ease > 0.35) {
          p.tongue.visible = true;
          p.tongue.rotation.x = 0.45;
          p.tongue.position.z = 3.3 * s;
        }
        p.tail1.rotation.x = this.lerp(-1.18, -0.55, ease);
      }
    } else if (action === 'eat') {
      if (v === 0) {
        p.head.rotation.x = 0.45 + Math.sin(time * 18) * 0.22;
        if (p.tongue) {
          p.tongue.visible = Math.sin(time * 18) > 0;
          p.tongue.position.z = 3.2 * s;
        }
      } else if (v === 1) {
        MyCat.CatSkin.setBlink(true);
        p.head.rotation.set(0.25 + Math.sin(time * 12) * 0.12, Math.sin(time * 5) * 0.25, Math.cos(time * 5) * 0.15);
        p.tail1.rotation.z = Math.sin(time * 9) * 0.45;
        if (p.tongue) {
          p.tongue.visible = Math.sin(time * 10) > 0.3;
          p.tongue.position.z = 3.1 * s;
        }
      } else {
        MyCat.CatSkin.setBlink(true);
        p.root.position.y += Math.abs(Math.sin(time * 8)) * 0.05;
        p.head.position.y = 11.7 * s;
        p.head.position.z = 5.7 * s;
        p.head.rotation.set(0.42 + Math.sin(time * 16) * 0.2, 0, Math.sin(time * 8) * 0.12);
        p.tail1.rotation.z = Math.sin(time * 14) * 0.55;
        if (p.tongue) {
          p.tongue.visible = Math.sin(time * 16) > 0;
          p.tongue.position.z = 3.2 * s;
        }
      }
    } else if (action === 'poke') {
      if (v === 0) {
        p.root.rotation.z = Math.sin(time * 24) * 0.18;
        p.head.rotation.x = -0.25;
      } else if (v === 1) {
        const hop = Math.sin(progress * Math.PI);
        p.root.position.y += hop * 0.28;
        p.bodyPivot.rotation.x = -0.74 - hop * 0.22;
        p.head.rotation.set(-0.35 * hop, 0, Math.sin(time * 30) * 0.12);
        p.fl.rotation.x = -0.8 * hop;
        p.fr.rotation.x = -0.8 * hop;
        p.tail1.rotation.x = -1.18 + hop * 0.9;
      } else {
        const swat = Math.sin(time * 20);
        p.head.rotation.set(0.15, 0.25, -0.25);
        p.fl.position.set(-1.2 * s, 11.2 * s, 4.8 * s);
        p.fl.rotation.set(-1.6 + swat * 0.65, 0.2, -0.4);
        p.tail1.rotation.z = Math.sin(time * 18) * 0.55;
      }
    } else if (action === 'wash') {
      if (v === 0) {
        // 1. Встряхивается всем телом («брр!»)
        p.root.rotation.z = Math.sin(time * 22) * 0.14;
        p.head.rotation.z = -Math.sin(time * 22) * 0.25;
        p.tail1.rotation.z = Math.sin(time * 22) * 0.5;
      } else if (v === 1) {
        // 2. Зажмуривается и быстро мотает головой от холода/брызг
        MyCat.CatSkin.setBlink(true);
        const shiver = Math.sin(time * 28);
        p.head.position.y = 11.8 * s;
        p.head.rotation.set(0.35, shiver * 0.35, shiver * 0.2);
        p.tail1.rotation.z = shiver * 0.4;
      } else {
        // 3. Отряхивает правую лапку в сторону, не задевая голову
        const shake = Math.sin(time * 26);
        p.head.rotation.set(0.2, -0.2, 0.15);
        p.fr.position.set(1.6 * s, 10.1 * s, 4.3 * s);
        p.fr.rotation.set(-0.55, -0.2, 0.45 + shake * 0.35);
        p.tail1.rotation.z = Math.sin(time * 12) * 0.35;
      }
    }
  }
};