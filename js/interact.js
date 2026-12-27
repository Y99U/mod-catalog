MyCat.Interact = {
  raycaster: new THREE.Raycaster(),
  petDist: 0,
  lastPt: null,

  bind(canvas, camera) {
    canvas.addEventListener('pointerdown', (e) => {
      this.lastPt = { x: e.clientX, y: e.clientY };
      this.petDist = 0;
      this.updateLook(e, camera);
    });

    canvas.addEventListener('pointermove', (e) => {
      this.updateLook(e, camera);
      if (!this.lastPt || !e.buttons) return;
      const dx = e.clientX - this.lastPt.x;
      const dy = e.clientY - this.lastPt.y;
      this.petDist += Math.hypot(dx, dy);
      this.lastPt = { x: e.clientX, y: e.clientY };

      if (this.petDist > 65 && this.hitCat(e.clientX, e.clientY, camera)) {
        this.petDist = 0;
        this.onPetCat();
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      if (this.petDist < 20 && this.hitCat(e.clientX, e.clientY, camera)) {
        this.onTapCat();
      }
      this.lastPt = null;
    });
  },

  updateLook(e, camera) {
    const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
    MyCat.CatAnim.setLookTarget(ndcX, ndcY);
  },

  hitCat(clientX, clientY, camera) {
    if (!MyCat.CatModel.root) return false;
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, camera);
    return this.raycaster.intersectObjects(MyCat.CatModel.root.children, true).length > 0;
  },

  onPetCat() {
    const st = MyCat.State.data;
    if (st.sleeping) return;

    if (st.room === 'bath') {
      MyCat.Audio.splash();
      MyCat.CatAnim.trigger('wash', 0.8);
      MyCat.Room3D.spawnFX('bubble', 10, 1.45);
    } else {
      st.coins += 2;
      MyCat.Audio.purr();
      MyCat.CatAnim.trigger('happy', 0.9);
      MyCat.Room3D.spawnFX('heart', 7, 1.55);
    }
    MyCat.State.addXp(8);
  },

  onTapCat() {
    const st = MyCat.State.data;
    if (st.sleeping) {
      st.sleeping = false;
      MyCat.Audio.meow(0.85);
      MyCat.UI.toast('🥱 Кот проснулся!');
      return;
    }
    MyCat.Audio.meow(1.05);
    MyCat.CatAnim.trigger('poke', 0.65);
    MyCat.Room3D.spawnFX('note', 4, 1.65);
    MyCat.State.addXp(4);
  },

  feed(foodId) {
    const f = MyCat.CONFIG.FOODS.find(x => x.id === foodId);
    const st = MyCat.State.data;
    if (!f || st.coins < f.cost) {
      MyCat.UI.toast('Не хватает монет 🪙!');
      return;
    }
    st.coins -= f.cost;
    st.sleeping = false;
    MyCat.State.addXp(15);
    MyCat.Audio.eat();

    if (f.effect === 'fire') {
      MyCat.CatAnim.trigger('poke', 1.3);
      MyCat.Room3D.spawnFX('fire', 16, 1.55);
      MyCat.UI.toast('🔥 ОГО! Острый перец!');
    } else if (f.effect === 'freeze') {
      MyCat.CatAnim.trigger('wash', 1.2);
      MyCat.Room3D.spawnFX('freeze', 14, 1.55);
      MyCat.UI.toast('❄️ Брр, холодное мороженое!');
    } else {
      MyCat.CatAnim.trigger('eat', 1.1);
      MyCat.Room3D.spawnFX('happy', 9, 1.55);
      MyCat.UI.toast(`😋 Вкусно: ${f.name}!`);
    }
  }
};
