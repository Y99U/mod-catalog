MyCat.CatAnim = {
  action: 'idle',
  variant: 0,
  idleVariant: 0,
  sleepVariant: 0,
  wasSleeping: false,
  timer: 0,
  duration: 1.8,
  idleAutoTimer: 4.5,
  idleVariantTimer: 9.0,
  blinkTimer: 3.5,
  headTimer: 1.5,
  targetLookX: 0,
  targetLookY: 0,
  lookX: 0,
  lookY: 0,

  setLookTarget() {},

  pickVariant(type) {
    if (type === 'dance') {
      const count = (MyCat.CatDances && MyCat.CatDances.COUNT) || 10;
      let next = Math.floor(Math.random() * count);
      if (count > 1 && next === this.variant) next = (next + 1) % count;
      return next;
    }
    let next = Math.floor(Math.random() * 3);
    if (next === this.variant) next = (next + 1) % 3;
    return next;
  },

  trigger(type, duration = 2.4, forcedVariant = null) {
    this.action = type;
    this.variant = forcedVariant !== null ? forcedVariant : this.pickVariant(type);
    this.duration = type === 'dance' ? Math.max(duration, 3.6) : duration;
    this.timer = this.duration;
    this.idleAutoTimer = 6.0 + Math.random() * 4.0;
  },

  update(dt, time) {
    const p = MyCat.CatModel.parts;
    if (!p || !p.root) return;

    const s = 0.072;
    const st = MyCat.State.data;

    if (st.isBaby) {
      p.root.scale.set(0.62, 0.62, 0.62);
      p.head.scale.set(1.38, 1.38, 1.38);
    } else {
      const scale = Math.min(1.16, 0.9 + (st.level - 1) * 0.035);
      p.root.scale.set(scale, scale, scale);
      p.head.scale.set(1, 1, 1);
    }

    p.root.position.x = 0.5;
    p.root.position.z = 0.5;

    const breath = Math.sin(time * 2.8) * 0.022;
    p.bodyPivot.scale.set(1 + breath, 1 + breath * 1.2, 1);

    const isSleeping = Boolean(st.sleeping && st.room === 'bed');
    if (isSleeping) {
      if (!this.wasSleeping) {
        this.wasSleeping = true;
        this.sleepVariant = Math.floor(Math.random() * 3);
      }
      MyCat.CatPoses.applySleep(p, s, time, dt, this.sleepVariant);
      if (st.isBaby) p.head.position.y = 3.9 * s;
      return;
    }
    this.wasSleeping = false;

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) this.blinkTimer = 3.8 + Math.random() * 3.0;
    const closed = this.action === 'happy' || this.action === 'stretch' || this.action === 'groom';
    if (MyCat.CatModel.setBlink) MyCat.CatModel.setBlink(closed || this.blinkTimer < 0.11);

    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.action = 'idle';
        this.idleVariant = Math.floor(Math.random() * 3);
      }
    } else {
      this.idleVariantTimer -= dt;
      if (this.idleVariantTimer <= 0) {
        this.idleVariantTimer = 8.0 + Math.random() * 6.0;
        this.idleVariant = (this.idleVariant + 1) % 3;
      }

      this.idleAutoTimer -= dt;
      if (this.idleAutoTimer <= 0) {
        const auto = ['groom', 'scratch', 'stretch'];
        this.trigger(auto[Math.floor(Math.random() * auto.length)], 2.6);
      }
    }

    this.headTimer -= dt;
    if (this.headTimer <= 0) {
      this.headTimer = 1.4 + Math.random() * 2.8;
      this.targetLookX = Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * 0.95;
      this.targetLookY = Math.random() < 0.35 ? 0 : (Math.random() - 0.4) * 0.55;
    }
    this.lookX += (this.targetLookX - this.lookX) * Math.min(1, dt * 4.5);
    this.lookY += (this.targetLookY - this.lookY) * Math.min(1, dt * 4.5);

    const damp = Math.min(1, dt * 10);
    p.root.rotation.x += (0 - p.root.rotation.x) * damp;
    p.root.rotation.y += (0 - p.root.rotation.y) * damp;
    p.root.rotation.z += (0 - p.root.rotation.z) * damp;

    MyCat.CatPoses.applySitBase(p, s, time, this.idleVariant);
    if (st.isBaby) p.head.position.set(0, 13.0 * s, 5.6 * s);

    if (this.action === 'idle' || this.action === 'happy') {
      p.head.rotation.set(-this.lookY, this.lookX, this.lookX * 0.12);
    }

    const progress = this.duration > 0 ? Math.max(0, Math.min(1, 1 - this.timer / this.duration)) : 1;
    MyCat.CatPoses.applyAction(p, s, this.action, time, progress, this.variant);
  }
};