MyCat.WindowFoliage = {
  grassBlades: [],
  lastFgNight: null,

  makeFallbackGrassTex() {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const ctx = c.getContext('2d');
    const blades = [
      [1, 10, '#4f9c24'], [2, 7, '#64b832'], [4, 5, '#78cc40'],
      [6, 8, '#4f9c24'],  [8, 4, '#64b832'], [10, 6, '#78cc40'],
      [12, 9, '#4f9c24'], [14, 7, '#64b832'], [5, 11, '#3e801b'], [11, 11, '#3e801b']
    ];
    blades.forEach(([x, topY, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, topY, 1, 16 - topY);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  },

  getMats() {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const makeTexMat = (key, tint) => {
      const uri = pack && pack[key];
      if (!uri) return null;
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
      img.onload = () => { tex.needsUpdate = true; };
      img.src = uri;
      const mat = new THREE.MeshBasicMaterial({ map: tex, color: tint, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
      mat.userData.dayColor = mat.color.clone();
      return mat;
    };

    const grassMat = makeTexMat('short_grass', '#9ef056') || (() => {
      const m = new THREE.MeshBasicMaterial({ map: this.makeFallbackGrassTex(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
      m.userData.dayColor = m.color.clone();
      return m;
    })();
    const poppyMat = makeTexMat('poppy', '#ffffff') || grassMat;
    const dandMat  = makeTexMat('dandelion', '#ffffff') || poppyMat;
    return { grassMat, poppyMat, dandMat };
  },

  spawn(group) {
    this.grassBlades = [];
    this.lastFgNight = null;
    const { grassMat, poppyMat, dandMat } = this.getMats();
    const spots = [
      [-1.08, 0.96, -5.18, 'grass'],
      [-0.68, 0.96, -5.08, 'poppy'],
      [-0.25, 0.96, -5.20, 'grass'],
      [0.18,  0.96, -5.08, 'dand'],
      [0.52,  0.96, -5.22, 'grass']
    ];

    spots.forEach(([gx, gy, gz, kind]) => {
      const tuft = new THREE.Group();
      tuft.position.set(gx, gy, gz);
      const isFlower = kind !== 'grass';
      const h = isFlower ? 0.56 : 0.74;
      const mat = kind === 'poppy' ? poppyMat : (kind === 'dand' ? dandMat : grassMat);
      const blades = [];

      [Math.PI / 4, -Math.PI / 4].forEach(rot => {
        const geo = new THREE.PlaneGeometry(0.68, h);
        const pos = geo.attributes.position;
        const baseX = new Float32Array(pos.count);
        const baseZ = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) {
          baseX[i] = pos.getX(i);
          baseZ[i] = pos.getZ(i);
        }
        geo.userData = { baseX, baseZ };

        const blade = new THREE.Mesh(geo, mat);
        blade.position.y = h * 0.5;
        blade.rotation.y = rot;
        tuft.add(blade);
        blades.push({ geo, rot });
      });

      group.add(tuft);
      this.grassBlades.push({ gx, gz, blades, mat });
    });
  },

  update(time, isNight) {
    if (this.grassBlades.length === 0) return;
    if (this.lastFgNight !== isNight) {
      this.lastFgNight = isNight;
      const mR = isNight ? 0.28 : 1.0, mG = isNight ? 0.34 : 1.0, mB = isNight ? 0.58 : 1.0;
      this.grassBlades.forEach(g => {
        if (g.mat && g.mat.userData && g.mat.userData.dayColor) {
          const dc = g.mat.userData.dayColor;
          g.mat.color.setRGB(dc.r * mR, dc.g * mG, dc.b * mB);
        }
      });
    }

    this.grassBlades.forEach(g => {
      const waveX = (Math.sin(time * 2.1 + g.gx * 1.6 + g.gz * 1.1) * 0.65 +
                     Math.sin(time * 3.7 + g.gx * 2.4) * 0.35) * 0.042;
      const waveZ = Math.cos(time * 1.8 + g.gz * 1.5 + g.gx * 0.9) * 0.022;

      g.blades.forEach(({ geo, rot }) => {
        const pos = geo.attributes.position;
        const { baseX, baseZ } = geo.userData;
        const cosR = Math.cos(rot), sinR = Math.sin(rot);
        const localDx = waveX * cosR - waveZ * sinR;
        const localDz = waveX * sinR + waveZ * cosR;

        for (let i = 0; i < 2; i++) {
          pos.setX(i, baseX[i] + localDx);
          pos.setZ(i, baseZ[i] + localDz);
        }
        pos.needsUpdate = true;
      });
    });
  }
};
