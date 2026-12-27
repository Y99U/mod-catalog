MyCat.Main = {
  scene: null,
  camera: null,
  renderer: null,
  lastTime: performance.now(),

  init() {
    MyCat.State.init();
    const canvas = document.getElementById('scene');

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    MyCat.Shaders.setup(this.scene, this.renderer);

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
    this.updateCamera();

    MyCat.Room3D.init(this.scene);
    MyCat.CatModel.build(this.scene);
    MyCat.NoteBlock.init(this.scene, canvas, this.camera);
    this.enableCatShadows();
    MyCat.Interact.bind(canvas, this.camera);
    MyCat.UI.init();

    window.addEventListener('resize', () => {
      this.updateCamera();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    setInterval(() => MyCat.State.save(), 10000);
    requestAnimationFrame((t) => this.loop(t));
  },

  updateCamera() {
    if (!this.camera) return;
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera.aspect = aspect;

    // Если экран вертикальный (телефон), отодвигаем камеру и расширяем обзор, чтобы всё влезло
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

  enableCatShadows() {
    if (!MyCat.CatModel.root) return;
    MyCat.CatModel.root.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = false;
      }
    });
  },

  loop(now) {
    const dt = Math.min(0.1, Math.max(0.008, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const t = now / 1000;

    MyCat.Shaders.update(dt, t);
    MyCat.CatAnim.update(dt, t);
    MyCat.CatPotions.update(dt, t);
    MyCat.NoteBlock.update(dt);
    MyCat.Room3D.update(dt);
    MyCat.UI.updateHUD();

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((nx) => this.loop(nx));
  }
};

window.addEventListener('DOMContentLoaded', () => MyCat.Main.init());
