MyCat.UISkins = {
  open() {
    const modal = document.getElementById('modal');
    const st = MyCat.State.data;
    const mob = MyCat.UI.isMob();
    const ico = (k, sz = 20) => MyCat.Icons.html(k, mob ? 14 : sz);

    const card = document.createElement('div');
    card.className = 'modal-card';

    const title = document.createElement('div');
    title.style.textAlign = 'center';
    MyCat.Font.renderEl(title, 'Выбор породы кота', '', mob ? 1.6 : 2.5, '#3f3f3f');
    card.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'skins-grid';

    MyCat.CONFIG.SKINS.forEach(s => {
      const owned = st.ownedSkins.includes(s.id);
      const isSel = st.skin === s.id;
      const shortName = s.name.split(' (')[0];

      const item = document.createElement('div');
      item.className = 'skin-card' + (isSel ? ' selected' : '');

      const lbl = document.createElement('div');
      MyCat.Font.renderEl(lbl, shortName, '', mob ? 1.35 : 2, isSel ? '#ffff55' : '#ffffff');

      const btn = document.createElement('button');
      btn.className = 'mc-btn';
      btn.onclick = () => this.select(s.id);

      if (isSel) {
        MyCat.Font.renderEl(btn, 'Выбран', '', mob ? 1.35 : 2, '#55ff55');
      } else if (owned) {
        MyCat.Font.renderEl(btn, 'Надеть', '', mob ? 1.35 : 2, '#ffffff');
      } else {
        MyCat.Font.renderEl(btn, `${s.cost}`, ico('emerald', 20), mob ? 1.35 : 2, '#ffffff');
      }

      item.append(lbl, btn);
      grid.appendChild(item);
    });

    const closeBtn = document.createElement('button');
    closeBtn.className = 'mc-btn';
    closeBtn.style.justifyContent = 'center';
    closeBtn.onclick = () => modal.classList.add('hidden');
    MyCat.Font.renderEl(closeBtn, 'Закрыть', '', mob ? 1.6 : 2.5, '#ffffff');

    card.append(grid, closeBtn);
    modal.innerHTML = '';
    modal.appendChild(card);
    modal.classList.remove('hidden');
  },

  select(id) {
    const st = MyCat.State.data;
    const cfg = MyCat.CONFIG.SKINS.find(x => x.id === id);
    if (!st.ownedSkins.includes(id)) {
      if (st.coins < cfg.cost) {
        MyCat.UI.toast('Не хватает изумрудов!', 'emerald');
        return;
      }
      st.coins -= cfg.cost;
      st.ownedSkins.push(id);
    }
    st.skin = id;
    MyCat.CatModel.build(MyCat.Main.scene);
    MyCat.Audio.meow(st.isBaby ? 1.45 : 1.1);
    this.open();
  }
};
