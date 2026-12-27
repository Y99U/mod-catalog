MyCat.Room3D = {
  group: new THREE.Group(),
  currentRoom: 'living',

  init(scene) {
    scene.add(this.group);
    MyCat.RoomBlocks.init();
    MyCat.RoomFX.init(scene);
    MyCat.RoomWindow.init(scene);
    this.applyRoom(MyCat.State.data.room);
  },

  spawnFX(color, count = 8, yBase = 1.4) {
    MyCat.RoomFX.spawn(color, count, yBase);
  },

  update(dt, time) {
    MyCat.RoomFX.update(dt);
    MyCat.RoomWindow.update(dt, time);
  },

  clearGroup() {
    while (this.group.children.length) {
      const ch = this.group.children[0];
      if (ch.isMesh && ch.userData && ch.userData.isBatched && ch.geometry) {
        ch.geometry.dispose();
      }
      this.group.remove(ch);
    }
  },

  // Сшиваем все однотипные блоки комнаты в единые 3D-батчи (быстро на любом телефоне и 0% риска пропадания)
  bakeRoomBatches(tempGroup) {
    const buckets = new Map();
    const loose = [];
    const occupied = new Set();

    tempGroup.traverse(obj => {
      if (!obj.isMesh) return;
      const geo = obj.geometry;
      if (!Array.isArray(obj.material) && geo && geo.index && geo.attributes.uv && geo.attributes.color) {
        const mat = obj.material;
        if (!buckets.has(mat)) buckets.set(mat, []);
        buckets.get(mat).push(obj);
        if (geo === MyCat.RoomBlocks.unitCubeGeo) {
          occupied.add(`${Math.floor(obj.position.x)},${Math.floor(obj.position.y)},${Math.floor(obj.position.z)}`);
        }
      } else {
        loose.push(obj);
      }
    });

    const dirs = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1];

    buckets.forEach((meshes, mat) => {
      const posArr = [], normArr = [], uvArr = [], colArr = [], idxArr = [];
      let vOffset = 0;

      meshes.forEach(m => {
        m.updateMatrixWorld(true);
        const g = m.geometry;
        const isFullCube = (g === MyCat.RoomBlocks.unitCubeGeo);
        const bx = Math.floor(m.position.x), by = Math.floor(m.position.y), bz = Math.floor(m.position.z);

        const pos = g.attributes.position;
        const norm = g.attributes.normal;
        const uv = g.attributes.uv;
        const col = g.attributes.color;
        const idx = g.index;
        const vTmp = new THREE.Vector3();

        for (let f = 0; f < 6; f++) {
          const dx = dirs[f * 3], dy = dirs[f * 3 + 1], dz = dirs[f * 3 + 2];
          if (dy === -1 && by <= -1) continue;
          if (dy ===  1 && by >=  5) continue;
          if (dz === -1 && bz <= -4) continue;
          if (dx === -1 && bx <= -5) continue;
          if (isFullCube && occupied.has(`${bx + dx},${by + dy},${bz + dz}`)) continue;

          const baseV = f * 4;
          for (let v = 0; v < 4; v++) {
            const vi = baseV + v;
            vTmp.fromBufferAttribute(pos, vi).applyMatrix4(m.matrixWorld);
            posArr.push(vTmp.x, vTmp.y, vTmp.z);
            normArr.push(norm.getX(vi), norm.getY(vi), norm.getZ(vi));
            uvArr.push(uv.getX(vi), uv.getY(vi));
            colArr.push(col.getX(vi), col.getY(vi), col.getZ(vi));
          }
          const baseI = f * 6;
          for (let k = 0; k < 6; k++) {
            idxArr.push((idx.getX(baseI + k) - baseV) + vOffset);
          }
          vOffset += 4;
        }
      });

      if (idxArr.length === 0) return;
      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
      merged.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
      merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
      merged.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
      merged.setIndex(idxArr);

      const batchMesh = new THREE.Mesh(merged, mat);
      batchMesh.matrixAutoUpdate = false;
      batchMesh.userData.isBatched = true;
      this.group.add(batchMesh);
    });

    loose.forEach(m => {
      tempGroup.remove(m);
      this.group.add(m);
    });
  },

  applyRoom(roomId) {
    this.currentRoom = roomId;
    this.clearGroup();

    const tempGroup = new THREE.Group();
    const put = (x, y, z, tex, col, shape, em) => MyCat.RoomBlocks.place(tempGroup, x, y, z, tex, col, shape, em);

    const themes = {
      living:  { floor: 'oak_planks',        wall: 'birch_planks',      log: 'oak_log',         roof: 'spruce_planks',     seat: 'blue_wool', trim: 'light_blue_wool', slab: 'oak_planks' },
      kitchen: { floor: 'stone_bricks',      wall: 'bricks',            log: 'spruce_log',      roof: 'oak_planks',        seat: 'blue_wool', trim: 'light_blue_wool', slab: 'spruce_planks' },
      bath:    { floor: 'prismarine_bricks', wall: 'polished_diorite',  log: 'dark_prismarine', roof: 'quartz_block_side', seat: 'blue_wool', trim: 'light_blue_wool', slab: 'quartz_block_side' },
      bed:     { floor: 'spruce_planks',     wall: 'oak_planks',        log: 'spruce_log',      roof: 'dark_oak_planks',   seat: 'blue_wool', trim: 'light_blue_wool', slab: 'spruce_planks' }
    };
    const th = themes[roomId] || themes.living;
    const hasWin = (roomId !== 'bath');

    for (let x = -5; x <= 8; x++) {
      for (let z = -4; z <= 5; z++) {
        put(x, -1, z, th.floor, '#8f653c');
        const isBeam = (x === -5 || x === 8 || z === -4);
        put(x, 5, z, isBeam ? th.log : th.roof, '#5c422c');
      }
    }

    for (let y = 0; y <= 4; y++) {
      for (let x = -5; x <= 8; x++) {
        if (hasWin && (x === -1 || x === 0) && (y === 1 || y === 2)) continue;
        put(x, y, -4, (x === -5 || x === 8) ? th.log : th.wall, '#c8b77a');
      }
      for (let z = -3; z <= 5; z++) {
        put(-5, y, z, (z === 5) ? th.log : th.wall, '#c8b77a');
      }
    }

    if (hasWin) {
      MyCat.RoomBlocks.placeGlassPane(tempGroup, 0.0, 2.0, -3.5, 2, 2);
      put(-1, 0, -3, th.slab, '#b58d52', 'slab');
      put(0,  0, -3, th.slab, '#b58d52', 'slab');
    }

    MyCat.RoomBlocks.placeLantern(tempGroup, -1, 5.0, 0);
    put(0, 0, 0, 'blue_wool', '#2c419e');

    MyCat.RoomDecor.build(tempGroup, roomId, th);
    this.bakeRoomBatches(tempGroup);
  }
};
