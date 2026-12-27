MyCat.NoteBlock = {
  mesh: null,
  raycaster: new THREE.Raycaster(),
  bounceTimer: 0,
  noteStep: 0,
  // Частоты ванильной гаммы нотного блока Minecraft (F#3 -> F#4)
  NOTES: [185.0, 207.65, 233.08, 246.94, 277.18, 311.13, 349.23, 369.99, 415.30, 466.16, 493.88, 554.37, 622.25, 698.46, 739.99],

  init(scene, canvas, camera) {
    if (this.mesh) scene.remove(this.mesh);

    const mat = MyCat.RoomBlocks.getMat('note_block', '#6b4228', false);
    this.mesh = new THREE.Mesh(MyCat.RoomBlocks.unitCubeGeo, mat);
    this.mesh.position.set(0.5, 0.5, 1.5);
    scene.add(this.mesh);

    if (canvas && camera) {
      canvas.addEventListener('pointerup', (e) => {
        if (!this.mesh || !this.mesh.visible) return;
        if (MyCat.Interact && MyCat.Interact.petDist >= 20) return;

        const ndc = new THREE.Vector2(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, camera);
        if (this.raycaster.intersectObject(this.mesh, false).length > 0) {
          this.playNote();
        }
      });
    }
  },

  play() {
    this.playNote();
  },

  playNote() {
    const st = MyCat.State.data;
    st.sleeping = false;
    this.bounceTimer = 0.28;

    const pitch = 0.75 + (this.noteStep % 12) * 0.055;
    const freq = this.NOTES[this.noteStep % this.NOTES.length];
    this.noteStep++;

    // Пробуем ванильный звук нотного блока из пакета, если нет — чистый тембр арфы/пианино MC
    const playedOgg = MyCat.Audio.playOgg(['note_harp', 'note_pling', 'note_block'], pitch, pitch, 0.85);
    if (!playedOgg) {
      this.playHarpTone(freq);
    }

    // Запускаем танец кота под музыку!
    MyCat.CatAnim.trigger('dance', 3.2);
    MyCat.Room3D.spawnFX('note', 5, 1.35);
    MyCat.State.addXp(5);
  },

  playHarpTone(freq) {
    const master = MyCat.Audio.getMaster();
    if (master <= 0.001) return;
    try {
      if (!MyCat.Audio.ctx) {
        MyCat.Audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = MyCat.Audio.ctx;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22 * master, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.66);
      osc2.stop(now + 0.66);
    } catch (e) {}
  },

  update(dt) {
    if (!this.mesh) return;
    const st = MyCat.State.data;
    // Показываем нотный блок в зале и спальне
    this.mesh.visible = (st.room === 'living' || st.room === 'bed');

    if (this.bounceTimer > 0) {
      this.bounceTimer = Math.max(0, this.bounceTimer - dt);
      const k = Math.sin((1 - this.bounceTimer / 0.28) * Math.PI);
      this.mesh.position.y = 0.5 + k * 0.12;
      this.mesh.scale.set(1 + k * 0.06, 1 - k * 0.06, 1 + k * 0.06);
    } else {
      this.mesh.position.y = 0.5;
      this.mesh.scale.set(1, 1, 1);
    }
  }
};
