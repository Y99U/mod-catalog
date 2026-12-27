MyCat.NoteBlock = {
  mesh: null,
  noteIndex: 0,
  danceTimer: 0,
  pulse: 0,
  raycaster: new THREE.Raycaster(),

  init(scene, canvas, camera) {
    const m = MyCat.RoomBlocks.place(scene, -1, 0, 0, 'note_block', '#6b4226');
    m.name = 'mc_noteblock';
    this.mesh = m;

    canvas.addEventListener('pointerup', (e) => {
      if (!this.mesh || !this.mesh.visible) return;
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, camera);
      if (this.raycaster.intersectObject(this.mesh).length > 0) {
        this.playNote();
      }
    });
  },

  playNote() {
    const st = MyCat.State.data;
    if (st.sleeping) {
      st.sleeping = false;
      MyCat.UI.renderTray();
    }

    const pitch = Math.pow(2, (this.noteIndex - 12) / 12);
    this.noteIndex = (this.noteIndex + 1) % 25;
    this.pulse = 1.0;
    this.danceTimer = 3.2;

    this.playHarpTone(pitch);
    this.spawnColoredNote(this.noteIndex / 24);
    MyCat.CatAnim.trigger('dance', 3.2);
    MyCat.State.addXp(5);
  },

  playHarpTone(pitch) {
    const master = MyCat.Audio.getMaster();
    if (master <= 0.001) return;
    try {
      const ctx = MyCat.Audio.ctx || (MyCat.Audio.ctx = new (window.AudioContext || window.webkitAudioContext)());
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = 370 * pitch;
      g.gain.setValueAtTime(0.16 * master, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.45);
    } catch (e) {}
  },

  spawnColoredNote(hueRatio) {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = pack && pack['particle_note'];
    const col = new THREE.Color().setHSL(hueRatio * 0.85, 0.95, 0.6);

    let mat;
    if (uri) {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
      img.onload = () => { tex.needsUpdate = true; };
      img.src = uri;
      mat = new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, alphaTest: 0.1 });
    } else {
      mat = new THREE.SpriteMaterial({ color: col });
    }

    const sp = new THREE.Sprite(mat);
    sp.scale.set(0.28, 0.28, 1);
    sp.position.set(-0.5, 1.25, 0.5);
    MyCat.RoomFX.group.add(sp);
    MyCat.RoomFX.particles.push({ mesh: sp, vx: 0, vy: 1.1, life: 0.95 });
  },

  update(dt) {
    if (!this.mesh) return;
    this.mesh.visible = (MyCat.State.data.room === 'living');
    if (this.pulse > 0) {
      this.pulse = Math.max(0, this.pulse - dt * 5);
      const sc = 1 + Math.sin(this.pulse * Math.PI) * 0.12;
      this.mesh.scale.set(sc, sc, sc);
    }
  }
};
