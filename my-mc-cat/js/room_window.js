MyCat.RoomWindow = {
  group: new THREE.Group(),
  sceneryGroup: null,
  activeMob: null,
  mobCfg: null,
  mobPhase: 'wait',
  timer: 4.0,
  mobX: -4.2,
  mobY: 0.0,
  dayTex: null,
  nightTex: null,
  backdropMesh: null,
  lastBakedNight: null,
  bakedDone: false,
  waitFrames: 0,

  init(scene) {
    scene.add(this.group);
    while (this.group.children.length) this.group.remove(this.group.children[0]);

    this.bakedDone = false;
    this.waitFrames = 0;
    this.lastBakedNight = null;

    this.sceneryGroup = new THREE.Group();
    this.group.add(this.sceneryGroup);
    MyCat.WindowScenery.build(this.sceneryGroup);

    this.mobPhase = 'wait';
    this.timer = 4.0;
  },

  bakeToStaticPicture() {
    const renderer = MyCat.Main && MyCat.Main.renderer;
    if (!renderer || !this.sceneryGroup) return;

    const bakeCam = new THREE.PerspectiveCamera(46, 0.85, 0.1, 30);
    bakeCam.position.set(1.35, 2.35, 2.1);
    bakeCam.lookAt(-0.25, 1.85, -5.5);
    bakeCam.updateMatrixWorld();

    const tempScene = new THREE.Scene();
    tempScene.add(this.sceneryGroup);

    const w = 512, h = 600;
    const oldTarget = renderer.getRenderTarget();

    MyCat.WindowScenery.update(0, 0, false);
    const rtDay = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    renderer.setRenderTarget(rtDay);
    renderer.render(tempScene, bakeCam);
    this.dayTex = rtDay.texture;

    MyCat.WindowScenery.update(0, 0, true);
    const rtNight = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    renderer.setRenderTarget(rtNight);
    renderer.render(tempScene, bakeCam);
    this.nightTex = rtNight.texture;

    renderer.setRenderTarget(oldTarget);

    const mat = new THREE.MeshBasicMaterial({ map: this.dayTex });
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.8), mat);
    this.backdropMesh.position.set(-0.55, 2.25, -6.8);
    this.group.add(this.backdropMesh);

    tempScene.remove(this.sceneryGroup);
    this.sceneryGroup = null;
    MyCat.WindowScenery.bakedBlocks = [];
    MyCat.WindowScenery.clouds = [];

    MyCat.WindowScenery.spawnLiveForeground(this.group);
    this.bakedDone = true;
  },

  clearMob() {
    if (!this.activeMob) return;
    this.activeMob.traverse(obj => {
      if (obj.isMesh) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      }
    });
    this.group.remove(this.activeMob);
    this.activeMob = null;
  },

  spawnRandomMob() {
    this.clearMob();
    const list = MyCat.WindowMobs.MOBS;
    this.mobCfg = list[Math.floor(Math.random() * list.length)];
    this.activeMob = MyCat.WindowMobs.buildMesh(this.mobCfg);
    const fromLeft = Math.random() < 0.5;
    this.mobX = fromLeft ? -3.4 : 2.2;
    this.mobY = (this.mobCfg.id === 'pig' || this.mobCfg.id === 'sheep') ? 0.45 : 0.0;
    this.activeMob.position.set(this.mobX, this.mobY, -4.55);
    this.activeMob.rotation.y = fromLeft ? Math.PI / 2 : -Math.PI / 2;
    this.group.add(this.activeMob);
    this.mobPhase = 'walk_in';
  },

  update(dt, time) {
    const st = MyCat.State.data;
    const hasWindow = (st.room !== 'bath');
    this.group.visible = hasWindow;
    if (!hasWindow) return;

    const isNight = (st.room === 'bed' && st.sleeping);
    MyCat.WindowScenery.update(dt, time, isNight);

    if (!this.bakedDone) {
      this.waitFrames++;
      const ready = MyCat.RoomBaker.areTexturesReady(this.sceneryGroup);
      if ((this.waitFrames >= 3 && ready) || this.waitFrames > 120) {
        this.bakeToStaticPicture();
      }
      return;
    }

    if (this.backdropMesh && this.lastBakedNight !== isNight) {
      this.lastBakedNight = isNight;
      this.backdropMesh.material.map = isNight ? this.nightTex : this.dayTex;
      this.backdropMesh.material.needsUpdate = true;
    }

    if (this.mobPhase === 'wait') {
      this.timer -= dt;
      if (this.timer <= 0) this.spawnRandomMob();
      return;
    }

    if (!this.activeMob) return;
    const targetX = -0.35;

    if (this.mobPhase === 'walk_in') {
      const dir = targetX > this.mobX ? 1 : -1;
      this.mobX += dir * dt * 1.05;
      this.activeMob.position.x = this.mobX;
      this.activeMob.position.y = this.mobY;
      MyCat.WindowMobs.animateWalk(this.activeMob, time, true, 1.0);

      if (Math.abs(this.mobX - targetX) < 0.08) {
        this.activeMob.rotation.y = 0;
        MyCat.WindowMobs.animateWalk(this.activeMob, time, false, 1.0);
        if (this.mobCfg.id === 'creeper') {
          this.mobPhase = 'scared';
          this.timer = 1.1;
        } else {
          this.mobPhase = 'peek';
          this.timer = 3.5 + Math.random() * 2.0;
        }
      }
    } else if (this.mobPhase === 'scared') {
      this.timer -= dt;
      this.activeMob.position.x = targetX + Math.sin(time * 48) * 0.045;
      if (this.activeMob.userData.head) {
        this.activeMob.userData.head.rotation.x = -0.18;
        this.activeMob.userData.head.rotation.y = Math.sin(time * 32) * 0.18;
      }
      if (this.timer <= 0) {
        this.mobPhase = 'walk_out';
        this.activeMob.rotation.y = Math.PI / 2;
      }
    } else if (this.mobPhase === 'peek') {
      this.timer -= dt;
      if (this.activeMob.userData.head) {
        this.activeMob.userData.head.rotation.y = Math.sin(time * 2.0) * 0.25;
        this.activeMob.userData.head.rotation.x = 0.1;
      }
      if (this.timer <= 0) {
        this.mobPhase = 'walk_out';
        this.activeMob.rotation.y = Math.PI / 2;
      }
    } else if (this.mobPhase === 'walk_out') {
      const isFleeing = (this.mobCfg && this.mobCfg.id === 'creeper');
      const spd = isFleeing ? 2.6 : 1.15;
      this.mobX += dt * spd;
      this.activeMob.position.x = this.mobX;
      this.activeMob.position.y = this.mobY;
      MyCat.WindowMobs.animateWalk(this.activeMob, time, true, isFleeing ? 2.2 : 1.0);

      if (this.mobX > 2.4) {
        this.clearMob();
        this.mobPhase = 'wait';
        this.timer = 12.0 + Math.random() * 10.0;
      }
    }
  }
};
