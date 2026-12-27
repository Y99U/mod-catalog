MyCat.Audio = {
  ctx: null,

  getMaster() {
    const v = MyCat.State.data && typeof MyCat.State.data.volume === 'number'
      ? MyCat.State.data.volume
      : 0.5;
    return Math.max(0, Math.min(1, v));
  },

  cycleVolume() {
    const steps = [0, 0.25, 0.5, 0.75, 1.0];
    const cur = this.getMaster();
    let idx = steps.findIndex(s => Math.abs(s - cur) < 0.05);
    const next = steps[(idx + 1) % steps.length];
    MyCat.State.data.volume = next;
    MyCat.State.save();
    return next;
  },

  playOgg(keys, pitchMin = 0.92, pitchMax = 1.12, vol = 0.75) {
    const master = this.getMaster();
    if (master <= 0.001) return true;

    const pack = window.MyCat && window.MyCat.SOUNDS_PACK;
    if (!pack) return false;
    const list = Array.isArray(keys) ? keys : [keys];
    const available = list.filter(k => pack[k]);
    if (!available.length) return false;

    const chosen = available[Math.floor(Math.random() * available.length)];
    const audio = new Audio(pack[chosen]);
    audio.volume = Math.min(1, vol * master);
    const rate = pitchMin + Math.random() * (pitchMax - pitchMin);
    audio.preservesPitch = false;
    audio.playbackRate = rate;
    audio.play().catch(() => {});
    return true;
  },

  click() {
    this.playOgg('click', 0.98, 1.02, 0.45);
  },

  meow(pitch = 1.0) {
    if (this.playOgg(['meow1', 'meow2', 'meow3'], pitch * 0.9, pitch * 1.1, 0.7)) return;
    this.fallbackTone(520 * pitch, 0.25);
  },

  purr() {
    if (this.playOgg(['purr1', 'purr2'], 0.95, 1.05, 0.75)) return;
    this.fallbackTone(110, 0.45);
  },

  eat() {
    if (this.playOgg(['eat1', 'eat2'], 0.92, 1.12, 0.7)) return;
    this.fallbackTone(260, 0.15);
  },

  splash() {
    if (this.playOgg('splash', 0.9, 1.1, 0.65)) return;
    this.fallbackTone(320, 0.25);
  },

  xp() {
    this.playOgg('xp', 0.85, 1.25, 0.5);
  },

  levelUp() {
    if (this.playOgg('levelup', 1.0, 1.0, 0.75)) return;
    this.fallbackTone(780, 0.35);
  },

  fallbackTone(freq, dur) {
    const master = this.getMaster();
    if (master <= 0.001) return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.08 * master, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(); o.stop(this.ctx.currentTime + dur);
    } catch (e) {}
  }
};

document.addEventListener('click', (e) => {
  if (e.target.closest('.mc-btn, .mc-slot')) MyCat.Audio.click();
}, true);
