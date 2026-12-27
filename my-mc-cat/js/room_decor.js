MyCat.RoomDecor = {
  build(group, roomId, th) {
    const put = (x, y, z, tex, col, shape, em) => MyCat.RoomBlocks.place(group, x, y, z, tex, col, shape, em);

    for (let cx = -2; cx <= 2; cx++) {
      for (let cz = -2; cz <= 2; cz++) {
        if (cx === 0 && cz === 0) continue;
        const isBorder = (Math.abs(cx) === 2 || Math.abs(cz) === 2);
        put(
          cx, 0, cz,
          isBorder ? 'blue_wool' : 'light_blue_wool',
          isBorder ? '#2c419e' : '#58a8d8',
          'carpet'
        );
      }
    }

    for (let x = -4; x <= 2; x++) {
      put(x, 3, -3, th.slab, '#9e7442', 'top_slab');
    }
    for (let z = -3; z <= 2; z++) {
      put(-4, 3, z, th.slab, '#9e7442', 'top_slab');
    }

    if (roomId === 'living') {
      put(-4, 0, -3, 'bookshelf', '#7c5832');
      put(-4, 1, -3, 'bookshelf', '#7c5832');
      put(-4, 2, -3, 'barrel_side', '#6e4e2e');
      put(-3, 0, -3, 'bookshelf', '#7c5832');
      put(-3, 1, -3, 'oak_planks', '#a87e46', 'slab');

      put(1, 0, -3, 'crafting_table_front', '#7a5430');
      put(2, 0, -3, 'barrel_side', '#6e4e2e');
      put(2, 1, -3, 'bookshelf', '#7c5832');
      put(2, 2, -3, 'bookshelf', '#7c5832');
      put(3, 0, -3, 'bookshelf', '#7c5832');
      put(3, 1, -3, 'bookshelf', '#7c5832');

      put(-4, 0, -2, 'barrel_side', '#6e4e2e');
      put(-4, 0, -1, th.slab, '#a87e46', 'slab');
      put(-4, 0,  0, th.slab, '#a87e46', 'slab');
      put(-4, 0,  1, 'barrel_side', '#6e4e2e');
      put(-4, 1,  1, 'oak_leaves', '#499e28');
    } else if (roomId === 'kitchen') {
      put(-4, 0, -3, 'furnace_front', '#6e6e6e');
      put(-4, 1, -3, 'furnace_front', '#6e6e6e');
      put(-3, 0, -3, 'crafting_table_front', '#7a5430');
      put(-2, 0, -3, 'barrel_side', '#6e4e2e');
      put(1,  0, -3, 'barrel_side', '#6e4e2e');
      put(2,  0, -3, 'furnace_front', '#6e6e6e');
      put(2,  1, -3, 'barrel_side', '#6e4e2e');

      put(-4, 0, -1, 'barrel_side', '#6e4e2e');
      put(-4, 0,  0, 'crafting_table_front', '#7a5430');
      put(-4, 0,  1, 'barrel_side', '#6e4e2e');
    } else if (roomId === 'bath') {
      for (let x = -3; x <= 2; x++) {
        put(x, 0, -3, 'quartz_block_side', '#ecebe6');
        put(x, 1, -3, 'quartz_block_side', '#ecebe6', 'slab');
      }
      put(-4, 0, -3, 'dark_prismarine', '#2b544d');
      put(-4, 1, -3, 'dark_prismarine', '#2b544d');
      put(3,  0, -3, 'dark_prismarine', '#2b544d');
      put(3,  1, -3, 'dark_prismarine', '#2b544d');

      put(-4, 0, -1, 'barrel_side', '#6e4e2e');
      put(-4, 0,  1, 'barrel_side', '#6e4e2e');
      put(-4, 1,  1, 'oak_leaves', '#499e28');
    } else if (roomId === 'bed') {
      put(-4, 0, -2, 'white_wool', '#f0f0f0', 'slab');
      put(-4, 0, -1, 'white_wool', '#f0f0f0', 'slab');
      put(-3, 0, -2, 'purple_wool', '#7b3fa0', 'slab');
      put(-3, 0, -1, 'purple_wool', '#7b3fa0', 'slab');
      put(-2, 0, -2, 'purple_wool', '#7b3fa0', 'slab');
      put(-2, 0, -1, 'purple_wool', '#7b3fa0', 'slab');

      put(-4, 0, -3, 'barrel_side', '#6e4e2e');
      put(-4, 0,  0, 'barrel_side', '#6e4e2e');
      put(-4, 1,  0, 'oak_leaves', '#499e28');
      put(1,  0, -3, 'bookshelf', '#7c5832');
      put(2,  0, -3, 'bookshelf', '#7c5832');
      put(2,  1, -3, 'bookshelf', '#7c5832');
    }
  }
};
