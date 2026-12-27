MyCat.Shaders = {
  sunLight: null,
  hemiLight: null,
  lampLight: null,
  dustMesh: null,
  dustData: [],

  setup(scene, renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.physicallyCorrectLights = false;

    scene.background = new THREE.Color('#141824');

    // Мягкий объёмный свет комнаты (тёплый потолок + прохладные глубокие тени у пола)
    this.hemiLight = new THREE.HemisphereLight(0xffe6c2, 0x2c3752, 0.58);
    scene.add(this.hemiLight);

    // Направленный свет для чётких теней от кота и мебели
    this.sunLight = new THREE.DirectionalLight(0xffdca8, 0.65);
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

    // Плавный тёплый свет от фонаря (-0.5, 2.05, 0.5) с мягким затуханием без резких кругов
    this.lampLight = new THREE.PointLight(0xffa43b, 1.35, 10.5, 1.4);
    this.lampLight.position.set(-0.5, 2.05, 0.5);
    scene.add(this.lampLight);

    this.createDustMotes(scene);
  },

  createDustMotes(scene) {
    const count = 28;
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

    const flicker = Math.sin(time * 5.8) * 0.08 + Math.cos(time * 10.2) * 0.05;
    const targetSun = isSleep ? 0.08 : 0.65;
    const targetHemi = isSleep ? 0.18 : 0.58;
    const targetLamp = isSleep ? 0.25 : 1.35 + flicker;

    this.sunLight.intensity += (targetSun - this.sunLight.intensity) * Math.min(1, dt * 5);
    this.hemiLight.intensity += (targetHemi - this.hemiLight.intensity) * Math.min(1, dt * 5);
    this.lampLight.intensity += (targetLamp - this.lampLight.intensity) * Math.min(1, dt * 8);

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
