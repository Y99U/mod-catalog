MyCat.RoomLantern = {
  chainTex: null,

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

  getChainTex() {
    if (this.chainTex) return this.chainTex;
    const c = document.createElement('canvas');
    c.width = 3;
    c.height = 16;
    const ctx = c.getContext('2d');
    const d1 = '#1f232b', d2 = '#39404d', l1 = '#5b6475', l2 = '#7b8599';

    const px = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
    px(0,0,d1); px(1,0,d2); px(2,0,d1);
    px(0,1,d2);             px(2,1,l1);
    px(0,2,l1);             px(2,2,l2);
    px(0,3,d2); px(1,3,l1); px(2,3,l1);
    px(0,4,l1);             px(2,4,d2);
    px(0,5,d2);             px(2,5,l1);
    px(0,6,d1); px(1,6,d2); px(2,6,d1);

    for (let y = 7; y <= 14; y++) {
      px(1, y, y % 2 === 0 ? l2 : d2);
    }
    px(1, 15, d1);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapT = THREE.RepeatWrapping;
    this.chainTex = tex;
    return tex;
  },

  place(group, x, topY, z) {
    const cx = x + 0.5, cz = z + 0.5;
    const p = 1 / 16;
    const ly = 2.05;
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;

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
