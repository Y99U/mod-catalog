MyCat.UI = {
  toastTimer: null,
  lastRenderedLevel: -1,
  lastCoins: -1,
  lastMobState: null,

  isMob() {
    return window.innerWidth <= 768;
  },

  init() {
    MyCat.Icons.applyGuiTextures();
    MyCat.Font.init();
    this.lastMobState = this.isMob();
    this.buildTopAndBottom();

    window.addEventListener('resize', () => {
      const curMob = this.isMob();
      if (curMob !== this.lastMobState) {
        this.lastMobState = curMob;
        this.lastRenderedLevel = -1;
        this.buildTopAndBottom();
      }
    });
  },

  buildTopAndBottom() {
    const mob = this.isMob();
    const ico = (k, sz) => MyCat.Icons.html(k, mob ? Math.round(sz * 0.56) : sz);

    const petInfo = document.querySelector('.pet-info');
    const oldBack = document.getElementById('btn-back-cat');
    if (oldBack) oldBack.remove();

    const backBtn = document.createElement('button');
    backBtn.className = 'mc-btn';
    backBtn.id = 'btn-back-cat';
    backBtn.onclick = () => {
      MyCat.State.save();
      window.location.href = '../';
    };
    MyCat.Font.renderEl(backBtn, 'Назад', ico('living', 26), mob ? 1.35 : 2.5);
    petInfo.prepend(backBtn);

    const topRight = document.querySelector('.hud-top');
    let actionsDiv = document.getElementById('top-right-actions');
    if (!actionsDiv) {
      actionsDiv = document.createElement('div');
      actionsDiv.id = 'top-right-actions';
      actionsDiv.style.display = 'flex';
      topRight.appendChild(actionsDiv);
    }
    actionsDiv.style.gap = mob ? '4px' : '12px';

    let volBtn = document.getElementById('btn-vol');
    if (!volBtn) {
      volBtn = document.createElement('button');
      volBtn.className = 'mc-btn';
      volBtn.id = 'btn-vol';
      volBtn.onclick = () => {
        const v = MyCat.Audio.cycleVolume();
        this.updateVolBtn();
        this.toast(`Громкость: ${Math.round(v * 100)}%`, 'note_block');
      };
      actionsDiv.appendChild(volBtn);
    }

    let babyBtn = document.getElementById('btn-baby');
    if (!babyBtn) {
      babyBtn = document.createElement('button');
      babyBtn.className = 'mc-btn';
      babyBtn.id = 'btn-baby';
      babyBtn.onclick = () => this.toggleBaby();
      actionsDiv.appendChild(babyBtn);
    }

    const skinBtn = document.getElementById('btn-skins');
    skinBtn.onclick = () => MyCat.UISkins.open();
    MyCat.Font.renderEl(skinBtn, 'Окрас', ico('cat', 30), mob ? 1.35 : 3);
    actionsDiv.appendChild(skinBtn);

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
      MyCat.Font.renderEl(btn, r.name, ico(r.icon, 32), mob ? 1.25 : 2.5);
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
    MyCat.Font.renderEl(btn, `${pct}%`, MyCat.Icons.html('note_block', mob ? 16 : 28), mob ? 1.35 : 3, pct === 0 ? '#ff6b6b' : '#ffffff');
  },

  updateBabyBtn() {
    const btn = document.getElementById('btn-baby');
    if (!btn) return;
    const mob = this.isMob();
    const isBaby = MyCat.State.data.isBaby;
    MyCat.Font.renderEl(btn, isBaby ? 'Котёнок' : 'Взрослый', MyCat.Icons.html(isBaby ? 'milk' : 'xp', mob ? 16 : 28), mob ? 1.35 : 3);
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
    MyCat.Font.renderEl(btn, label, MyCat.Icons.html(iconKey, mob ? 16 : 28), mob ? 1.35 : 2.5);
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

  updateHUD() {
    const st = MyCat.State.data;
    const mob = this.isMob();
    const ico = (k, sz = 28) => MyCat.Icons.html(k, mob ? 16 : sz);
    const coinsFloor = Math.floor(st.coins);

    if (this.lastRenderedLevel !== st.level || this.lastCoins !== coinsFloor) {
      this.lastRenderedLevel = st.level;
      this.lastCoins = coinsFloor;
      MyCat.Font.renderEl(document.getElementById('pet-level'), `Ур. ${st.level}`, ico('xp'), mob ? 1.4 : 3, '#ffff55');
      MyCat.Font.renderEl(document.getElementById('coin-count'), `${coinsFloor}`, ico('emerald'), mob ? 1.4 : 3, '#ffff55');
      MyCat.Font.renderLevel(st.level);
    }

    const need = st.level * 100;
    const pct = Math.min(100, Math.round((st.xp / need) * 100));
    document.getElementById('xp-fill').style.width = `${pct}%`;
  },

  toast(msg, iconKey = 'xp') {
    const mob = this.isMob();
    const t = document.getElementById('toast');
    const iconHtml = MyCat.Icons.html(iconKey, mob ? 16 : 28);
    MyCat.Font.renderEl(t, msg, iconHtml, mob ? 1.4 : 2.5, '#ffff55');
    t.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
  }
};
