MyCat.WindowMobs = {
  MOBS: [
    { id: 'creeper',  tex: 'mob_creeper',  type: 'creeper',  h64: false },
    { id: 'zombie',   tex: 'mob_zombie',   type: 'humanoid', h64: true },
    { id: 'skeleton', tex: 'mob_skeleton', type: 'skeleton', h64: false },
    { id: 'enderman', tex: 'mob_enderman', type: 'enderman', h64: false },
    { id: 'pig',      tex: 'mob_pig',      type: 'pig',      h64: false },
    { id: 'sheep',    tex: 'mob_sheep',    type: 'sheep',    h64: false },
    { id: 'villager', tex: 'mob_villager', type: 'villager', h64: true }
  ],

  boxUV(w, h, d, u, v, texW, texH) {
    const s = 1 / 16;
    const geo = new THREE.BoxGeometry(w * s, h * s, d * s);
    const uv = geo.attributes.uv;
    const set = (f, x1, y1, x2, y2) => {
      const i = f * 4;
      uv.setXY(i, x1 / texW, y1 / texH); uv.setXY(i + 1, x2 / texW, y1 / texH);
      uv.setXY(i + 2, x1 / texW, y2 / texH); uv.setXY(i + 3, x2 / texW, y2 / texH);
    };
    set(0, u + d + w, v + d, u + d + w + d, v + d + h);
    set(1, u, v + d, u + d, v + d + h);
    set(2, u + d, v, u + d + w, v + d);
    set(3, u + d + w, v, u + d + w + w, v + d);
    set(4, u + d, v + d, u + d + w, v + d + h);
    set(5, u + d + w + d, v + d, u + 2 * d + 2 * w, v + d + h);
    uv.needsUpdate = true;
    return geo;
  },

  buildMesh(cfg) {
    const grp = new THREE.Group();
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = cfg.tex && pack && pack[cfg.tex];
    const texW = 64, texH = cfg.h64 ? 64 : 32;

    let mat;
    if (uri) {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
      tex.flipY = false;
      img.onload = () => { tex.needsUpdate = true; };
      img.src = uri;
      mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.1 });
    } else {
      mat = new THREE.MeshLambertMaterial({ color: '#4caf50' });
    }

    const s = 1 / 16;
    const legs = [], arms = [];

    const addLimb = (w, h, d, u, v, px, py, pz, list, customMat = mat) => {
      const pivot = new THREE.Group();
      pivot.position.set(px * s, py * s, pz * s);
      const mesh = new THREE.Mesh(this.boxUV(w, h, d, u, v, texW, texH), customMat);
      mesh.position.set(0, -(h * 0.5) * s, 0);
      pivot.add(mesh);
      grp.add(pivot);
      list.push(pivot);
      return pivot;
    };

    const addPart = (w, h, d, u, v, x, y, z, parent = grp, customMat = mat) => {
      const m = new THREE.Mesh(this.boxUV(w, h, d, u, v, texW, texH), customMat);
      m.position.set(x * s, y * s, z * s);
      parent.add(m);
      return m;
    };

    const headPivot = new THREE.Group();
    grp.add(headPivot);
    grp.userData = { head: headPivot, legs, arms, type: cfg.type };

    if (cfg.type === 'creeper') {
      addLimb(4, 6, 4, 0, 16, -2, 6,  4, legs);
      addLimb(4, 6, 4, 0, 16,  2, 6,  4, legs);
      addLimb(4, 6, 4, 0, 16, -2, 6, -4, legs);
      addLimb(4, 6, 4, 0, 16,  2, 6, -4, legs);
      addPart(8, 12, 4, 16, 16, 0, 12, 0, grp);
      headPivot.position.set(0, 18 * s, 0);
      addPart(8, 8, 8, 0, 0, 0, 4, 0, headPivot);
    } else if (cfg.type === 'humanoid' || cfg.type === 'skeleton') {
      const lw = cfg.type === 'skeleton' ? 2 : 4;
      addLimb(lw, 12, lw, 0, 16, -2, 12, 0, legs);
      addLimb(lw, 12, lw, 0, 16,  2, 12, 0, legs);
      addPart(8, 12, 4, 16, 16, 0, 18, 0, grp);
      const aL = addLimb(lw, 12, lw, 40, 16, -(4 + lw * 0.5), 22, 0, arms);
      const aR = addLimb(lw, 12, lw, 40, 16,  (4 + lw * 0.5), 22, 0, arms);
      aL.rotation.x = -Math.PI / 2;
      aR.rotation.x = -Math.PI / 2;
      if (cfg.type === 'skeleton') {
        aL.rotation.y = 0.28;
        aR.rotation.y = -0.15;
        MyCat.MobBuilders.attachBow(aR);
      }
      headPivot.position.set(0, 24 * s, 0);
      addPart(8, 8, 8, 0, 0, 0, 4, 0, headPivot);
    } else if (cfg.type === 'enderman') {
      addLimb(2, 24, 2, 56, 0, -2, 24, 0, legs);
      addLimb(2, 24, 2, 56, 0,  2, 24, 0, legs);
      addPart(8, 12, 4, 32, 16, 0, 28, 0, grp);
      addLimb(2, 24, 2, 56, 0, -5, 34, 0, arms);
      addLimb(2, 24, 2, 56, 0,  5, 34, 0, arms);

      headPivot.position.set(0, 34 * s, 0);
      const darkSkin = new THREE.MeshLambertMaterial({ color: '#141418' });
      const mouthInside = new THREE.MeshBasicMaterial({ color: '#2b0938' });

      // Верхняя голова + тёмная маска на месте старых белых глаз из текстуры + внутренняя пасть + челюсть
      addPart(8, 8, 8, 0, 0, 0, 4.2, 0, headPivot, mat);
      addPart(8.04, 2.2, 0.2, 0, 0, 0, 3.8, 3.96, headPivot, darkSkin);
      addPart(7.2, 2.5, 7.2, 0, 0, 0, 2.6, 0, headPivot, mouthInside);
      const jaw = addPart(7.8, 3.0, 7.8, 0, 0, 0, 1.8, 0, headPivot, darkSkin);
      grp.userData.jaw = jaw;

      // Ванильные глаза Эндермена 3x1 пикселя: светло-розовые края (#f0a8ff) и фиолетовый зрачок посередине (#b829e3)
      const eyeSide = new THREE.MeshBasicMaterial({ color: '#f0a8ff' });
      const eyePupil = new THREE.MeshBasicMaterial({ color: '#b829e3' });
      addPart(3, 1, 0.15, 0, 0, -2.5, 3.8, 4.08, headPivot, eyeSide);
      addPart(3, 1, 0.15, 0, 0,  2.5, 3.8, 4.08, headPivot, eyeSide);
      addPart(1, 1, 0.20, 0, 0, -2.5, 3.8, 4.10, headPivot, eyePupil);
      addPart(1, 1, 0.20, 0, 0,  2.5, 3.8, 4.10, headPivot, eyePupil);
    } else if (cfg.type === 'villager') {
      MyCat.MobBuilders.buildFarmer(grp, headPivot, legs, mat, addLimb, addPart);
    } else if (cfg.type === 'sheep') {
      MyCat.MobBuilders.buildSheep(grp, headPivot, legs, addLimb, addPart);
    } else if (cfg.type === 'pig') {
      MyCat.MobBuilders.buildPig(grp, headPivot, legs, mat, addLimb, addPart);
    }

    return grp;
  },

  animateWalk(mob, time, walking, speedMult = 1.0) {
    if (!mob || !mob.userData) return;
    const { legs, arms, type, jaw } = mob.userData;
    const swing = walking ? Math.sin(time * 9 * speedMult) * 0.55 : 0;

    if (legs && legs.length >= 2) {
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      if (legs.length === 4) {
        legs[2].rotation.x = -swing;
        legs[3].rotation.x = swing;
      }
    }
    if (arms && arms.length === 2) {
      if (type === 'humanoid' || type === 'skeleton') {
        arms[0].rotation.x = -Math.PI / 2 + swing * 0.18;
        arms[1].rotation.x = -Math.PI / 2 - swing * 0.18;
      } else {
        arms[0].rotation.x = -swing * 0.6;
        arms[1].rotation.x = swing * 0.6;
      }
    }
    if (jaw) {
      const s = 1 / 16;
      jaw.position.y = (walking ? 1.85 : 1.35 + Math.sin(time * 7) * 0.25) * s;
    }
  }
};
