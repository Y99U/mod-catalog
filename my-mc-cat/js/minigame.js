MyCat.MiniGame = {
  timer: null,
  score: 0,
  timeLeft: 15,

  open() {
    this.score = 0;
    this.timeLeft = 15;
    const modal = document.getElementById('modal');
    modal.innerHTML = `<div class="modal-card" style="max-width:420px;text-align:center">
      <h3>🎣 Мини-игра «Лови рыбку»</h3>
      <div id="mg-hud" style="font-weight:bold">⏱️ 15с | 🐟 0</div>
      <div id="mg-field" style="position:relative;height:260px;background:#2b5876;border:3px solid #1e1e1e;overflow:hidden"></div>
      <button class="mc-btn" onclick="MyCat.MiniGame.close()">Выйти</button>
    </div>`;
    modal.classList.remove('hidden');

    this.timer = setInterval(() => {
      this.timeLeft--;
      const hud = document.getElementById('mg-hud');
      if (hud) hud.textContent = `⏱️ ${this.timeLeft}с | 🐟 ${this.score}`;
      this.spawnTarget();
      if (this.timeLeft <= 0) this.finish();
    }, 850);
    this.spawnTarget();
  },

  spawnTarget() {
    const field = document.getElementById('mg-field');
    if (!field) return;
    const isBoot = Math.random() < 0.25;
    const btn = document.createElement('div');
    btn.textContent = isBoot ? '🥾' : '🐟';
    btn.style.cssText = `position:absolute;font-size:32px;cursor:pointer;left:${10 + Math.random() * 78}%;top:${10 + Math.random() * 75}%;`;
    btn.onclick = () => {
      if (isBoot) {
        this.score = Math.max(0, this.score - 2);
        MyCat.Audio.tone(140, 'sawtooth', 0.15, 0.08);
      } else {
        this.score += 3;
        MyCat.Audio.tone(880, 'sine', 0.09, 0.08);
      }
      btn.remove();
      const hud = document.getElementById('mg-hud');
      if (hud) hud.textContent = `⏱️ ${this.timeLeft}с | 🐟 ${this.score}`;
    };
    field.appendChild(btn);
    setTimeout(() => btn.remove(), 1100);
  },

  finish() {
    clearInterval(this.timer);
    const reward = this.score * 2;
    MyCat.State.data.coins += reward;
    MyCat.State.data.happy += 12;
    MyCat.State.addXp(25);
    MyCat.State.clampNeeds();
    MyCat.Audio.levelUp();
    this.close();
    MyCat.UI.toast(`🎉 Награда за рыбалку: +${reward} 🪙!`);
  },

  close() {
    clearInterval(this.timer);
    document.getElementById('modal').classList.add('hidden');
  }
};
