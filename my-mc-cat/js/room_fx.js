MyCat.RoomFX = {
  pool: [],
  activeCount: 0,
  matCache: {},
  sharedGeo: null,

  init(scene) {
    this.pool = [];
    this.activeCount = 0;
    this.sharedGeo = new THREE.PlaneGeometry(0.24, 0.24);

    // Заранее создаём пул из 28 частиц — во время игры память больше не выделяется
    for (let i = 0; i < 28; i++) {
      const mesh = new THREE.Mesh(this.sharedGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      mesh.visible = false;
      scene.add(mesh);
      this.pool.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 1,
        vx: 0, vy: 0, vz: 0
      });
    }
  },

  getMat(type) {
    if (this.matCache[type]) return this.matCache[type];
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const mapKeys = {
      heart: 'particle_heart',
      happy: 'particle_heart',
      note: 'particle_note',
      bubble: 'particle_bubble',
      fire: 'particle_flame',
      freeze: 'item_snowball'
    };
    const key = mapKeys[type] || type;
    const uri = pack && pack[key];

    let mat;
    if (uri) {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      img.onload = () => { tex.needsUpdate = true; };
      img.src = uri;
      mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, depthWrite: false });
    } else {
      mat = new THREE.MeshBasicMaterial({ color: type || '#ff4d6d', transparent: true, depthWrite: false });
    }
    this.matCache[type] = mat;
    return mat;
  },

  spawn(type, count = 8, yBase = 1.45) {
    const mat = this.getMat(type);
    const cam = MyCat.Main && MyCat.Main.camera;
    let spawned = 0;

    for (let i = 0; i < this.pool.length && spawned < count; i++) {
      const p = this.pool[i];
      if (p.active) continue;

      p.active = true;
      p.life = 0;
      p.maxLife = 0.65 + Math.random() * 0.45;
      p.vx = (Math.random() - 0.5) * 0.9;
      p.vy = 0.75 + Math.random() * 0.65;
      p.vz = (Math.random() - 0.5) * 0.9;

      p.mesh.material = mat;
      p.mesh.position.set(
        0.5 + (Math.random() - 0.5) * 0.55,
        yBase + Math.random() * 0.25,
        0.5 + (Math.random() - 0.5) * 0.55
      );
      p.mesh.scale.setScalar(0.85 + Math.random() * 0.4);
      if (cam) p.mesh.quaternion.copy(cam.quaternion);
      p.mesh.visible = true;

      this.activeCount++;
      spawned++;
    }
  },

  update(dt) {
    if (this.activeCount === 0) return;
    const cam = MyCat.Main && MyCat.Main.camera;

    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        this.activeCount--;
        continue;
      }

      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 0.45 * dt;

      const s = 1.0 - (p.life / p.maxLife) * 0.45;
      p.mesh.scale.setScalar(s);
      if (cam) p.mesh.quaternion.copy(cam.quaternion);
    }
  },

  get particles() {
    return this.activeCount > 0 ? [1] : [];
  }
};
