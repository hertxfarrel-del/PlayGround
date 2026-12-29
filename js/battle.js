import * as D from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const KIND_LABEL = {
  attack: 'Strike', stun: 'Control', drain: 'Drain', debuff: 'Weaken', wild: 'Chaos',
  shield: 'Guard', heal: 'Restore', buff: 'Empower', haste: 'Haste', sanctuary: 'Sanctuary',
};
const TYPE_CLASS = {
  shield: 'util', heal: 'util', buff: 'util', haste: 'util', sanctuary: 'util',
  stun: 'heavy', drain: 'heavy', debuff: 'heavy', wild: 'heavy',
};

export class Battle {
  constructor(game, setup) {
    this.game = game;
    this.state = game.state;
    this.playerEl = setup.playerEl;
    this.enemyEl = setup.enemyEl;
    this.mode = setup.mode;
    this.rarity = setup.rarity || null;
    this.rival = setup.rival || null;
    this.difficulty = this.rival?.difficulty ? D.RIVAL_DIFFICULTY[this.rival.difficulty] : null;
    this.mods = this.difficulty || { hp: 1, atk: 1, telegraph: 1, gap: 1, smart: 0 };
    this.enemyName = setup.enemyName;
    this.scale = setup.scale;
    this.adv = D.advantageBetween(this.playerEl, this.enemyEl);
    this.enemyAdv = D.advantageBetween(this.enemyEl, this.playerEl);
    this.abilities = D.SCHOOLS[this.playerEl.school].abilities;
    this.enemyAbilities = D.SCHOOLS[this.enemyEl.school].abilities;
    this.over = false;
    this.win = false;
    this.log = [];
    this.abilityEls = [];
    this.startedAt = performance.now();
    this.dmgDealt = 0;
    this.dmgTaken = 0;
  }

  start() {
    const pHp = Math.round(this.playerEl.hp + 36);
    const eHp = Math.round((this.enemyEl.hp + 36) * this.scale * (this.mode === 'arena' ? 1.04 : 1) * this.mods.hp);
    this.player = {
      hp: pHp, maxHp: pHp, shield: 0, atk: this.playerEl.power,
      cds: [0, 0, 0], buff: 0, buffT: 0, hasteT: 0, stunT: 0, weakenT: 0,
    };
    this.enemy = {
      hp: eHp, maxHp: eHp, shield: 0, atk: this.enemyEl.power * this.scale * this.mods.atk,
      cds: [0, 0, 0], buff: 0, buffT: 0, hasteT: 0, stunT: 0, weakenT: 0,
      next: 1.55 * this.mods.gap, telegraph: null,
    };

    this.game.world.startBattle(this.playerEl, this.enemyEl, { arena: this.mode === 'arena' });
    this.game.document.body.classList.add('in-battle');
    this.game.el.battleHud.classList.remove('hidden');
    this.game.el.tele.classList.add('hidden');
    this.game.el.combatLog.innerHTML = '';
    this.buildUI();
    this.game.audio.battleStart(this.mode === 'arena');

    if (this.mode === 'arena') {
      const tier = this.difficulty ? ` · ${this.difficulty.label} rival` : '';
      this.addLog(`Ranked duel: ${this.enemyName} (${this.rival.rating}${tier}) steps into the arena.`);
    } else {
      this.addLog(`${this.rarity.label} ${this.enemyEl.name} emerges from the Wild Rift.`);
    }
    this.updateHud();
  }

  buildUI() {
    const g = this.game.el;
    const setOrb = (node, el) => {
      node.style.setProperty('--c1', el.color);
      node.style.setProperty('--c2', el.color2);
      node.textContent = el.glyph;
    };
    setOrb(g.fcPlayerOrb, this.playerEl);
    setOrb(g.fcEnemyOrb, this.enemyEl);

    g.fcPlayerName.textContent = 'You';
    g.fcPlayerEl.textContent = this.playerEl.name;
    g.fcEnemyName.textContent = this.enemyName;
    g.fcEnemyEl.textContent = this.enemyEl.name;

    if (this.adv > 1) {
      g.fcPlayerAdv.textContent = 'ADVANTAGE ×1.25';
      g.fcPlayerAdv.classList.remove('hidden', 'bad');
      g.fcEnemyAdv.classList.add('hidden');
    } else if (this.adv < 1) {
      g.fcPlayerAdv.textContent = 'WEAKNESS ×0.85';
      g.fcPlayerAdv.classList.remove('hidden');
      g.fcPlayerAdv.classList.add('bad');
      g.fcEnemyAdv.textContent = 'ADVANTAGE ×1.25';
      g.fcEnemyAdv.classList.remove('hidden');
      g.fcEnemyAdv.classList.add('bad');
    } else {
      g.fcPlayerAdv.classList.add('hidden');
      g.fcEnemyAdv.classList.add('hidden');
    }

    if (this.mode === 'arena') {
      g.battleModeLabel.textContent = 'PUBLIC ARENA';
      g.battleSubLabel.textContent = `Ranked duel · ${this.enemyName} · ${this.rival.rating} rating${this.difficulty ? ` · ${this.difficulty.label}` : ''}`;
      g.fcVsTag.textContent = 'RANKED';
    } else {
      g.battleModeLabel.textContent = 'WILD RIFT';
      g.battleSubLabel.textContent = `${this.rarity.label} foe · ${this.enemyEl.name} essence`;
      g.fcVsTag.textContent = 'WILD';
    }

    g.abilityBar.innerHTML = this.abilities.map((ab, i) => `
      <button class="ability-btn ${TYPE_CLASS[ab.kind] || ''}" data-action="cast" data-index="${i}">
        <span class="ab-top"><span class="ab-name">${esc(ab.name)}</span><span class="ab-key">${i + 1}</span></span>
        <span class="ab-desc">${esc(D.abilitySummary(this.playerEl, ab))}</span>
        <span class="ab-type">${KIND_LABEL[ab.kind] || 'Strike'}</span>
        <span class="cd-mask"></span><span class="cd-num"></span>
      </button>`).join('');
    this.abilityEls = Array.from(g.abilityBar.querySelectorAll('.ability-btn'));

    g.fcPlayerHp.style.width = '100%';
    g.fcEnemyHp.style.width = '100%';
  }

  update(dt) {
    if (!this.player) return;
    if (this.over) {
      this.updateHud();
      return;
    }

    const p = this.player;
    const tick = p.hasteT > 0 ? 1.9 : 1;
    p.cds = p.cds.map(c => Math.max(0, c - dt * tick));
    p.buffT = Math.max(0, p.buffT - dt);
    p.hasteT = Math.max(0, p.hasteT - dt);
    p.weakenT = Math.max(0, p.weakenT - dt);
    p.stunT = Math.max(0, p.stunT - dt);

    const e = this.enemy;
    e.buffT = Math.max(0, e.buffT - dt);
    e.hasteT = Math.max(0, e.hasteT - dt);
    e.weakenT = Math.max(0, e.weakenT - dt);

    if (e.stunT > 0) {
      e.stunT = Math.max(0, e.stunT - dt);
      if (e.telegraph) this.cancelTelegraph();
    } else if (e.telegraph) {
      e.telegraph.t -= dt;
      if (e.telegraph.t <= 0) this.enemyCast();
    } else {
      e.next -= dt;
      if (e.next <= 0) this.beginTelegraph();
    }

    this.updateHud();
  }

  updateHud() {
    if (!this.player) return;
    const g = this.game.el;
    const p = this.player, e = this.enemy;

    const pPct = clamp(p.hp / p.maxHp, 0, 1) * 100;
    const ePct = clamp(e.hp / e.maxHp, 0, 1) * 100;
    g.fcPlayerHp.style.width = pPct + '%';
    g.fcEnemyHp.style.width = ePct + '%';
    g.fcPlayerHp.classList.toggle('low', pPct < 30);
    g.fcEnemyHp.classList.toggle('low', ePct < 30);
    g.fcPlayerHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    g.fcEnemyHpText.textContent = `${Math.ceil(e.hp)} / ${e.maxHp}`;

    g.fcPlayerShield.style.width = (p.shield > 0 ? clamp(p.shield / p.maxHp, 0, 1) * 100 : 0) + '%';
    g.fcEnemyShield.style.width = (e.shield > 0 ? clamp(e.shield / e.maxHp, 0, 1) * 100 : 0) + '%';
    g.fcPlayerShieldText.textContent = p.shield > 0 ? `${Math.round(p.shield)} shield` : '';
    g.fcEnemyShieldText.textContent = e.shield > 0 ? `${Math.round(e.shield)} shield` : '';
    g.fcPlayerShieldText.classList.toggle('hidden', p.shield <= 0);
    g.fcEnemyShieldText.classList.toggle('hidden', e.shield <= 0);

    let pStatus = this.playerEl.name;
    if (p.stunT > 0) pStatus += ' · STUNNED';
    else if (p.buffT > 0) pStatus += ' · EMPOWERED';
    else if (p.weakenT > 0) pStatus += ' · WEAKENED';
    g.fcPlayerEl.textContent = pStatus;

    let eStatus = this.enemyEl.name;
    if (e.stunT > 0) eStatus += ' · STUNNED';
    else if (e.buffT > 0) eStatus += ' · EMPOWERED';
    else if (e.weakenT > 0) eStatus += ' · WEAKENED';
    g.fcEnemyEl.textContent = eStatus;

    this.abilityEls.forEach((btn, i) => {
      const cd = p.cds[i] || 0;
      const mask = btn.querySelector('.cd-mask');
      const num = btn.querySelector('.cd-num');
      let cooling = cd > 0.05;
      let label = cooling ? cd.toFixed(1) : '';
      if (this.over) { cooling = true; label = '—'; }
      else if (p.stunT > 0) { cooling = true; label = 'STUN'; }
      btn.classList.toggle('cooling', cooling);
      const ab = this.abilities[i];
      const ratio = this.over ? 1 : (p.stunT > 0 ? 1 : clamp(cd / Math.max(0.01, ab.cd), 0, 1));
      if (mask) mask.style.height = (ratio * 100) + '%';
      if (num) num.textContent = label;
    });

    const showTele = !!e.telegraph && !this.over;
    g.tele.classList.toggle('hidden', !showTele);
    if (showTele) {
      const ab = e.telegraph.ability;
      g.teleText.textContent = `${this.enemyName} channels ${ab.name}`;
      const pct = clamp(1 - e.telegraph.t / e.telegraph.total, 0, 1) * 100;
      g.teleRing.style.setProperty('--tp', pct + '%');
    }
  }

  cast(index) {
    if (this.over || !this.player) return;
    if (this.player.stunT > 0) {
      this.game.toast('You are stunned!', 'bad');
      return;
    }
    const ab = this.abilities[index];
    if (!ab) return;
    if ((this.player.cds[index] || 0) > 0.001) return;
    this.player.cds[index] = ab.cd;
    this.game.audio.cast(ab.kind);
    this.addLog(`You cast ${ab.name}.`, 'good');
    this.game.world.playCast('player', ab, () => this.applyAbility('player', ab));
  }

  beginTelegraph() {
    const ability = this.chooseEnemyAbility();
    const tele = 0.95 * this.mods.telegraph;
    this.enemy.telegraph = { ability, t: tele, total: tele };
    this.enemy.next = rand(2.1, 2.9) * this.mods.gap;
    this.game.world.playTelegraph('enemy');
    this.game.audio.telegraph();
    this.addLog(`${this.enemyName} begins casting ${ability.name}.`, 'bad');
  }

  cancelTelegraph() {
    if (this.enemy.telegraph) {
      this.enemy.telegraph = null;
      this.game.world.clearTelegraph('enemy');
      this.game.el.tele.classList.add('hidden');
    }
  }

  enemyCast() {
    if (!this.enemy.telegraph || this.over) return;
    const ab = this.enemy.telegraph.ability;
    this.enemy.telegraph = null;
    this.game.world.clearTelegraph('enemy');
    this.game.el.tele.classList.add('hidden');
    this.game.audio.cast(ab.kind);
    this.game.world.playCast('enemy', ab, () => this.applyAbility('enemy', ab));
  }

  chooseEnemyAbility() {
    const list = this.enemyAbilities;
    const smart = this.mods.smart || 0;
    const healIdx = list.findIndex(a => ['heal', 'shield', 'sanctuary', 'drain'].includes(a.kind));
    const healAt = 0.45 + smart * 0.12;
    if (this.enemy.hp < this.enemy.maxHp * healAt && healIdx >= 0 && Math.random() < 0.6 + smart * 0.5) return list[healIdx];
    const r = Math.random();
    const firstCut = 0.48 - smart * 0.22;
    const secondCut = 0.82 - smart * 0.12;
    if (r < firstCut) return list[0];
    if (r < secondCut) return list[1] || list[0];
    return list[2] || list[0];
  }

  applyAbility(side, ab) {
    if (this.over) return;
    const isPlayer = side === 'player';
    const actor = isPlayer ? this.player : this.enemy;
    const target = isPlayer ? this.enemy : this.player;
    const targetSide = isPlayer ? 'enemy' : 'player';
    const adv = isPlayer ? this.adv : this.enemyAdv;

    switch (ab.kind) {
      case 'attack':
      case 'stun':
      case 'drain':
      case 'debuff':
      case 'wild': {
        const mult = ab.kind === 'wild' ? rand(0.7, 1.5) : ab.mult;
        const res = this.dealDamage(side, actor.atk * mult * adv);
        if (this.over) return;
        if (ab.kind === 'stun') {
          target.stunT = Math.max(target.stunT, ab.value);
          if (isPlayer) this.cancelTelegraph();
          this.spawnText(targetSide, 'STUNNED', 'status', -28);
          this.addLog(isPlayer ? `${this.enemyName} is stunned for ${ab.value}s.` : `You are stunned for ${ab.value}s.`, isPlayer ? 'good' : 'bad');
        } else if (ab.kind === 'drain' && res) {
          this.healActor(side, res.dealt * ab.value);
        } else if (ab.kind === 'debuff') {
          target.weakenT = ab.dur;
          this.spawnText(targetSide, 'WEAKENED', 'status', -28);
          this.addLog(`${isPlayer ? this.enemyName + "'s attacks falter" : 'Your attacks falter'}.`, '');
        }
        break;
      }
      case 'shield':
        this.addShield(side, actor.maxHp * ab.value);
        break;
      case 'heal':
        this.healActor(side, actor.maxHp * ab.value);
        break;
      case 'sanctuary':
        this.healActor(side, actor.maxHp * ab.value);
        this.addShield(side, actor.maxHp * ab.value);
        break;
      case 'haste':
        this.addShield(side, actor.maxHp * ab.value);
        actor.hasteT = ab.dur;
        this.spawnText(side, 'HASTE', 'shield', -28);
        break;
      case 'buff':
        actor.buff = ab.value;
        actor.buffT = ab.dur;
        this.spawnText(side, 'EMPOWERED', 'status', -28);
        this.addLog(`${isPlayer ? 'You are' : this.enemyName + ' is'} empowered for ${ab.dur}s.`, isPlayer ? 'good' : 'bad');
        break;
    }
    this.updateHud();
  }

  addShield(side, amount) {
    const actor = side === 'player' ? this.player : this.enemy;
    const gain = Math.round(amount);
    actor.shield = Math.min(actor.maxHp * 0.9, actor.shield + gain);
    this.game.world.playHit(side, gain, 'shield');
    this.spawnText(side, `+${gain} SHIELD`, 'shield');
    this.addLog(`${side === 'player' ? 'You gain' : this.enemyName + ' gains'} ${gain} shield.`, side === 'player' ? 'good' : 'bad');
  }

  healActor(side, amount) {
    const actor = side === 'player' ? this.player : this.enemy;
    const before = actor.hp;
    actor.hp = Math.min(actor.maxHp, actor.hp + amount);
    const healed = Math.round(actor.hp - before);
    if (healed <= 0) return;
    this.game.world.playHit(side, healed, 'heal');
    this.spawnText(side, `+${healed}`, 'heal');
    this.game.audio.heal();
    this.addLog(`${side === 'player' ? 'You restore' : this.enemyName + ' restores'} ${healed} health.`, side === 'player' ? 'good' : 'bad');
  }

  dealDamage(side, raw) {
    const isPlayer = side === 'player';
    const actor = isPlayer ? this.player : this.enemy;
    const target = isPlayer ? this.enemy : this.player;
    const targetSide = isPlayer ? 'enemy' : 'player';

    let dmg = raw * (1 + (actor.buffT > 0 ? actor.buff : 0)) * (actor.weakenT > 0 ? 0.72 : 1) * rand(0.92, 1.08);
    const crit = Math.random() < 0.1;
    if (crit) dmg *= 1.5;
    dmg = Math.max(1, Math.round(dmg));

    let absorbed = 0;
    if (target.shield > 0) {
      absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
    }
    const through = dmg - absorbed;
    target.hp = Math.max(0, target.hp - through);
    if (isPlayer) this.dmgDealt += dmg;
    else this.dmgTaken += dmg;

    this.game.world.playHit(targetSide, dmg, 'hit');
    this.game.audio.hit(crit);
    this.spawnText(targetSide, `${through > 0 ? through : 0}`, crit ? 'crit' : (isPlayer ? '' : 'enemy-hit'));
    if (absorbed > 0) this.spawnText(targetSide, `-${absorbed} shield`, 'shield', -30);

    const who = isPlayer ? `You strike ${this.enemyName}` : `${this.enemyName} hits you`;
    this.addLog(`${who} for ${dmg}${crit ? ' (CRIT!)' : ''}${absorbed ? ` · ${absorbed} shielded` : ''}.`, isPlayer ? 'good' : 'bad');

    this.updateHud();
    if (target.hp <= 0) this.end(isPlayer, {});
    return { dealt: dmg, absorbed, crit };
  }

  addLog(text, cls = '') {
    this.log.push({ text, cls });
    if (this.log.length > 5) this.log.shift();
    this.game.el.combatLog.innerHTML = this.log
      .map(l => `<div class="cl-line ${l.cls}">${esc(l.text)}</div>`)
      .join('');
  }

  spawnText(side, text, cls = '', offset = 0) {
    const pos = this.game.world.fighterScreen(side);
    if (!pos || pos.behind) return;
    const el = document.createElement('span');
    el.className = 'dmg ' + cls;
    el.textContent = text;
    el.style.left = (pos.x + rand(-24, 24)) + 'px';
    el.style.top = (pos.y + offset + rand(-8, 8)) + 'px';
    this.game.el.damageLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  flee() {
    if (this.over) return;
    this.end(false, { fled: true });
  }

  end(win, opts = {}) {
    if (this.over) return;
    this.over = true;
    this.win = !!win;
    this.fled = !!opts.fled;
    this.endedAt = performance.now();

    this.cancelTelegraph();
    this.game.world.clearTelegraph('player');
    this.game.el.tele.classList.add('hidden');
    this.updateHud();

    if (!this.fled) {
      this.game.world.finishBattle(this.win, this.win ? 'player' : 'enemy');
    } else {
      this.game.world.burst(this.game.world.battleScene, this.game.world.fighterPos('player'), '#a98bff', 20, 2.5, 0.1);
    }

    if (this.win && !this.fled) this.game.audio.win();
    else this.game.audio.lose();

    const result = this.computeRewards();
    this.game.onBattleResult(result);
  }

  computeRewards() {
    const state = this.state;
    const oldRank = state.rank;
    const duration = Math.max(1, Math.round((performance.now() - this.startedAt) / 1000));
    const r = {
      mode: this.mode,
      win: this.win,
      fled: this.fled,
      essence: 0,
      gems: 0,
      rankDelta: 0,
      oldRank,
      newRank: oldRank,
      duration,
      dmgDealt: Math.round(this.dmgDealt),
      dmgTaken: Math.round(this.dmgTaken),
      enemyName: this.enemyName,
      playerEl: this.playerEl,
      enemyEl: this.enemyEl,
      rarity: this.rarity,
      rival: this.rival,
      note: '',
      streak: state.streak,
    };

    if (this.fled) {
      if (this.mode === 'arena') {
        state.losses++;
        state.streak = 0;
        state.battles++;
        r.rankDelta = -10;
        r.note = 'You forfeited the ranked duel (−10 rating).';
      } else {
        r.note = 'You retreated safely. No rewards were claimed.';
      }
    } else if (this.win) {
      state.wins++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
      state.battles++;

      if (this.mode === 'wild') {
        state.foeWins++;
        const base = 40 + this.playerEl.power * 5.5 + state.owned.length * 1.5 + state.rank / 50;
        r.essence = Math.round(base * this.rarity.essenceMult + Math.min(30, state.streak * 4));
        r.gems = this.rarity.gems;
        r.note = this.rarity.gems
          ? `${this.rarity.label} foe subdued — Gems claimed!`
          : 'Essency harvested from the Wild Rift.';
      } else {
        state.arenaWins++;
        r.essence = Math.round(110 + this.playerEl.power * 4 + Math.max(0, this.rival.rating - state.rank) / 5 + Math.min(40, state.streak * 5));
        r.gems = 1 + (this.rival.rating >= state.rank + 100 ? 1 : 0) + (this.rival.rating >= state.rank + 250 ? 1 : 0);
        r.rankDelta = Math.round(clamp(14 + (this.rival.rating - state.rank) / 60 + Math.min(8, state.streak * 2), 8, 34));
        r.note = `Ranked victory over ${this.rival.name}.`;
      }
    } else {
      state.losses++;
      state.streak = 0;
      state.battles++;
      if (this.mode === 'wild') {
        r.essence = 12;
        r.note = 'Consolation Essency gathered from the rift.';
      } else {
        r.essence = 25;
        r.rankDelta = -Math.round(clamp(12 - (this.rival.rating - state.rank) / 80, 6, 26));
        r.note = `Defeated by ${this.rival.name}.`;
      }
    }

    state.essence += r.essence;
    state.gems += r.gems;
    state.rank = Math.round(clamp(state.rank + r.rankDelta, 400, 3000));
    r.rankDelta = state.rank - oldRank;
    r.newRank = state.rank;
    r.streak = state.streak;

    this.game.save();
    this.game.refreshHud();
    this.game.lastResult = r;
    return r;
  }
}
