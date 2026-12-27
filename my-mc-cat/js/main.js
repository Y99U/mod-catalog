MyCat.Main = {
  scene: null,
  camera: null,
  renderer: null,
  lastTime: performance.now(),
  accDt: 0,
  boostTimer: 0,
  pixelScale: 0.58,

  init() {
    MyCat.State.init();
    const canvas = document.getElementById('scene');

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      stencil: false,
      depth: true,
      powerPreference: 'low-power'
    });
    this.renderer.setPixelRatio(1);
    this.updateSize();

    this.scene = new THREE.Scene();
    MyCat.Shaders.setup(this.scene, this.renderer);

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 36);
    this.updateCamera();

    MyCat.Room3D.init(this.scene);
    MyCat.CatModel.build(this.scene);
    MyCat.NoteBlock.init(this.scene, canvas, this.camera);
    MyCat.Interact.bind(canvas, this.camera);
    MyCat.UI.init();

    window.addEventListener('pointerdown', () => { this.boostTimer = 3.0; }, { passive: true });
    window.addEventListener('resize', () => {
      this.updateCamera();
      this.updateSize();
    });

    setInterval(() => MyCat.State.save(), 10000);
    requestAnimationFrame((t) => this.loop(t));
  },

  updateSize() {
    if (!this.renderer) return;
    const w = Math.max(240, Math.round(window.innerWidth * this.pixelScale));
    const h = Math.max(180, Math.round(window.innerHeight * this.pixelScale));
    this.renderer.setSize(w, h, false);
  },

  updateShadows() {},
  enableCatShadows() {},

  updateCamera() {
    if (!this.camera) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera.aspect = aspect;

    if (aspect < 0.85) {
      const zoomOut = Math.min(1.65, 0.85 / Math.max(0.42, aspect));
      this.camera.fov = 52;
      this.camera.position.set(1.85 * zoomOut, 2.35 + (zoomOut - 1) * 0.45, 2.85 * zoomOut);
      this.camera.lookAt(0.35, 1.38, 0.35);
    } else {
      this.camera.fov = 42;
      this.camera.position.set(1.85, 2.35, 2.85);
      this.camera.lookAt(0.45, 1.42, 0.45);
    }
    this.camera.updateProjectionMatrix();
  },

  getTargetStep() {
    const st = MyCat.State.data;
    if (this.boostTimer > 0) return 0.0155;
    if (MyCat.CatAnim && MyCat.CatAnim.actionTimer > 0) return 0.0155;
    if (MyCat.CatPotions && MyCat.CatPotions.active) return 0.0155;
    if (MyCat.RoomFX && MyCat.RoomFX.particles.length > 0) return 0.0155;
    if (MyCat.RoomWindow && MyCat.RoomWindow.activeMob) return 0.0155;
    if (st.room === 'bed' && st.sleeping) return 0.052;
    return 0.032;
  },

  loop(now) {
    requestAnimationFrame((nx) => this.loop(nx));
    if (document.hidden) {
      this.lastTime = now;
      return;
    }

    const rawDt = Math.min(0.1, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (this.boostTimer > 0) this.boostTimer -= rawDt;

    this.accDt += rawDt;
    if (this.accDt < this.getTargetStep()) return;

    const dt = this.accDt;
    this.accDt = 0;
    const t = now / 1000;

    MyCat.Shaders.update(dt, t);
    MyCat.CatAnim.update(dt, t);
    MyCat.CatPotions.update(dt, t);
    MyCat.NoteBlock.update(dt);
    MyCat.Room3D.update(dt, t);
    MyCat.UI.updateHUD();

    this.renderer.render(this.scene, this.camera);
  }
};

window.addEventListener('DOMContentLoaded', () => MyCat.Main.init());
