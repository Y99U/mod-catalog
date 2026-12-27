MyCat.Room3D = {
  group: new THREE.Group(),
  pendingBake: false,
  waitFrames: 0,
  currentRoom: 'living',

  init(scene) {
    scene.add(this.group);
    MyCat.RoomBlocks.init();
    MyCat.RoomFX.init(scene);
    MyCat.RoomWindow.init(scene);
    this.applyRoom(MyCat.State.data.room);

    window.addEventListener('resize', () => {
      if (this.currentRoom) this.applyRoom(this.currentRoom);
    });
  },

  spawnFX(color, count = 8, yBase = 1.4) {
    MyCat.RoomFX.spawn(color, count, yBase);
  },

  update(dt, time) {
    MyCat.RoomFX.update(dt);
    MyCat.RoomWindow.update(dt, time);

    if (this.pendingBake) {
      this.waitFrames++;
      // Ждём минимум 3 кадра И полной загрузки всех текстур на слабых телефонах (до 3 сек таймаут)
      const ready = MyCat.RoomBaker.areTexturesReady(this.group);
      if ((this.waitFrames >= 3 && ready) || this.waitFrames > 120) {
        this.pendingBake = false;
        MyCat.RoomBaker.bake(this.group);
      }
    }
  },

  clearGroup() {
    while (this.group.children.length) {
      const ch = this.group.children[0];
      if (ch.isMesh && ch.geometry && ch.geometry !== MyCat.RoomBlocks.unitCubeGeo) ch.geometry.dispose();
      this.group.remove(ch);
    }
    MyCat.RoomBaker.clear(MyCat.Main && MyCat.Main.camera);
  },

  applyRoom(roomId) {
    this.currentRoom = roomId;
    this.clearGroup();

    const put = (x, y, z, tex, col, shape, em) => MyCat.RoomBlocks.place(this.group, x, y, z, tex, col, shape, em);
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
      MyCat.RoomBlocks.placeGlassPane(this.group, 0.0, 2.0, -3.5, 2, 2);
      put(-1, 0, -3, th.slab, '#b58d52', 'slab');
      put(0,  0, -3, th.slab, '#b58d52', 'slab');
    }

    MyCat.RoomBlocks.placeLantern(this.group, -1, 5.0, 0);
    const seatBlk = put(0, 0, 0, 'blue_wool', '#2c419e');
    seatBlk.userData.keep3D = true;

    MyCat.RoomDecor.build(this.group, roomId, th);
    this.pendingBake = true;
    this.waitFrames = 0;
  }
};
