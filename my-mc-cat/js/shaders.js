MyCat.Shaders = {
  sunLight: null,
  hemiLight: null,
  lampLight: null,
  catShadow: null,
  dustMesh: null,
  dustData: [],

  ROOM_MOODS: {
    living:  { lamp: 0xffa43b, sky: 0xffe6c2, ground: 0x2c3752, bg: '#141824', fog: '#141824' },
    kitchen: { lamp: 0xff7722, sky: 0xffd2a6, ground: 0x3b241c, bg: '#1a1210', fog: '#1a1210' },
    bath:    { lamp: 0x4ce8ff, sky: 0xb8f2ff, ground: 0x19384a, bg: '#0e1d26', fog: '#0e1d26' },
    bed:     { lamp: 0xa875ff, sky: 0x9d8cff, ground: 0x1b162e, bg: '#0d0b17', fog: '#0d0b17' }
  },

  setup(scene, renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.physicallyCorrectLights = false;

    scene.background = new THREE.Color('#141824');
    scene.fog = new THREE.FogExp2('#141824', 0.032);

    this.hemiLight = new THREE.HemisphereLight(0xffe6c2, 0x2c3752, 0.56);
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffdca8, 0.62);
    this.sunLight.position.set(-0.8, 4.8, 2.4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 16;
    this.sunLight.shadow.camera.left = -5.5;
    this.sunLight.shadow.camera.right = 5.5;
    this.sunLight.shadow.camera.top = 5.5;
    this.sunLight.shadow.camera.bottom = -5.5;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    scene.add(this.sunLight);

    this.lampLight = new THREE.PointLight(0xffa43b, 1.4, 10.5, 1.35);
    this.lampLight.position.set(-0.5, 2.05, 0.5);
    scene.add(this.lampLight);

    this.createCatShadow(scene);
    this.createDustMotes(scene);
  },

  createCatShadow(scene) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    this.catShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), mat);
    this.catShadow.rotation.x = -Math.PI / 2;
    this.catShadow.position.set(0.5, 1.003, 0.5);
    scene.add(this.catShadow);
  },

  createDustMotes(scene) {
    const count = 30;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -2.2 + Math.random() * 4.5;
      pos[i * 3 + 1] = 0.4 + Math.random() * 2.8;
      pos[i * 3 + 2] = -2.0 + Math.random() * 3.5;
      this.dustData.push({ spd: 0.08 + Math.random() * 0.14, ph: Math.random() * 6.28 });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffd573,
      size: 0.032,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });
    this.dustMesh = new THREE.Points(geo, mat);
    scene.add(this.dustMesh);
  },

  update(dt, time) {
    const st = MyCat.State.data;
    const isSleep = (st.room === 'bed' && st.sleeping);
    const mood = this.ROOM_MOODS[st.room] || this.ROOM_MOODS.living;
    const k = Math.min(1, dt * 4);

    this.lampLight.color.lerp(new THREE.Color(mood.lamp), k);
    this.hemiLight.color.lerp(new THREE.Color(mood.sky), k);
    this.hemiLight.groundColor.lerp(new THREE.Color(mood.ground), k);
    if (this.dustMesh) this.dustMesh.material.color.lerp(new THREE.Color(mood.lamp), k);

    const flicker = Math.sin(time * 5.8) * 0.08 + Math.cos(time * 10.2) * 0.05;
    const targetSun = isSleep ? 0.08 : 0.62;
    const targetHemi = isSleep ? 0.18 : 0.56;
    const targetLamp = isSleep ? 0.25 : 1.4 + flicker;

    this.sunLight.intensity += (targetSun - this.sunLight.intensity) * k;
    this.hemiLight.intensity += (targetHemi - this.hemiLight.intensity) * k;
    this.lampLight.intensity += (targetLamp - this.lampLight.intensity) * Math.min(1, dt * 8);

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
        arr[i * 3] += Math.sin(time + d.ph) * 0.04 * dt;
        if (arr[i * 3 + 1] > 3.4) arr[i * 3 + 1] = 0.3;
      }
      this.dustMesh.geometry.attributes.position.needsUpdate = true;
    }
  }
};
