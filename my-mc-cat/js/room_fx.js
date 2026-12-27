MyCat.RoomFX = {
  group: new THREE.Group(),
  particles: [],
  matCache: {},

  init(scene) {
    scene.add(this.group);
  },

  getParticleMat(type) {
    if (this.matCache[type]) return this.matCache[type];

    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const map = {
      heart: ['particle_heart'],
      bubble: ['particle_bubble', 'particle_splash_0'],
      fire: ['particle_flame', 'particle_lava'],
      happy: ['particle_happy_villager', 'particle_glint'],
      freeze: ['particle_snowflake_0', 'particle_drip_fall'],
      note: ['particle_note']
    };

    const keys = map[type] || ['particle_heart'];
    const found = pack && keys.find(k => pack[k]);

    if (found) {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      img.onload = () => { tex.needsUpdate = true; };
      img.src = pack[found];

      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.1
      });
      this.matCache[type] = mat;
      return mat;
    }

    const fallbackColors = { heart: '#ff2a55', bubble: '#ffffff', fire: '#ff6600', happy: '#55ff55', freeze: '#80e5ff', note: '#ffff55' };
    const mat = new THREE.SpriteMaterial({ color: fallbackColors[type] || '#ff2a55' });
    this.matCache[type] = mat;
    return mat;
  },

  spawn(typeOrColor, count = 8, yBase = 1.45) {
    const typeMap = {
      '#ff4d6d': 'heart',
      '#ffffff': 'bubble',
      '#4cc9f0': 'bubble',
      '#ff5500': 'fire',
      '#55ff55': 'happy',
      '#90e0ef': 'freeze'
    };
    const type = typeMap[typeOrColor] || typeOrColor;
    const mat = this.getParticleMat(type);

    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(mat);
      const sz = 0.22 + Math.random() * 0.1;
      sp.scale.set(sz, sz, 1);
      sp.position.set(
        0.5 + (Math.random() - 0.5) * 0.85,
        yBase + Math.random() * 0.35,
        0.5 + (Math.random() - 0.5) * 0.85
      );
      this.group.add(sp);
      this.particles.push({
        mesh: sp,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.65 + Math.random() * 0.6,
        life: 1.0 + Math.random() * 0.35
      });
    }
  },

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) {
        this.group.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }
};
