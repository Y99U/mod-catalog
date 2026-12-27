MyCat.UI = {
  toastTimer: null,
  lastRenderedLevel: -1,
  lastCoins: -1,

  isMob() {
    return window.innerWidth <= 768;
  },

  init() {
    MyCat.Icons.applyGuiTextures();
    MyCat.Font.init();
    const mob = this.isMob();
    const ico = (k, sz = 32) => MyCat.Icons.html(k, mob ? Math.round(sz * 0.72) : sz);
    const sc = (val) => mob ? Math.max(1.5, val - 0.5) : val;

    const petInfo = document.querySelector('.pet-info');
    const backBtn = document.createElement('button');
    backBtn.className = 'mc-btn';
    backBtn.onclick = () => {
      MyCat.State.save();
      window.location.href = '../';
    };
    MyCat.Font.renderEl(backBtn, 'Назад', ico('living', 26), sc(2.5));
    petInfo.prepend(backBtn);

    const topRight = document.querySelector('.hud-top');
    const actionsDiv = document.createElement('div');
    actionsDiv.style.display = 'flex';
    actionsDiv.style.gap = mob ? '6px' : '12px';

    const volBtn = document.createElement('button');
    volBtn.className = 'mc-btn';
    volBtn.id = 'btn-vol';
    volBtn.onclick = () => {
      const v = MyCat.Audio.cycleVolume();
      this.updateVolBtn();
      this.toast(`Громкость: ${Math.round(v * 100)}%`, 'note_block');
    };

    const babyBtn = document.createElement('button');
    babyBtn.className = 'mc-btn';
    babyBtn.id = 'btn-baby';
    babyBtn.onclick = () => this.toggleBaby();

    const skinBtn = document.getElementById('btn-skins');
    skinBtn.onclick = () => this.openSkins();
    MyCat.Font.renderEl(skinBtn, 'Окрас', ico('cat', 30), sc(3));

    actionsDiv.append(volBtn, babyBtn, skinBtn);
    topRight.appendChild(actionsDiv);
    this.updateVolBtn();
    this.updateBabyBtn();

    const rooms = [
      { id: 'living', name: 'Зал', icon: 'living' },
      { id: 'kitchen', name: 'Кухня', icon: 'kitchen' },
      { id: 'bath', name: 'Ванная', icon: 'bath' },
      { id: 'bed', name: 'Спальня', icon: 'bed' }
    ];

    const bar = document.getElementById('room-bar');
    bar.innerHTML = rooms.map(r =>
      `<button class="mc-slot ${MyCat.State.data.room === r.id ? 'active' : ''}" data-room="${r.id}"></button>`
    ).join('');

    bar.querySelectorAll('.mc-slot').forEach((btn, i) => {
      const r = rooms[i];
      MyCat.Font.renderEl(btn, r.name, ico(r.icon, 32), mob ? 1.8 : 2.5);
      btn.onclick = () => {
        bar.querySelectorAll('.mc-slot').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        MyCat.State.data.room = btn.dataset.room;
        if (btn.dataset.room !== 'bed') MyCat.State.data.sleeping = false;
        MyCat.Room3D.applyRoom(btn.dataset.room);
        this.renderTray();
      };
    });

    this.renderTray();
  },

  updateVolBtn() {
    const btn = document.getElementById('btn-vol');
    if (!btn) return;
    const mob = this.isMob();
    const pct = Math.round(MyCat.Audio.getMaster() * 100);
    MyCat.Font.renderEl(btn, `${pct}%`, MyCat.Icons.html('note_block', mob ? 20 : 28), mob ? 2.2 : 3, pct === 0 ? '#ff6b6b' : '#ffffff');
  },

  updateBabyBtn() {
    const btn = document.getElementById('btn-baby');
    if (!btn) return;
    const mob = this.isMob();
    const isBaby = MyCat.State.data.isBaby;
    MyCat.Font.renderEl(btn, isBaby ? 'Котёнок' : 'Взрослый', MyCat.Icons.html(isBaby ? 'milk' : 'xp', mob ? 20 : 28), mob ? 2.2 : 3);
  },

  toggleBaby() {
    const st = MyCat.State.data;
    st.isBaby = !st.isBaby;
    this.updateBabyBtn();
    MyCat.CatModel.build(MyCat.Main.scene);
    MyCat.Audio.meow(st.isBaby ? 1.45 : 1.0);
    this.toast(st.isBaby ? 'Режим котёнка' : 'Взрослый кот', st.isBaby ? 'milk' : 'cat');
  },

  addActionBtn(tray, iconKey, label, onClick) {
    const mob = this.isMob();
    const btn = document.createElement('button');
    btn.className = 'mc-btn';
    btn.onclick = onClick;
    MyCat.Font.renderEl(btn, label, MyCat.Icons.html(iconKey, mob ? 22 : 28), mob ? 2.0 : 2.5);
    tray.appendChild(btn);
  },

  renderTray() {
    const tray = document.getElementById('action-tray');
    const st = MyCat.State.data;
    tray.innerHTML = '';

    if (st.room === 'living') {
      this.addActionBtn(tray, 'pet', 'Погладить', () => MyCat.Interact.onPetCat());
      this.addActionBtn(tray, 'note_block', 'Нота', () => MyCat.NoteBlock.playNote());
      this.addActionBtn(tray, 'groom', 'Умыться', () => MyCat.CatAnim.trigger('groom', 2.4));
      this.addActionBtn(tray, 'scratch', 'Почесаться', () => MyCat.CatAnim.trigger('scratch', 2.0));
      this.addActionBtn(tray, 'stretch', 'Потянуться', () => MyCat.CatAnim.trigger('stretch', 2.6));
    } else if (st.room === 'kitchen') {
      MyCat.CONFIG.FOODS.forEach(f => {
        const cleanName = f.name.replace(/^[^\s]+\s/, '');
        this.addActionBtn(tray, f.id, `${cleanName} (${f.cost})`, () => MyCat.Interact.feed(f.id));
      });
      this.addActionBtn(tray, 'levitation', 'Левитация (15)', () => MyCat.CatPotions.drink('levitation'));
      this.addActionBtn(tray, 'speed', 'Скорость (15)', () => MyCat.CatPotions.drink('speed'));
    } else if (st.room === 'bath') {
      this.addActionBtn(tray, 'soap', 'Намылить', () => this.washAction('soap'));
      this.addActionBtn(tray, 'shower', 'Душ', () => this.washAction('shower'));
    } else if (st.room === 'bed') {
      this.addActionBtn(tray, st.sleeping ? 'sun' : 'moon', st.sleeping ? 'Включить свет' : 'Выключить свет', () => this.toggleSleep());
    }
  },

  washAction(type) {
    MyCat.State.addXp(10);
    MyCat.Audio.splash();
    MyCat.CatAnim.trigger('wash', 1.2);
    MyCat.Room3D.spawnFX('bubble', 12, 1.45);
    this.toast(type === 'soap' ? 'Кот в мыльной пене!' : 'Свежесть и чистота!', type);
  },

  toggleSleep() {
    const st = MyCat.State.data;
    st.sleeping = !st.sleeping;
    this.renderTray();
    this.toast(st.sleeping ? 'Кот лёг спать...' : 'Доброе утро!', st.sleeping ? 'moon' : 'sun');
  },

  openSkins() {
    const modal = document.getElementById('modal');
    const st = MyCat.State.data;
    const mob = this.isMob();
    const ico = (k, sz = 20) => MyCat.Icons.html(k, mob ? 16 : sz);

    const card = document.createElement('div');
    card.className = 'modal-card';

    const title = document.createElement('div');
    title.style.textAlign = 'center';
    MyCat.Font.renderEl(title, 'Выбор породы кота', '', mob ? 2.0 : 2.5, '#3f3f3f');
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
      MyCat.Font.renderEl(lbl, shortName, '', mob ? 1.7 : 2, isSel ? '#ffff55' : '#ffffff');

      const btn = document.createElement('button');
      btn.className = 'mc-btn';
      btn.onclick = () => this.selectSkin(s.id);
      if (isSel) {
        MyCat.Font.renderEl(btn, 'Выбран', '', mob ? 1.7 : 2, '#55ff55');
      } else if (owned) {
        MyCat.Font.renderEl(btn, 'Надеть', '', mob ? 1.7 : 2, '#ffffff');
      } else {
        MyCat.Font.renderEl(btn, `${s.cost}`, ico('emerald', 20), mob ? 1.7 : 2, '#ffffff');
      }

      item.append(lbl, btn);
      grid.appendChild(item);
    });

    const closeBtn = document.createElement('button');
    closeBtn.className = 'mc-btn';
    closeBtn.style.justifyContent = 'center';
    closeBtn.onclick = () => modal.classList.add('hidden');
    MyCat.Font.renderEl(closeBtn, 'Закрыть', '', mob ? 2.0 : 2.5, '#ffffff');

    card.append(grid, closeBtn);
    modal.innerHTML = '';
    modal.appendChild(card);
    modal.classList.remove('hidden');
  },

  selectSkin(id) {
    const st = MyCat.State.data;
    const cfg = MyCat.CONFIG.SKINS.find(x => x.id === id);
    if (!st.ownedSkins.includes(id)) {
      if (st.coins < cfg.cost) { this.toast('Не хватает изумрудов!', 'emerald'); return; }
      st.coins -= cfg.cost;
      st.ownedSkins.push(id);
    }
    st.skin = id;
    MyCat.CatModel.build(MyCat.Main.scene);
    MyCat.Audio.meow(st.isBaby ? 1.45 : 1.1);
    this.openSkins();
  },

  updateHUD() {
    const st = MyCat.State.data;
    const mob = this.isMob();
    const ico = (k, sz = 28) => MyCat.Icons.html(k, mob ? 20 : sz);
    const coinsFloor = Math.floor(st.coins);

    if (this.lastRenderedLevel !== st.level || this.lastCoins !== coinsFloor) {
      this.lastRenderedLevel = st.level;
      this.lastCoins = coinsFloor;
      MyCat.Font.renderEl(document.getElementById('pet-level'), `Ур. ${st.level}`, ico('xp'), mob ? 2.2 : 3, '#ffff55');
      MyCat.Font.renderEl(document.getElementById('coin-count'), `${coinsFloor}`, ico('emerald'), mob ? 2.2 : 3, '#ffff55');
      MyCat.Font.renderLevel(st.level);
    }

    const need = st.level * 100;
    const pct = Math.min(100, Math.round((st.xp / need) * 100));
    document.getElementById('xp-fill').style.width = `${pct}%`;
  },

  toast(msg, iconKey = 'xp') {
    const mob = this.isMob();
    const t = document.getElementById('toast');
    const iconHtml = MyCat.Icons.html(iconKey, mob ? 20 : 28);
    MyCat.Font.renderEl(t, msg, iconHtml, mob ? 2.0 : 2.5, '#ffff55');
    t.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
  }
};
