MyCat.CatSkin = {
  skinCanvas: null,
  skinCtx: null,
  baseImg: null,
  tex: null,
  isBlinking: false,

  createMaterial(skinCfg) {
    const pack = window.CatCraft && window.CatCraft.VANILLA_ASSETS;
    const keys = pack ? Object.keys(pack) : [];

    // Всегда берём основную взрослую текстуру, чтобы UV-развёртка совпадала на 100%
    const key = pack && (skinCfg.tex.find(k => pack[k]) || keys.find(k => k.includes(skinCfg.id) && !k.includes('_baby')));
    if (!key) {
      this.tex = null;
      return new THREE.MeshStandardMaterial({ color: skinCfg.color, vertexColors: true, roughness: 0.78 });
    }

    this.skinCanvas = document.createElement('canvas');
    this.skinCanvas.width = 64;
    this.skinCanvas.height = 32;
    this.skinCtx = this.skinCanvas.getContext('2d');

    this.tex = new THREE.CanvasTexture(this.skinCanvas);
    this.tex.magFilter = THREE.NearestFilter;
    this.tex.minFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    this.tex.flipY = false;

    const img = new Image();
    img.onload = () => {
      this.baseImg = img;
      if (img.height > 32) {
        this.skinCanvas.width = img.width;
        this.skinCanvas.height = img.height;
      }
      this.redraw(this.isBlinking);
    };
    img.src = pack[key];

    return new THREE.MeshStandardMaterial({
      map: this.tex,
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.04
    });
  },

  setBlink(closed) {
    if (this.isBlinking === closed) return;
    this.isBlinking = closed;
    this.redraw(closed);
  },

  redraw(closed) {
    if (!this.baseImg || !this.skinCtx) return;
    const w = this.skinCanvas.width;
    const h = this.skinCanvas.height;
    this.skinCtx.clearRect(0, 0, w, h);
    this.skinCtx.drawImage(this.baseImg, 0, 0, w, h);

    if (closed) {
      const fur = this.skinCtx.getImageData(7, 5, 1, 1).data;
      const imgData = this.skinCtx.getImageData(5, 6, 5, 3);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const diff = Math.abs(d[i] - fur[0]) + Math.abs(d[i + 1] - fur[1]) + Math.abs(d[i + 2] - fur[2]);
        if (diff > 35) {
          d[i] = fur[0];
          d[i + 1] = fur[1];
          d[i + 2] = fur[2];
          d[i + 3] = 255;
        }
      }
      this.skinCtx.putImageData(imgData, 5, 6);
    }
    if (this.tex) this.tex.needsUpdate = true;
  },

  applyUV(geo, u, v, w, h, d) {
    const uv = geo.attributes.uv;
    const W = 64, H = 32;
    const set = (f, x1, y1, x2, y2) => {
      const i = f * 4;
      uv.setXY(i, x1 / W, y1 / H); uv.setXY(i + 1, x2 / W, y1 / H);
      uv.setXY(i + 2, x1 / W, y2 / H); uv.setXY(i + 3, x2 / W, y2 / H);
    };
    set(0, u + d + w, v + d, u + d + w + d, v + d + h);
    set(1, u, v + d, u + d, v + d + h);
    set(2, u + d, v, u + d + w, v + d);
    set(3, u + d + w, v, u + d + w + w, v + d);
    set(4, u + d, v + d, u + d + w, v + d + h);
    set(5, u + d + w + d, v + d, u + 2 * d + 2 * w, v + d + h);
    uv.needsUpdate = true;

    return this.applyShading(geo);
  },

  applyShading(geo) {
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const nx = norm.getX(i), ny = norm.getY(i), nz = norm.getZ(i);
      let r = 1.0, g = 1.0, b = 1.0;

      if (ny > 0.5) { r = 1.04; g = 1.01; b = 0.94; }
      else if (ny < -0.5) { r = 0.56; g = 0.60; b = 0.70; }
      else if (nz > 0.5) { r = 0.96; g = 0.95; b = 0.94; }
      else if (nz < -0.5) { r = 0.78; g = 0.80; b = 0.86; }
      else if (nx < -0.5) { r = 0.92; g = 0.90; b = 0.86; }
      else { r = 0.74; g = 0.77; b = 0.85; }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }
};
