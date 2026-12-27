MyCat.RoomDecor = {
  build(group, roomId) {
    const put = (x, y, z, tex, col, shape, em) => MyCat.RoomBlocks.place(group, x, y, z, tex, col, shape, em);

    if (roomId === 'living') {
      // 1. Угловой диван из синей шерсти + подлокотники из еловых плит + ковёр
      for (let x = -4; x <= -2; x++) {
        put(x, 0, -3, 'blue_wool', '#3b5ba5', 'slab');
        put(x, 0, -3, 'spruce_planks', '#6b4c2e', 'top_slab');
      }
      put(-4, 0, -2, 'blue_wool', '#3b5ba5', 'slab');
      put(-4, 0, -1, 'spruce_planks', '#6b4c2e', 'slab');

      // 2. Встроенный аквариум в стене с морским фонарём и ламинарией (фишка из TikTok!)
      put(-1, 0, -3, 'spruce_planks', '#6b4c2e');
      put(0, 0, -3, 'spruce_planks', '#6b4c2e');
      put(-1, 1, -3, 'glass', '#7ad7ff');
      put(0, 1, -3, 'glass', '#7ad7ff');
      put(-1, 2, -3, 'spruce_planks', '#6b4c2e', 'slab');
      put(0, 2, -3, 'spruce_planks', '#6b4c2e', 'slab');
      put(0, 0, -4, 'sea_lantern', '#9be7ff', 'cube', true);

      // 3. Библиотечный угол с книжными полками, листвой и горшком
      put(2, 0, -3, 'bookshelf', '#8f653c'); put(3, 0, -3, 'bookshelf', '#8f653c');
      put(2, 1, -3, 'bookshelf', '#8f653c'); put(3, 1, -3, 'bookshelf', '#8f653c');
      put(2, 2, -3, 'oak_leaves', '#5a8f3d'); put(3, 2, -3, 'oak_planks', '#a2824e', 'slab');
    } else if (roomId === 'kitchen') {
      // Кухонный гарнитур: печка-вытяжка, верстак, бочки, навесные шкафчики и холодильник
      put(-4, 0, -3, 'crafting_table_front', '#a2824e');
      put(-3, 0, -3, 'furnace_front', '#7a7a7a');
      put(-2, 0, -3, 'oak_planks', '#a2824e');
      put(-1, 0, -3, 'barrel_side', '#735332');
      // Вытяжка и навесные шкафы сверху
      put(-3, 2, -3, 'polished_andesite', '#999', 'top_slab');
      put(-2, 2, -3, 'barrel_side', '#735332');
      put(-1, 2, -3, 'barrel_side', '#735332');
      // Двухблочный холодильник с ручкой
      put(2, 0, -3, 'iron_block', '#e6eef5'); put(2, 1, -3, 'iron_block', '#e6eef5');
      put(3, 0, -3, 'oak_leaves', '#5a8f3d');
    } else if (roomId === 'bath') {
      // Ванна из кварцевых плит с водой внутри + душевая перегородка из стекла + морские фонари
      for (let x = -4; x <= -2; x++) {
        put(x, 0, -3, 'quartz_block_side', '#fff', 'slab');
        put(x, 0, -2, 'quartz_block_side', '#fff', 'slab');
      }
      put(-1, 0, -3, 'glass', '#bfe6ff');
      put(-1, 1, -3, 'glass', '#bfe6ff');
      put(2, 0, -3, 'barrel_side', '#735332');
      put(3, 0, -3, 'sea_lantern', '#a8f0ff', 'cube', true);
    } else if (roomId === 'bed') {
      // Уютная кровать с изголовьем из книжных полок, балдахином из дубовых столбиков и прикроватной тумбой
      put(-4, 0, -3, 'white_wool', '#fff', 'slab'); put(-3, 0, -3, 'red_wool', '#b83232', 'slab');
      put(-4, 0, -2, 'white_wool', '#fff', 'slab'); put(-3, 0, -2, 'red_wool', '#b83232', 'slab');
      put(-4, 1, -3, 'bookshelf', '#8f653c'); put(-4, 1, -2, 'bookshelf', '#8f653c');
      put(-4, 2, -3, 'oak_leaves', '#5a8f3d');
      put(2, 0, -3, 'spruce_planks', '#735332');
      put(3, 0, -3, 'oak_leaves', '#5a8f3d');
    }
  }
};
