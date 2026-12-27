MyCat.Shaders = {
  hemiLight: null,
  dirLight: null,
  catShadow: null,
  dustMesh: null,
  dustData: [],

  ROOM_MOODS: {
    living:  { sky: 0xffdeb0, ground: 0x334366, dir: 0xffbe66 },
    kitchen: { sky: 0xffc694, ground: 0x442d25, dir: 0xff9e54 },
    bath:    { sky: 0xb5f2ff, ground: 0x22445b, dir: 0x7ce4ff },
    bed:     { sky: 0x9582ff, ground: 0x1d1836, dir: 0x725ed6 }
  },

  setup(scene, renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    renderer.shadowMap.enabled = false;

    scene.background = new THREE.Color('#111726');
    scene.fog = new THREE.FogExp2('#7aa6eb', 0.017);

    this.hemiLight = new THREE.HemisphereLight(0xffdeb0, 0x334366, 0.86);
    scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffbe66, 0.62);
    this.dirLight.position.set(-0.6, 4.5, 2.5);
    scene.add(this.dirLight);

    this.createCatShadow(scene);
    this.createDustMotes(scene);
  },

  createCatShadow(scene) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(11, 16, 31, 0.59)');
    grad.addColorStop(1, 'rgba(11, 16, 31, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    this.catShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), mat);
    this.catShadow.rotation.x = -Math.PI / 2;
    this.catShadow.position.set(0.5, 1.003, 0.5);
    scene.add(this.catShadow);
  },

  createDustMotes(scene) {
    const count = 18;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -2.2 + Math.random() * 4.5;
      pos[i * 3 + 1] = 0.5 + Math.random() * 2.7;
      pos[i * 3 + 2] = -2.2 + Math.random() * 3.5;
      this.dustData.push({ spd: 0.07 + Math.random() * 0.12, ph: Math.random() * 6.28 });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe699,
      size: 0.032,
      transparent: true,
      opacity: 0.68
    });
    this.dustMesh = new THREE.Points(geo, mat);
    scene.add(this.dustMesh);
  },

  update(dt, time) {
    const st = MyCat.State.data;
    const isSleep = (st.room === 'bed' && st.sleeping);
    const mood = this.ROOM_MOODS[st.room] || this.ROOM_MOODS.living;
    const k = Math.min(1, dt * 5);

    this.hemiLight.color.lerp(new THREE.Color(mood.sky), k);
    this.hemiLight.groundColor.lerp(new THREE.Color(mood.ground), k);
    this.dirLight.color.lerp(new THREE.Color(mood.dir), k);

    const targetHemi = isSleep ? 0.31 : 0.86;
    const targetDir = isSleep ? 0.13 : 0.62;
    this.hemiLight.intensity += (targetHemi - this.hemiLight.intensity) * k;
    this.dirLight.intensity += (targetDir - this.dirLight.intensity) * k;

    const p = MyCat.CatModel.parts;
    if (this.catShadow && p && p.root) {
      const hAbove = Math.max(0, p.root.position.y - 1.0);
      const sc = Math.max(0.35, 1.0 - hAbove * 0.9) * (st.isBaby ? 0.72 : 1.0);
      this.catShadow.position.x = p.root.position.x;
      this.catShadow.position.z = p.root.position.z;
      this.catShadow.scale.set(sc, sc, 1);
      this.catShadow.material.opacity = Math.max(0.15, 0.9 - hAbove * 1.1);
    }

    if (this.dustMesh) {
      this.dustMesh.visible = !isSleep;
      const arr = this.dustMesh.geometry.attributes.position.array;
      for (let i = 0; i < this.dustData.length; i++) {
        const d = this.dustData[i];
        arr[i * 3 + 1] += d.spd * dt;
        if (arr[i * 3 + 1] > 3.3) arr[i * 3 + 1] = 0.4;
      }
      this.dustMesh.geometry.attributes.position.needsUpdate = true;
    }
  }
};
