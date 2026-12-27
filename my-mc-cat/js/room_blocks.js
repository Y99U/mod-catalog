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
      else if (ny < -0.5) s = 0.48;
      else if (Math.abs(nz) > 0.5) s = 0.82;
      else if (Math.abs(nx) > 0.5) s = 0.65;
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

    // Угловой Ambient Occlusion: мягко затемняет блоки в дальних углах, у пола и под потолком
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

  placeLantern(group, x, topY, z) {
    const cx = x + 0.5, cz = z + 0.5;
    const p = 1 / 16;
    const ly = 2.05;
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;

    const cUri = pack && (pack['exact_chain'] || pack['exact_iron_chain']);
    const chainLen = topY - (ly + 5.5 * p);
    if (cUri) {
      const cImg = new Image();
      const cTex = new THREE.Texture(cImg);
      cTex.magFilter = THREE.NearestFilter; cTex.minFilter = THREE.NearestFilter;
      cTex.wrapT = THREE.RepeatWrapping; cTex.repeat.set(1, Math.round(chainLen));
      cImg.onload = () => { cTex.needsUpdate = true; };
      cImg.src = cUri;
      const cMat = new THREE.MeshBasicMaterial({ map: cTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
      [Math.PI / 4, -Math.PI / 4].forEach(rot => {
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(3 * p, chainLen), cMat);
        pl.position.set(cx, topY - chainLen * 0.5, cz);
        pl.rotation.y = rot;
        group.add(pl);
      });
    }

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
