MyCat.WindowScenery = {
  clouds: [],
  bakedBlocks: [],
  skyMesh: null,
  lastNight: null,

  bakeBlock(blk, x, y, z, isGrassTop = false, isTreePart = false) {
    const trees = [[2, -6], [-3, -8], [1, -9]];
    let inShade = false;
    if (!isTreePart) {
      for (const [tx, tz] of trees) {
        if (Math.abs(x - tx) <= 1 && Math.abs(z - tz) <= 1) {
          inShade = true;
          break;
        }
      }
    }

    const heightBoost = Math.max(0.84, Math.min(1.22, 0.94 + (y + 1) * 0.08));
    const depth = Math.max(0, Math.min(1, (-z - 5) / 6));
    const sun = (inShade ? 0.64 : 1.18) * heightBoost;

    const applyToMat = (m, idx) => {
      const cl = m.clone();
      const isTop = (idx === 2);
      const sideDim = isTop ? 1.10 : 0.84;
      if (isTop && isGrassTop) {
        cl.color.set(inShade ? '#4e8028' : (y >= 0 ? '#b8f052' : '#9ee044'));
      } else {
        // Тёплый золотой свет позднего вечера на траве и деревьях за окном
        const r = Math.min(1.38, sun * sideDim * (inShade ? 0.92 : 1.16) + depth * 0.12);
        const g = Math.min(1.22, sun * sideDim * (inShade ? 0.94 : 1.00) + depth * 0.09);
        const b = Math.min(1.08, sun * sideDim * (inShade ? 1.05 : 0.78) + depth * 0.10);
        cl.color.setRGB(r, g, b);
      }
      cl.userData.dayColor = cl.color.clone();
      return cl;
    };

    if (Array.isArray(blk.material)) {
      blk.material = blk.material.map((m, idx) => applyToMat(m, idx));
    } else {
      blk.material = applyToMat(blk.material, 4);
    }
    this.bakedBlocks.push(blk);
    return blk;
  },

  makeTree(group, x, baseY, z, height, logTex, leafTex) {
    for (let y = baseY + 1; y <= baseY + height; y++) {
      const b = MyCat.RoomBlocks.place(group, x, y, z, logTex, '#6b5130');
      this.bakeBlock(b, x, y, z, false, true);
    }
    for (let lx = x - 1; lx <= x + 1; lx++) {
      for (let lz = z - 1; lz <= z + 1; lz++) {
        const l1 = MyCat.RoomBlocks.place(group, lx, baseY + height, lz, leafTex, '#499e28');
        this.bakeBlock(l1, lx, baseY + height, lz, false, true);
        if (lx === x || lz === z) {
          const l2 = MyCat.RoomBlocks.place(group, lx, baseY + height + 1, lz, leafTex, '#499e28');
          this.bakeBlock(l2, lx, baseY + height + 1, lz, false, true);
        }
      }
    }
  },

  spawnLiveForeground(group) {
    MyCat.WindowFoliage.spawn(group);
  },

  build(group) {
    this.clouds = [];
    this.bakedBlocks = [];
    this.lastNight = null;

    // Уютное золотисто-персиковое вечернее небо за окном
    const skyMat = new THREE.MeshBasicMaterial({ color: '#ffbe7a' });
    this.skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 15), skyMat);
    this.skyMesh.position.set(-1, 4.2, -11.5);
    group.add(this.skyMesh);

    const treeTrunks = [[2, -6], [-3, -8], [1, -9]];

    for (let x = -7; x <= 5; x++) {
      for (let z = -10; z <= -5; z++) {
        let topY = -1;
        if (z <= -8) topY = 0;
        if (z <= -9) topY = 1;
        if (z === -10) topY = 2;

        if (topY > -1) {
          const d = MyCat.RoomBlocks.place(group, x, topY - 1, z, 'dirt', '#79553a');
          this.bakeBlock(d, x, topY - 1, z, false, false);
        }

        const hasTrunk = treeTrunks.some(([tx, tz]) => tx === x && tz === z);
        if (hasTrunk) {
          const dirtBlk = MyCat.RoomBlocks.place(group, x, topY, z, 'dirt', '#79553a');
          this.bakeBlock(dirtBlk, x, topY, z, false, false);
        } else {
          const g = MyCat.RoomBlocks.place(group, x, topY, z, 'grass_block_top', '#6ab836');
          this.bakeBlock(g, x, topY, z, true, false);
        }
      }
    }

    this.makeTree(group, 2,  -1, -6, 4, 'birch_log', 'birch_leaves');
    this.makeTree(group, -3,  0, -8, 4, 'birch_log', 'birch_leaves');
    this.makeTree(group, 1,   1, -9, 4, 'oak_log', 'oak_leaves');

    const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffe5bd', transparent: true, opacity: 0.92 });
    [-3.5, 1.5].forEach((cx, i) => {
      const cl = new THREE.Mesh(new THREE.BoxGeometry(2.6 + i * 0.8, 0.35, 1.2), cloudMat);
      cl.position.set(cx, 4.6 + i * 0.35, -10.5);
      group.add(cl);
      this.clouds.push(cl);
    });
  },

  update(dt, time, isNight) {
    if (this.lastNight !== isNight) {
      this.lastNight = isNight;
      if (this.skyMesh) this.skyMesh.material.color.set(isNight ? '#0a0e1f' : '#ffbe7a');
      const mR = isNight ? 0.28 : 1.0, mG = isNight ? 0.34 : 1.0, mB = isNight ? 0.58 : 1.0;
      this.bakedBlocks.forEach(blk => {
        const mats = Array.isArray(blk.material) ? blk.material : [blk.material];
        mats.forEach(m => {
          if (m.userData && m.userData.dayColor) {
            const dc = m.userData.dayColor;
            m.color.setRGB(dc.r * mR, dc.g * mG, dc.b * mB);
          }
        });
      });
    }

    MyCat.WindowFoliage.update(time, isNight);
    this.clouds.forEach(cl => {
      cl.position.x += dt * 0.2;
      if (cl.position.x > 5.5) cl.position.x = -6.5;
    });
  }
};
