MyCat.CatModel = {
  root: null,
  parts: {},

  build(scene) {
    if (this.root) scene.remove(this.root);
    const st = MyCat.State.data;
    const skinCfg = MyCat.CONFIG.SKINS.find(s => s.id === st.skin) || MyCat.CONFIG.SKINS[0];
    const mat = MyCat.CatSkin.createMaterial(skinCfg);

    const s = 0.072;
    const root = new THREE.Group();

    const makeBox = (w, h, d, u, v, ox, oy, oz, parent) => {
      const geo = MyCat.CatSkin.applyUV(new THREE.BoxGeometry(w * s, h * s, d * s), u, v, w, h, d);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(ox * s, oy * s, oz * s);
      parent.add(m);
      return m;
    };

    const bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, 10.5 * s, 4 * s);
    root.add(bodyPivot);
    const bodyGeo = MyCat.CatSkin.applyUV(new THREE.BoxGeometry(4 * s, 12 * s, 6 * s), 20, 0, 4, 12, 6);
    bodyGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.set(0, -1 * s, -4.5 * s);
    bodyPivot.add(body);

    const head = new THREE.Group();
    head.position.set(0, 12 * s, 6.5 * s);
    root.add(head);
    makeBox(5, 4, 5, 0, 0, 0, 0, 0, head);
    makeBox(3, 2, 2, 0, 24, 0, -1, 2.5, head);
    makeBox(1, 1, 2, 0, 10, -1.5, 2.5, -0.5, head);
    makeBox(1, 1, 2, 6, 10, 1.5, 2.5, -0.5, head);

    const tongue = new THREE.Mesh(
      new THREE.BoxGeometry(1.1 * s, 0.45 * s, 1.6 * s),
      new THREE.MeshStandardMaterial({ color: '#ff758f', roughness: 0.4 })
    );
    tongue.position.set(0, -1.65 * s, 2.4 * s);
    tongue.visible = false;
    head.add(tongue);

    const makeLeg = (w, h, d, u, v, px, py, pz) => {
      const joint = new THREE.Group();
      joint.position.set(px * s, py * s, pz * s);
      root.add(joint);
      makeBox(w, h, d, u, v, 0, -h * 0.5, 0, joint);
      return joint;
    };

    const fl = makeLeg(2, 10, 2, 40, 0, -1.1, 10, 4);
    const fr = makeLeg(2, 10, 2, 40, 0, 1.1, 10, 4);
    const bl = makeLeg(2, 6, 2, 8, 13, -1.1, 6, -4.5);
    const br = makeLeg(2, 6, 2, 8, 13, 1.1, 6, -4.5);

    // Точный хвост из Java-кода CatModel: 2 секции по 1x8x1 пикселей
    const tail1 = new THREE.Group();
    tail1.position.set(0, 9.5 * s, -6 * s);
    root.add(tail1);
    makeBox(1, 8, 1, 0, 15, 0, 4.0, 0, tail1);

    const tail2 = new THREE.Group();
    tail2.position.set(0, 7.6 * s, 0);
    tail1.add(tail2);
    makeBox(1, 8, 1, 4, 15, 0, 4.0, 0, tail2);

    this.root = root;
    this.parts = { root, bodyPivot, head, tongue, fl, fr, bl, br, tail1, tail2 };
    scene.add(root);
    if (MyCat.Main && MyCat.Main.enableCatShadows) MyCat.Main.enableCatShadows();
  },

  setBlink(closed) {
    MyCat.CatSkin.setBlink(closed);
  }
};
