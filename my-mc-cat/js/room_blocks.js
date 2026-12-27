MyCat.RoomBlocks = {
  texCache: {},
  tintedCache: {},
  unitCubeGeo: null,

  MULTI_FACES: {
    crafting_table_front: ['crafting_table_front', 'crafting_table_side', 'crafting_table_top', 'oak_planks'],
    furnace_front:        ['furnace_front', 'furnace_side', 'furnace_top', 'furnace_top'],
    oak_log:              ['oak_log', 'oak_log', 'oak_log_top', 'oak_log_top'],
    spruce_log:           ['spruce_log', 'spruce_log', 'spruce_log_top', 'spruce_log_top'],
    dark_prismarine:      ['dark_prismarine', 'dark_prismarine', 'dark_prismarine', 'dark_prismarine'],
    bookshelf:            ['bookshelf', 'bookshelf', 'oak_planks', 'oak_planks'],
    barrel_side:          ['barrel_side', 'barrel_side', 'barrel_top', 'barrel_bottom'],
    note_block:           ['note_block', 'note_block', 'note_block', 'note_block'],
    grass_block_top:      ['grass_block_side', 'grass_block_side', 'grass_block_top', 'dirt']
  },

  init() {
    this.unitCubeGeo = this.applyShading(new THREE.BoxGeometry(1, 1, 1));
  },

  applyShading(geo) {
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const nx = norm.getX(i), ny = norm.getY(i), nz = norm.getZ(i);
      let r = 1.0, g = 1.0, b = 1.0;
      if (ny > 0.5) { r = 1.14; g = 0.98; b = 0.78; }
      else if (ny < -0.5) { r = 0.30; g = 0.33; b = 0.46; }
      else if (Math.abs(nz) > 0.5) { r = 0.89; g = 0.80; b = 0.74; }
      else if (Math.abs(nx) > 0.5) { r = 0.65; g = 0.63; b = 0.72; }
      colors[i * 3] = r; colors[i * 3 + 1] = g; colors[i * 3 + 2] = b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  },

  getSingleMat(assetKey, fallbackColor, emissive = false) {
    const ck = `${assetKey}_${emissive}`;
    if (this.texCache[ck]) return this.texCache[ck];

    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = pack && pack[assetKey];
    if (!uri) {
      const m = new THREE.MeshBasicMaterial({ color: fallbackColor, vertexColors: true });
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

    const isGlass = assetKey.includes('glass');
    const isAlpha = isGlass || assetKey.includes('leaves');

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      vertexColors: !emissive,
      transparent: isAlpha,
      alphaTest: isGlass ? 0.05 : (isAlpha ? 0.4 : 0),
      depthWrite: !isGlass
    });
    this.texCache[ck] = mat;
    return mat;
  },

  getMat(assetKey, fallbackColor, emissive = false) {
    const faces = this.MULTI_FACES[assetKey];
    if (!faces) return this.getSingleMat(assetKey, fallbackColor, emissive);

    const [front, side, top, bottom] = faces;
    return [
      this.getSingleMat(side, fallbackColor, emissive),
      this.getSingleMat(side, fallbackColor, emissive),
      this.getSingleMat(top, fallbackColor, emissive),
      this.getSingleMat(bottom, fallbackColor, emissive),
      this.getSingleMat(front, fallbackColor, emissive),
      this.getSingleMat(side, fallbackColor, emissive)
    ];
  },

  getTintedMat(assetKey, fallback, r, g, b) {
    const qr = Math.round(r * 20) / 20;
    const qg = Math.round(g * 20) / 20;
    const qb = Math.round(b * 20) / 20;
    const key = `${assetKey}_${qr}_${qg}_${qb}`;
    if (this.tintedCache[key]) return this.tintedCache[key];

    const base = this.getMat(assetKey, fallback, false);
    const res = Array.isArray(base)
      ? base.map(sub => { const cl = sub.clone(); cl.color.setRGB(qr, qg, qb); return cl; })
      : (() => { const cl = base.clone(); cl.color.setRGB(qr, qg, qb); return cl; })();

    this.tintedCache[key] = res;
    return res;
  },

  placeGlassPane(group, centerX, centerY, z, w = 2, h = 2) {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const uri = pack && pack['glass'];
    let mat;
    if (uri) {
      const img = new Image();
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(w, h);
      img.onload = () => { tex.needsUpdate = true; };
      img.src = uri;
      mat = new THREE.MeshBasicMaterial({
        map: tex, color: '#ffe8c2', transparent: true, alphaTest: 0.05, depthWrite: false, side: THREE.DoubleSide
      });
    } else {
      mat = new THREE.MeshBasicMaterial({ color: '#ffd99e', transparent: true, opacity: 0.3, depthWrite: false });
    }
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    pane.position.set(centerX, centerY, z);
    group.add(pane);
    return pane;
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

    let mat;
    if (!emissive) {
      const dLamp = Math.hypot(x + 0.5, y - 1.5, z - 0.5);
      const dWin  = Math.hypot(x, y - 1.2, z + 2.5);
      const isCorner = (x <= -4 && z <= -3) || (y <= 0 && (z === -4 || x === -5)) || (y >= 4);

      // +40% ламповости: глубокий янтарно-медовый ореол вокруг фонаря и тёплый свет заката из окна
      const lampGlow = Math.max(0, 1.0 - dLamp / 5.4);
      const winGlow  = Math.max(0, 1.0 - dWin / 4.3);
      const baseAo = isCorner ? 0.50 : Math.max(0.57, 0.80 - Math.max(0, dLamp - 2.8) * 0.045);

      const r = Math.min(1.24, baseAo * 1.05 + lampGlow * 0.45 + winGlow * 0.28);
      const g = Math.min(1.06, baseAo * 0.96 + lampGlow * 0.25 + winGlow * 0.18);
      const b = Math.min(0.92, baseAo * 0.94 + lampGlow * 0.02 + winGlow * 0.05);
      mat = this.getTintedMat(assetKey, fallback, r, g, b);
    } else {
      mat = this.getMat(assetKey, fallback, true);
    }

    const m = new THREE.Mesh(geo, mat);
    m.position.set(x + 0.5, oy, z + 0.5);
    m.matrixAutoUpdate = false;
    m.updateMatrix();

    group.add(m);
    return m;
  },

  placeLantern(group, x, topY, z) {
    MyCat.RoomLantern.place(group, x, topY, z);
  }
};
