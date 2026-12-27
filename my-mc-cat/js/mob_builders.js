MyCat.MobBuilders = {
  pigTexCache: null,

  makeTexMat(key, fallbackColor, alpha = false) {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = pack && pack[key];
    if (!uri) return new THREE.MeshLambertMaterial({ color: fallbackColor });
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.flipY = false;
    img.onload = () => { tex.needsUpdate = true; };
    img.src = uri;
    return new THREE.MeshLambertMaterial({
      map: tex,
      transparent: alpha,
      alphaTest: alpha ? 0.1 : 0,
      side: alpha ? THREE.DoubleSide : THREE.FrontSide
    });
  },

  getPigMat() {
    if (this.pigTexCache) return this.pigTexCache;

    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');

    // Базовый розовый цвет кожи свиньи
    ctx.fillStyle = '#f0a2b6';
    ctx.fillRect(0, 0, 64, 64);

    // Контрастные пиксельные пятна и тени по всей шкурке
    const spots = ['#df829b', '#f8becd', '#d16b87', '#e893aa'];
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const hash = (x * 17 + y * 31 + (x ^ y) * 7) % 11;
        if (hash < 4) {
          ctx.fillStyle = spots[hash];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // Затемнение снизу живота и на сгибах
    ctx.fillStyle = '#c9627e';
    ctx.fillRect(36, 8, 8, 16);

    // Лицо свиньи (u=8, v=8, размер 8x8): белки и чёрные зрачки по краям морды
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 11, 2, 1);
    ctx.fillRect(14, 11, 2, 1);
    ctx.fillStyle = '#141414';
    ctx.fillRect(8, 11, 1, 1);
    ctx.fillRect(15, 11, 1, 1);

    // Пятачок (u=17, v=17, размер 4x3) с рамкой и тёмными ноздрями
    ctx.fillStyle = '#de7692';
    ctx.fillRect(17, 17, 4, 3);
    ctx.fillStyle = '#7a293f';
    ctx.fillRect(17, 18, 1, 1);
    ctx.fillRect(20, 18, 1, 1);

    // Копытца внизу ног (u=0..16, v=26..28)
    ctx.fillStyle = '#b55670';
    ctx.fillRect(0, 26, 16, 2);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.flipY = false;
    this.pigTexCache = new THREE.MeshLambertMaterial({ map: tex });
    return this.pigTexCache;
  },

  attachBow(armPivot) {
    const bowGrp = new THREE.Group();
    const p = 1 / 16;

    const woodDark = new THREE.MeshLambertMaterial({ color: '#5c3a1e' });
    const woodMid  = new THREE.MeshLambertMaterial({ color: '#7d522d' });
    const gripMat  = new THREE.MeshLambertMaterial({ color: '#3b2412' });
    const strMat   = new THREE.MeshBasicMaterial({ color: '#dcdcdc' });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w * p, h * p, d * p), mat);
      m.position.set(x * p, y * p, z * p);
      bowGrp.add(m);
    };

    addBox(1.2, 4.0, 1.4, 0, 0, 2.2, gripMat);
    addBox(1.1, 3.0, 1.2, 0,  3.2, 1.4, woodMid);
    addBox(1.1, 3.0, 1.2, 0, -3.2, 1.4, woodMid);
    addBox(1.0, 2.5, 1.1, 0,  5.6, 0.2, woodDark);
    addBox(1.0, 2.5, 1.1, 0, -5.6, 0.2, woodDark);
    addBox(0.45, 12.6, 0.45, 0, 0, -0.5, strMat);

    bowGrp.position.set(0, -10.5 * p, 0.5 * p);
    bowGrp.rotation.set(Math.PI / 2, 0, 0);
    armPivot.add(bowGrp);
  },

  buildFarmer(grp, headPivot, legs, mat, addLimb, addPart) {
    const s = 1 / 16;
    const plainsMat = this.makeTexMat('mob_villager_plains', '#6e472b', true);
    const farmerMat = this.makeTexMat('mob_villager_farmer', '#d4ae37', true);

    addLimb(4, 12, 4, 0, 22, -2, 12, 0, legs, plainsMat);
    addLimb(4, 12, 4, 0, 22,  2, 12, 0, legs, plainsMat);

    addPart(8.2, 18, 6.2, 0, 38, 0, 14, 0, grp, plainsMat);
    addPart(8.5, 18.4, 6.5, 0, 38, 0, 14, 0, grp, farmerMat);

    const armsGrp = new THREE.Group();
    armsGrp.position.set(0, 21 * s, 0);
    armsGrp.rotation.x = -0.75;
    addPart(4, 8, 4, 44, 22, -6, -3, 0, armsGrp, plainsMat);
    addPart(4, 8, 4, 44, 22,  6, -3, 0, armsGrp, plainsMat);
    addPart(8, 4, 4, 40, 38,  0, -5, 0, armsGrp, plainsMat);
    grp.add(armsGrp);

    headPivot.position.set(0, 23 * s, 0);
    addPart(8, 10, 8, 0, 0, 0, 5, 0, headPivot, mat);
    addPart(2, 4, 2, 24, 0, 0, 2.5, 5, headPivot, mat);

    addPart(8.8, 10.6, 8.8, 32, 0, 0, 5.2, 0, headPivot, farmerMat);
    const brim = addPart(15, 0.7, 15, 30, 47, 0, 8.4, 0, headPivot, farmerMat);
    brim.rotation.x = 0.05;
  },

  buildSheep(grp, headPivot, legs, addLimb, addPart) {
    const s = 1 / 16;
    const skinMat = this.makeTexMat('mob_sheep', '#e6c3a5', false);
    const furMat  = this.makeTexMat('mob_sheep_fur', '#f4f4f6', true);

    const legCoords = [[-3, 5], [3, 5], [-3, -5], [3, -5]];
    legCoords.forEach(([lx, lz]) => {
      const piv = addLimb(4, 12, 4, 0, 16, lx, 12, lz, legs, skinMat);
      const cuff = new THREE.Mesh(MyCat.WindowMobs.boxUV(4.8, 6, 4.8, 0, 16, 64, 32), furMat);
      cuff.position.set(0, -3 * s, 0);
      piv.add(cuff);
    });

    const body = addPart(8, 16, 6, 28, 8, 0, 15, 0, grp, skinMat);
    body.rotation.x = Math.PI / 2;
    const wool = addPart(10.5, 17.5, 8.5, 28, 8, 0, 15, 0, grp, furMat);
    wool.rotation.x = Math.PI / 2;

    headPivot.position.set(0, 18 * s, 8 * s);
    addPart(6, 6, 8, 0, 0, 0, 0, 3.0, headPivot, skinMat);
    addPart(7.4, 7.4, 5.5, 0, 0, 0, 0.2, 0.8, headPivot, furMat);
  },

  buildPig(grp, headPivot, legs, mat, addLimb, addPart) {
    const s = 1 / 16;
    const pigMat = this.getPigMat();

    addLimb(4, 6, 4, 0, 16, -3, 6,  5, legs, pigMat);
    addLimb(4, 6, 4, 0, 16,  3, 6,  5, legs, pigMat);
    addLimb(4, 6, 4, 0, 16, -3, 6, -5, legs, pigMat);
    addLimb(4, 6, 4, 0, 16,  3, 6, -5, legs, pigMat);

    const body = addPart(10, 16, 8, 28, 8, 0, 10, 0, grp, pigMat);
    body.rotation.x = -Math.PI / 2;

    headPivot.position.set(0, 12 * s, 8 * s);
    addPart(8, 8, 8, 0, 0, 0, 0, 2, headPivot, pigMat);
    addPart(4, 3, 1, 16, 16, 0, -1.5, 6.5, headPivot, pigMat);
  }
};
