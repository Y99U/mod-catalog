MyCat.RoomBlocks = {
  texCache: {},
  unitCubeGeo: null,

  init() {
    this.unitCubeGeo = this.applyShading(new THREE.BoxGeometry(1, 1, 1));
  },

  applyShading(geo) {
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const nx = norm.getX(i), ny = norm.getY(i), nz = norm.getZ(i);
      let s = 1.0;
      if (ny > 0.5) s = 1.0;
      else if (ny < -0.5) s = 0.52;
      else if (Math.abs(nz) > 0.5) s = 0.85;
      else if (Math.abs(nx) > 0.5) s = 0.70;
      colors[i * 3] = s; colors[i * 3 + 1] = s; colors[i * 3 + 2] = s;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  },

  getMat(assetKey, fallbackColor, emissive = false) {
    const ck = `${assetKey}_${emissive}`;
    if (this.texCache[ck]) return this.texCache[ck];

    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = pack && pack[assetKey];
    if (!uri) {
      const m = new THREE.MeshStandardMaterial({ color: fallbackColor, vertexColors: true, roughness: 0.88 });
      this.texCache[ck] = m;
      return m;
    }

    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    img.onload = () => { tex.needsUpdate = true; };
    img.src = uri;

    const isGlass = assetKey.includes('glass') || assetKey.includes('leaves');
    const mat = emissive
      ? new THREE.MeshBasicMaterial({ map: tex })
      : new THREE.MeshStandardMaterial({
          map: tex,
          vertexColors: true,
          roughness: isGlass ? 0.15 : 0.88,
          metalness: assetKey.includes('iron') ? 0.45 : 0.04,
          transparent: isGlass,
          alphaTest: isGlass ? 0.1 : 0.5,
          opacity: assetKey.includes('glass') ? 0.55 : 1.0
        });
    this.texCache[ck] = mat;
    return mat;
  },

  place(group, x, y, z, assetKey, fallback = '#888', shape = 'cube', emissive = false) {
    let geo = this.unitCubeGeo;
    let oy = y + 0.5;
    if (shape === 'carpet') {
      geo = this.applyShading(new THREE.BoxGeometry(1, 0.0625, 1));
      oy = y + 0.03125;
    } else if (shape === 'slab') {
      geo = this.applyShading(new THREE.BoxGeometry(1, 0.5, 1));
      oy = y + 0.25;
    } else if (shape === 'top_slab') {
      geo = this.applyShading(new THREE.BoxGeometry(1, 0.5, 1));
      oy = y + 0.75;
    }

    const m = new THREE.Mesh(geo, this.getMat(assetKey, fallback, emissive));
    m.position.set(x + 0.5, oy, z + 0.5);
    m.castShadow = (shape !== 'carpet' && !emissive);
    m.receiveShadow = true;

    if (!emissive && shape === 'cube') {
      const distFromCenter = Math.hypot(x, z);
      const isCornerWall = (x <= -4 && z <= -3) || (y === 0 && (z === -4 || x === -5)) || (y >= 4);
      if (isCornerWall || distFromCenter > 3.2) {
        const ao = Math.max(0.58, 1.0 - distFromCenter * 0.06 - (isCornerWall ? 0.16 : 0));
        m.material = m.material.clone();
        m.material.color.setRGB(ao, ao * 1.01, ao * 1.05);
      }
    }

    group.add(m);
    return m;
  },

  setFaceUV(geo, sideUV, topUV, botUV) {
    const uv = geo.attributes.uv;
    const set = (f, [x1, y1, x2, y2]) => {
      const i = f * 4;
      uv.setXY(i, x1 / 16, 1 - y2 / 16); uv.setXY(i + 1, x2 / 16, 1 - y2 / 16);
      uv.setXY(i + 2, x1 / 16, 1 - y1 / 16); uv.setXY(i + 3, x2 / 16, 1 - y1 / 16);
    };
    [0, 1, 4, 5].forEach(f => set(f, sideUV));
    set(2, topUV);
    set(3, botUV);
    uv.needsUpdate = true;
    return geo;
  },

  // Ровная вертикальная пиксельная текстура блочной цепи Minecraft (3x16 пикселей)
  getChainTex() {
    if (this.texCache.vanillaChain) return this.texCache.vanillaChain;
    const c = document.createElement('canvas');
    c.width = 3;
    c.height = 16;
    const ctx = c.getContext('2d');
    const d1 = '#1f232b', d2 = '#39404d', l1 = '#5b6475', l2 = '#7b8599';

    // Рисуем 2 переплетённых вертикальных звена на 16 пикселей высоты
    const px = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
    // Звено 1 (y: 0..6, полная ширина 3px)
    px(0,0,d1); px(1,0,d2); px(2,0,d1);
    px(0,1,d2);             px(2,1,l1);
    px(0,2,l1);             px(2,2,l2);
    px(0,3,d2); px(1,3,l1); px(2,3,l1);
    px(0,4,l1);             px(2,4,d2);
    px(0,5,d2);             px(2,5,l1);
    px(0,6,d1); px(1,6,d2); px(2,6,d1);

    // Звено 2 (y: 6..15, вид с ребра по центру x = 1)
    for (let y = 7; y <= 14; y++) {
      px(1, y, y % 2 === 0 ? l2 : d2);
    }
    px(1, 15, d1);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapT = THREE.RepeatWrapping;
    this.texCache.vanillaChain = tex;
    return tex;
  },

  placeLantern(group, x, topY, z) {
    const cx = x + 0.5, cz = z + 0.5;
    const p = 1 / 16;
    const ly = 2.05;
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;

    // 1. Строго вертикальная цепь из двух перекрещивающихся плоскостей (как блок цепи в Minecraft)
    const chainLen = topY - (ly + 5.5 * p);
    const cTex = this.getChainTex().clone();
    cTex.needsUpdate = true;
    cTex.repeat.set(1, chainLen);

    const cMat = new THREE.MeshBasicMaterial({
      map: cTex,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide
    });
    [Math.PI / 4, -Math.PI / 4].forEach(rot => {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(3 * p, chainLen), cMat);
      pl.position.set(cx, topY - chainLen * 0.5, cz);
      pl.rotation.y = rot;
      group.add(pl);
    });

    // 2. Оригинальный фонарь Minecraft
    const lUri = pack && pack['exact_lantern'];
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
    if (lUri) { img.onload = () => { tex.needsUpdate = true; }; img.src = lUri; }
    const mat = lUri
      ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ color: '#ffb82e' });

    const body = new THREE.Mesh(this.setFaceUV(new THREE.BoxGeometry(6 * p, 7 * p, 6 * p), [0, 2, 6, 9], [0, 9, 6, 15], [0, 9, 6, 15]), mat);
    body.position.set(cx, ly, cz);

    const topCap = new THREE.Mesh(this.setFaceUV(new THREE.BoxGeometry(4 * p, 2 * p, 4 * p), [1, 0, 5, 2], [1, 10, 5, 14], [1, 10, 5, 14]), mat);
    topCap.position.set(cx, ly + 4.5 * p, cz);

    const ring = new THREE.Mesh(new THREE.PlaneGeometry(3 * p, 2 * p), mat);
    this.setFaceUV(ring.geometry, [11, 10, 14, 12], [11, 10, 14, 12], [11, 10, 14, 12]);
    ring.position.set(cx, ly + 6.5 * p, cz);
    ring.rotation.y = Math.PI / 4;

    group.add(body, topCap, ring);
  }
};
