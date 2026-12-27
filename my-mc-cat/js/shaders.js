MyCat.Shaders = {
  hemiLight: null,
  dirLight: null,
  catShadow: null,
  dustMesh: null,
  dustData: [],

  ROOM_MOODS: {
    living:  { sky: 0xffc882, ground: 0x3b2a3e, dir: 0xffa442 },
    kitchen: { sky: 0xffb875, ground: 0x472820, dir: 0xff8d3b },
    bath:    { sky: 0xb5ecff, ground: 0x224159, dir: 0x7ce0ff },
    bed:     { sky: 0x9b7eff, ground: 0x1d1636, dir: 0x7a5cd6 }
  },

  setup(scene, renderer) {
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = false;

    scene.background = new THREE.Color('#13111c');
    scene.fog = new THREE.FogExp2('#e89b5a', 0.015);

    this.hemiLight = new THREE.HemisphereLight(0xffc882, 0x3b2a3e, 0.92);
    scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffa442, 0.72);
    this.dirLight.position.set(-0.6, 4.5, 2.5);
    scene.add(this.dirLight);

    this.createCatShadow(scene);
    this.createDustMotes(scene);
  },

  createCatShadow(scene) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(18, 12, 24, 0.62)');
    grad.addColorStop(1, 'rgba(18, 12, 24, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    this.catShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), mat);
    this.catShadow.rotation.x = -Math.PI / 2;
    this.catShadow.position.set(0.5, 1.003, 0.5);
    scene.add(this.catShadow);
  },

  createDustMotes(scene) {
    const count = 24;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -2.2 + Math.random() * 4.5;
      pos[i * 3 + 1] = 0.5 + Math.random() * 2.8;
      pos[i * 3 + 2] = -2.2 + Math.random() * 3.5;
      this.dustData.push({
        spd: 0.06 + Math.random() * 0.11,
        sway: Math.random() * 6.28
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd275,
      size: 0.038,
      transparent: true,
      opacity: 0.82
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

    const targetHemi = isSleep ? 0.30 : 0.92;
    const targetDir = isSleep ? 0.12 : 0.72;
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
      this.dustMesh.material.opacity = 0.65 + Math.sin(time * 2.4) * 0.18;
      const arr = this.dustMesh.geometry.attributes.position.array;
      for (let i = 0; i < this.dustData.length; i++) {
        const d = this.dustData[i];
        arr[i * 3] += Math.sin(time * 0.9 + d.sway) * 0.08 * dt;
        arr[i * 3 + 1] += d.spd * dt;
        if (arr[i * 3 + 1] > 3.3) arr[i * 3 + 1] = 0.4;
      }
      this.dustMesh.geometry.attributes.position.needsUpdate = true;
    }
  }
};
