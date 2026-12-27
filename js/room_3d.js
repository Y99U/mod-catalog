MyCat.Room3D = {
  group: new THREE.Group(),

  init(scene) {
    scene.add(this.group);
    MyCat.RoomBlocks.init();
    MyCat.RoomFX.init(scene);
    this.applyRoom(MyCat.State.data.room);
  },

  spawnFX(color, count = 8, yBase = 1.4) {
    MyCat.RoomFX.spawn(color, count, yBase);
  },

  update(dt) {
    MyCat.RoomFX.update(dt);
  },

  applyRoom(roomId) {
    while (this.group.children.length) this.group.remove(this.group.children[0]);
    const put = (x, y, z, tex, col, shape, em) => MyCat.RoomBlocks.place(this.group, x, y, z, tex, col, shape, em);

    const themes = {
      living:  { floor: 'oak_planks',        wall: 'birch_planks',      log: 'oak_log',         roof: 'spruce_planks',     seat: 'red_wool' },
      kitchen: { floor: 'stone_bricks',      wall: 'bricks',            log: 'spruce_log',      roof: 'oak_planks',        seat: 'orange_wool' },
      bath:    { floor: 'prismarine_bricks', wall: 'polished_diorite',  log: 'dark_prismarine', roof: 'quartz_block_side', seat: 'light_blue_wool' },
      bed:     { floor: 'spruce_planks',     wall: 'oak_planks',        log: 'spruce_log',      roof: 'dark_oak_planks',   seat: 'purple_wool' }
    };
    const th = themes[roomId] || themes.living;

    for (let x = -5; x <= 4; x++) {
      for (let z = -4; z <= 3; z++) {
        put(x, -1, z, th.floor, '#8f653c');
        const isBeam = (x === -5 || x === 4 || z === -4);
        put(x, 5, z, isBeam ? th.log : th.roof, '#5c422c');
      }
    }

    for (let y = 0; y <= 4; y++) {
      for (let x = -5; x <= 4; x++) {
        put(x, y, -4, (x === -5 || x === 4) ? th.log : th.wall, '#c8b77a');
      }
      for (let z = -3; z <= 3; z++) {
        put(-5, y, z, (z === 3) ? th.log : th.wall, '#c8b77a');
      }
    }

    // Фонарь висит прямо рядом с котом в (-1, 0), на высоте 1.95 блока — чётко виден в кадре!
    MyCat.RoomBlocks.placeLantern(this.group, -1, 5.0, 0, roomId === 'bed');

    // Блок шерсти под котом (0, 0, 0)
    put(0, 0, 0, th.seat, '#c93b3b');

    MyCat.RoomDecor.build(this.group, roomId);
  }
};
