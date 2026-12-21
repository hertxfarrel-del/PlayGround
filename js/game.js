import * as D from './data.js';
import { Battle } from './battle.js';
import * as UI from './ui.js';
import { AudioEngine } from './audio.js';

const SAVE_KEY = 'elemental-realm-holder-v2';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const defaultState = () => ({
  v: 2,
  name: 'Holder',
  essence: 150,
  gems: 0,
  owned: [],
  active: null,
  starter: false,
  rank: 1000,
  wins: 0,
  losses: 0,
  streak: 0,
  bestStreak: 0,
  foeWins: 0,
  arenaWins: 0,
  battles: 0,
  sound: true,
  totalEssence: 0,
  totalGems: 0,
  created: Date.now(),
});

function hexToRgba(hex, alpha) {
  try {
    const n = parseInt(hex.replace('#', ''), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  } catch { return `rgba(111,242,228,${alpha})`; }
}

export class Game {
  constructor(world) {
    this.world = world;
    this.state = this.loadState();
    this.audio = new AudioEngine(this.state.sound);
    this.document = document;

    const $ = id => document.getElementById(id);
    this.el = {
      essVal: $('ess-val'), gemVal: $('gem-val'), elemVal: $('elem-val'), rankVal: $('rank-val'),
      activeCard: $('active-card'), ownedStrip: $('owned-strip'), hubTip: $('hub-tip'), hubTipText: $('hub-tip-text'),
      battleHud: $('battle-hud'), battleModeLabel: $('battle-mode-label'), battleSubLabel: $('battle-sub-label'),
      fcPlayerOrb: $('fc-player-orb'), fcPlayerName: $('fc-player-name'), fcPlayerEl: $('fc-player-el'),
      fcPlayerHp: $('fc-player-hp'), fcPlayerShield: $('fc-player-shield'),
      fcPlayerHpText: $('fc-player-hp-text'), fcPlayerShieldText: $('fc-player-shield-text'), fcPlayerAdv: $('fc-player-adv'),
      fcEnemyOrb: $('fc-enemy-orb'), fcEnemyName: $('fc-enemy-name'), fcEnemyEl: $('fc-enemy-el'),
      fcEnemyHp: $('fc-enemy-hp'), fcEnemyShield: $('fc-enemy-shield'),
      fcEnemyHpText: $('fc-enemy-hp-text'), fcEnemyShieldText: $('fc-enemy-shield-text'), fcEnemyAdv: $('fc-enemy-adv'),
      fcVsTag: $('fc-vs-tag'),
      tele: $('telegraph'), teleText: $('tele-text'), teleRing: $('tele-ring'),
      abilityBar: $('ability-bar'), combatLog: $('combat-log'),
      overlay: $('overlay-root'), toasts: $('toasts'), damageLayer: $('damage-layer'),
      fade: $('fade'), loading: $('loading'), btnSound: $('btn-sound'), btnHelp: $('btn-help'),
    };

    this.battle = null;
    this.lastResult = null;
    this.lastSetup = null;
    this.panelKind = null;
    this.detailId = null;
    this.transitioning = false;
    this.resetArmed = false;
    this.fusionSel = { a: null, b: null };
    this.codexFilter = 'all';
    this.codexSearch = '';
    this.arenaRivals = null;

    this.world.onHotspot = id => this.onHotspot(id);
    this.bindEvents();
    this.refreshAll();

    setTimeout(() => {
      if (!this.state.active) this.openStarter();
    }, 650);
  }

  /* ---------------------------------------------------------------- */
  /*  SAVE                                                             */
  /* ---------------------------------------------------------------- */
  loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      const st = { ...defaultState(), ...s };
      st.owned = [...new Set((Array.isArray(st.owned) ? st.owned : []).filter(id => D.getElement(id)))];
      if (!st.owned.includes(st.active)) st.active = st.owned[0] || null;
      st.essence = Math.max(0, Math.round(Number(st.essence) || 0));
      st.gems = Math.max(0, Math.round(Number(st.gems) || 0));
      st.rank = clamp(Math.round(Number(st.rank) || 1000), 400, 3000);
      st.wins = Math.max(0, Math.round(Number(st.wins) || 0));
      st.losses = Math.max(0, Math.round(Number(st.losses) || 0));
      st.streak = Math.max(0, Math.round(Number(st.streak) || 0));
      st.bestStreak = Math.max(st.streak, Math.round(Number(st.bestStreak) || 0));
      st.foeWins = Math.max(0, Math.round(Number(st.foeWins) || 0));
      st.arenaWins = Math.max(0, Math.round(Number(st.arenaWins) || 0));
      st.battles = Math.max(0, Math.round(Number(st.battles) || 0));
      st.sound = s.sound !== false;
      if (st.owned.length && !st.starter) st.starter = true;
      if (!st.owned.length) {
        st.active = null;
        if (st.essence < 150) st.essence = 150;
      }
      return st;
    } catch {
      return defaultState();
    }
  }

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch { /* storage blocked */ }
  }

  /* ---------------------------------------------------------------- */
  /*  EVENTS                                                           */
  /* ---------------------------------------------------------------- */
  bindEvents() {
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-action]');
      if (!t || t.disabled) return;
      this.handleAction(t.dataset.action, t, e);
    });

    document.addEventListener('change', e => {
      const id = e.target?.id;
      if (id === 'fuse-a') { this.fusionSel.a = e.target.value; this.refreshPanel(); }
      else if (id === 'fuse-b') { this.fusionSel.b = e.target.value; this.refreshPanel(); }
    });

    window.addEventListener('keydown', e => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (['1', '2', '3'].includes(e.key) && this.battle && !this.battle.over) {
        e.preventDefault();
        this.battle.cast(Number(e.key) - 1);
        return;
      }
      if (e.key === 'Escape') {
        if (this.el.overlay.classList.contains('open')) this.closePanel();
        return;
      }
      if ((e.key === 'h' || e.key === 'H') && !this.battle) this.openHelp();
    });

    window.addEventListener('pointerdown', () => this.audio.unlock(), { capture: true });
    window.addEventListener('keydown', () => this.audio.unlock(), { capture: true });
  }

  handleAction(action, target) {
    switch (action) {
      case 'close': this.closePanel(); break;
      case 'open-shop': this.openShop(); break;
      case 'open-fusion': this.openFusion(); break;
      case 'open-codex': this.openCodex(); break;
      case 'open-arena': this.openArena(); break;
      case 'open-wild':
      case 'start-wild': this.openWild(); break;
      case 'open-help': this.openHelp(); break;
      case 'toggle-sound': this.toggleSound(); break;
      case 'buy': this.buy(target.dataset.id); break;
      case 'equip': this.equip(target.dataset.id); break;
      case 'fuse': this.fuse(target.dataset.id); break;
      case 'detail': this.openDetail(target.dataset.id); break;
      case 'codex-filter': this.openCodex(target.dataset.filter); break;
      case 'challenge': this.challengeRival(target.dataset.id); break;
      case 'quick-match': this.quickMatch(); break;
      case 'start-wild-now': this.startWildBattle(); break;
      case 'cast': if (this.battle) this.battle.cast(Number(target.dataset.index)); break;
      case 'flee': if (this.battle) this.battle.flee(); break;
      case 'result-again': this.resultAgain(); break;
      case 'result-hub': this.resultHub(); break;
      case 'reset-save': this.resetSave(); break;
      default: break;
    }
  }

  onHotspot(id) {
    if (this.transitioning || this.world.mode !== 'hub') return;
    if (id === 'shop') this.openShop();
    else if (id === 'fusion') this.openFusion();
    else if (id === 'rift') this.openWild();
    else if (id === 'arena') this.openArena();
  }

  /* ---------------------------------------------------------------- */
  /*  HUD / HUB                                                        */
  /* ---------------------------------------------------------------- */
  refreshAll() {
    this.refreshHud();
    const active = this.state.active ? D.getElement(this.state.active) : null;
    this.world.setActiveElement(active);
    this.world.setOwned(this.state.owned.map(id => D.getElement(id)).filter(Boolean));
    this.updateHubTip();
    this.updateSoundButton();
  }

  refreshHud() {
    const st = this.state;
    const set = (el, text) => {
      if (!el) return;
      const changed = el.dataset.prev !== undefined && el.dataset.prev !== String(text);
      el.textContent = text;
      el.dataset.prev = String(text);
      if (changed) {
        const chip = el.closest('.chip');
        if (chip) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
      }
    };
    set(this.el.essVal, UI.fmt(st.essence));
    set(this.el.gemVal, UI.fmt(st.gems));
    set(this.el.rankVal, UI.fmt(st.rank));
    if (this.el.elemVal) this.el.elemVal.textContent = `${st.owned.length} / ${D.CAPACITY}`;
    this.renderActiveCard();
    this.renderOwnedStrip();
    this.updateSoundButton();
  }

  renderActiveCard() {
    const card = this.el.activeCard;
    if (!card) return;
    const el = this.state.active ? D.getElement(this.state.active) : null;
    if (!el) {
      card.innerHTML = `<div class="empty-state"><div class="orb placeholder"><span>?</span></div><div><strong>Unbound</strong><small>Choose a starter element</small></div></div>`;
      card.style.removeProperty('--glow');
      return;
    }
    const s = D.SCHOOLS[el.school];
    card.innerHTML = `${UI.orb(el)}
      <div class="ac-info">
        <strong>${UI.esc(el.name)}</strong>
        <small>${s.name} school · ${D.affinityLabel(el)} affinity</small>
        <div class="stat-row"><span>HP <b>${el.hp + 36}</b></span><span>PWR <b>${el.power}</b></span><span>${UI.TIER_LABEL[el.tier]}</span></div>
      </div>`;
    card.style.setProperty('--glow', hexToRgba(el.color, 0.22));
  }

  renderOwnedStrip() {
    const strip = this.el.ownedStrip;
    if (!strip) return;
    const st = this.state;
    if (!st.owned.length) { strip.innerHTML = ''; return; }
    const list = st.owned.slice(-13).map(id => D.getElement(id)).filter(Boolean);
    const more = st.owned.length - list.length;
    strip.innerHTML = list.map(el =>
      `<button class="mini ${el.id === st.active ? 'active' : ''}" style="--c1:${el.color};--c2:${el.color2}" data-action="equip" data-id="${el.id}" title="${UI.esc(el.name)} — click to equip"></button>`
    ).join('') + (more > 0 ? `<span class="more">+${more}</span>` : '');
  }

  updateHubTip() {
    const st = this.state;
    let text;
    if (!st.active) text = 'Choose your first element to begin your odyssey.';
    else if (st.owned.length <= 1) text = 'Wild Rift is open — defeat an elemental foe to earn Essency.';
    else if (st.gems === 0) text = 'Rare foes and Public Arena duels drop Gems — fuse new elements in the Forge.';
    else if (st.owned.some(id => {
      const el = D.getElement(id);
      return el?.recipe && !st.owned.includes(el.recipe[0]) && false;
    })) text = '';
    else {
      const forgeable = D.FUSION_ELEMENTS.some(el => !st.owned.includes(el.id) && el.recipe.every(id => st.owned.includes(id)));
      text = forgeable
        ? 'A new fusion is ready in the Fusion Forge.'
        : 'Challenge rival holders in the Public Arena, or hunt rare foes in the Wild Rift.';
    }
    if (this.el.hubTipText) this.el.hubTipText.textContent = text;
  }

  updateSoundButton() {
    const btn = this.el.btnSound;
    if (!btn) return;
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', this.state.sound ? '#i-sound' : '#i-mute');
    btn.classList.toggle('off', !this.state.sound);
    btn.title = this.state.sound ? 'Mute sound' : 'Enable sound';
  }

  toggleSound() {
    this.state.sound = !this.state.sound;
    this.audio.setEnabled(this.state.sound);
    this.updateSoundButton();
    this.save();
    this.toast(this.state.sound ? 'Sound on' : 'Sound muted');
  }

  toast(text, type = '', ms = 2600) {
    if (!this.el.toasts) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = text;
    this.el.toasts.appendChild(el);
    while (this.el.toasts.children.length > 3) this.el.toasts.firstChild.remove();
    setTimeout(() => el.classList.add('fade'), Math.max(0, ms - 300));
    setTimeout(() => el.remove(), ms);
  }

  /* ---------------------------------------------------------------- */
  /*  PANELS                                                           */
  /* ---------------------------------------------------------------- */
  openPanel({ kind, kicker = '', title = '', subtitle = '', body = '', wide = false, narrow = false, footer = '', onMount = null }) {
    this.panelKind = kind;
    const overlay = this.el.overlay;
    overlay.innerHTML = `<div class="modal-backdrop" data-action="close"></div>
      <section class="panel ${wide ? 'wide' : ''} ${narrow ? 'narrow' : ''}" role="dialog" aria-modal="true" aria-label="${UI.esc(title)}">
        <header class="panel-header">
          <div class="panel-title">
            <span class="panel-kicker">${kicker}</span>
            <h2>${title}</h2>
            ${subtitle ? `<p>${subtitle}</p>` : ''}
          </div>
          <button class="panel-close" data-action="close" aria-label="Close">${UI.icon('i-close')}</button>
        </header>
        <div class="panel-body">${body}</div>
        ${footer ? `<footer class="panel-footer">${footer}</footer>` : ''}
      </section>`;
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    this.world.setLabelsVisible(false);
    this.audio.ui();
    if (onMount) onMount(overlay);
  }

  dismissPanel() {
    this.el.overlay.classList.remove('open');
    this.el.overlay.innerHTML = '';
    document.body.classList.remove('modal-open');
    this.panelKind = null;
    this.resetArmed = false;
  }

  closePanel(silent = false) {
    if (this.panelKind === 'result') { this.resultHub(); return; }
    const wasOpen = this.el.overlay.classList.contains('open');
    const keepDetail = false;
    this.dismissPanel();
    if (wasOpen && !silent) this.audio.close();
    if (this.world.mode === 'hub') this.world.setLabelsVisible(true);
    if (!silent) this.arenaRivals = null;
    return keepDetail;
  }

  refreshPanel() {
    const body = this.el.overlay.querySelector('.panel-body');
    const sc = body ? body.scrollTop : 0;
    const kind = this.panelKind;
    if (kind === 'shop') this.openShop();
    else if (kind === 'codex') this.openCodex(this.codexFilter);
    else if (kind === 'fusion') this.openFusion(this.fusionSel);
    else if (kind === 'detail' && this.detailId) this.openDetail(this.detailId);
    const nb = this.el.overlay.querySelector('.panel-body');
    if (nb) nb.scrollTop = sc;
  }

  openStarter() {
    this.openPanel({
      kind: 'starter',
      kicker: 'THE FIRST BOND',
      title: 'Choose your starter element',
      subtitle: 'Every holder begins with one bond. A starter costs 150 Essency — binding one spends your whole balance, so you begin your journey with 0 Essency.',
      body: UI.starterBody(this.state),
      footer: '<span>Fire beats Plant · Plant beats Water · Water beats Fire</span><span>Earn Essency by defeating elemental foes</span>',
    });
  }

  openShop() {
    this.detailId = null;
    this.openPanel({
      kind: 'shop',
      kicker: 'ESSENCE SHOP',
      title: 'Bind new elements',
      subtitle: 'Spend Essency on element bonds and Gems on Unique and Magical elements. Elements are permanent — once bound, they are never lost.',
      body: UI.shopBody(this.state),
      wide: true,
      footer: `<span>Essency: ${UI.fmt(this.state.essence)} · Gems: ${UI.fmt(this.state.gems)}</span><span>Lesser 300 · Greater 500 · Prime 700 · Unique 500 + Gems · Magical 100 Gems · Legendary 800 · Transcendental 1,500</span>`,
    });
  }

  openFusion(sel = null) {
    this.detailId = null;
    const owned = this.state.owned;
    const ownedEls = owned.map(id => D.getElement(id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
    const prev = sel || this.fusionSel;
    let a = prev?.a && owned.includes(prev.a) ? prev.a : (this.fusionSel.a && owned.includes(this.fusionSel.a) ? this.fusionSel.a : null);
    let b = prev?.b && owned.includes(prev.b) ? prev.b : (this.fusionSel.b && owned.includes(this.fusionSel.b) ? this.fusionSel.b : null);
    if (!a) a = ownedEls[0]?.id || null;
    if (!b) b = ownedEls[1]?.id || ownedEls[0]?.id || null;
    this.fusionSel = { a, b };
    const recipe = a && b ? D.findRecipe(a, b) : null;
    const ownedSet = new Set(owned);
    const available = D.FUSION_ELEMENTS
      .filter(el => !ownedSet.has(el.id) && el.recipe && el.recipe.every(id => ownedSet.has(id)))
      .sort((x, y) => x.gems - y.gems || x.name.localeCompare(y.name));

    this.openPanel({
      kind: 'fusion',
      kicker: 'FUSION FORGE',
      title: 'Fuse elements',
      subtitle: 'Choose two bound elements to forge something new. Fusing costs Gems and never consumes its ingredients.',
      body: UI.fusionBody(this.state, ownedEls, this.fusionSel, recipe, available),
      wide: true,
      footer: `<span>Fusing costs Gems only · ingredients are kept</span><span>Fusion elements ${owned.filter(id => D.FUSION_ELEMENTS.some(f => f.id === id)).length} / ${D.FUSION_ELEMENTS.length} forged</span>`,
    });
  }

  openCodex(filter) {
    this.detailId = null;
    if (filter) this.codexFilter = filter;
    this.openPanel({
      kind: 'codex',
      kicker: "HOLDER'S CODEX",
      title: 'Elements of the realm',
      subtitle: `Every element in the realm — bound, forgeable and undiscovered. You may hold up to ${D.CAPACITY} elements.`,
      body: UI.codexBody(this.state, this.codexFilter),
      wide: true,
      footer: '<span>Select an element for stats, abilities and recipe</span><span>Elements are permanent — never lost</span>',
      onMount: (overlay) => {
        const input = overlay.querySelector('#codex-search');
        if (!input) return;
        input.value = this.codexSearch;
        input.addEventListener('input', () => {
          this.codexSearch = input.value;
          this.applyCodexFilter();
        });
        if (this.codexSearch) this.applyCodexFilter();
      },
    });
  }

  applyCodexFilter() {
    const q = this.codexSearch.trim().toLowerCase();
    let total = 0;
    this.el.overlay.querySelectorAll('.codex-group').forEach(group => {
      let count = 0;
      group.querySelectorAll('.el-card').forEach(card => {
        const show = !q || (card.dataset.search || '').includes(q);
        card.style.display = show ? '' : 'none';
        if (show) count++;
      });
      group.style.display = count ? '' : 'none';
      total += count;
    });
    const vis = this.el.overlay.querySelector('#codex-visible');
    if (vis) vis.textContent = String(total);
  }

  openDetail(id) {
    const el = D.getElement(id);
    if (!el) return;
    this.detailId = id;
    this.openPanel({
      kind: 'detail',
      kicker: `${UI.TIER_LABEL[el.tier].toUpperCase()} ELEMENT`,
      title: UI.esc(el.name),
      subtitle: '',
      body: UI.detailBody(el, this.state),
      footer: '<button class="text-btn" data-action="open-codex" style="color:var(--cyan);font-size:10px">← Back to Codex</button><span>Elements are permanent — never lost</span>',
    });
  }

  pickRivals(n = 6) {
    const sorted = [...D.RIVALS].sort((a, b) => Math.abs(a.rating - this.state.rank) - Math.abs(b.rating - this.state.rank));
    const chosen = sorted.slice(0, Math.max(1, n - 2));
    const above = sorted.find(r => r.rating > this.state.rank + 80);
    const below = sorted.find(r => r.rating < this.state.rank - 60);
    for (const r of [below, above]) {
      if (r && !chosen.includes(r) && chosen.length < n) chosen.push(r);
    }
    for (const r of sorted) {
      if (chosen.length >= n) break;
      if (!chosen.includes(r)) chosen.push(r);
    }
    return chosen.slice(0, n).sort((a, b) => a.rating - b.rating);
  }

  openArena(keepRivals = false) {
    this.detailId = null;
    if (!keepRivals || !this.arenaRivals) this.arenaRivals = this.pickRivals(6);
    this.openPanel({
      kind: 'arena',
      kicker: 'PUBLIC ARENA',
      title: 'Duel other holders',
      subtitle: 'Ranked duels against rival holders. Read their telegraph, exploit element advantage and climb the leaderboard.',
      body: UI.arenaBody(this.state, this.arenaRivals),
      wide: true,
      footer: '<span><i class="live-dot" style="position:static;display:inline-block;margin-right:6px"></i>Arena is live · Quick Match finds a holder near your rating</span><span>Season I</span>',
    });
  }

  openWild() {
    this.detailId = null;
    this.openPanel({
      kind: 'wild',
      kicker: 'WILD RIFT',
      title: 'Hunt elemental foes',
      subtitle: 'Elemental foes roam the rift. Defeat them with your active element to harvest Essency; rarer foes are stronger and drop Gems.',
      body: UI.wildBody(this.state),
      footer: '<span>Rare and stronger foes drop Gems</span><span>Win streaks boost Essency rewards</span>',
    });
  }

  openHelp() {
    this.openPanel({
      kind: 'help',
      kicker: "HOLDER'S GUIDE",
      title: 'How the realm works',
      subtitle: '',
      body: UI.helpBody(this.state),
      wide: true,
    });
  }

  /* ---------------------------------------------------------------- */
  /*  ECONOMY ACTIONS                                                  */
  /* ---------------------------------------------------------------- */
  buy(id) {
    const el = D.getElement(id);
    if (!el) return;
    const st = this.state;
    if (st.owned.includes(id)) { this.toast(`${el.name} is already bound`, 'bad'); return; }
    if (!['starter', 'shop1', 'shop2', 'shop3', 'unique', 'magic', 'legendary', 'transcendental'].includes(el.tier)) {
      this.toast('Forge fusion elements in the Fusion Forge', 'bad');
      return;
    }
    if (st.owned.length >= D.CAPACITY) { this.toast('Element capacity reached', 'bad'); return; }
    if (st.essence < el.cost) {
      this.toast(`Need ${UI.fmt(el.cost - st.essence)} more Essency — hunt foes in the Wild Rift`, 'bad');
      this.audio.error();
      return;
    }
    if ((el.gems || 0) > st.gems) {
      this.toast(`Need ${el.gems - st.gems} more Gem${el.gems - st.gems > 1 ? 's' : ''} — rare foes and the arena drop Gems`, 'bad');
      this.audio.error();
      return;
    }

    const wasStarterPanel = this.panelKind === 'starter';
    const spentEssence = el.cost;
    st.essence -= el.cost;
    st.gems -= el.gems || 0;
    st.owned.push(id);
    st.active = id;
    if (el.tier === 'starter') st.starter = true;
    this.save();
    this.audio.buy();
    this.refreshAll();
    this.world.celebrate(el.color);

    if (wasStarterPanel) {
      this.dismissPanel();
      if (this.world.mode === 'hub') this.world.setLabelsVisible(true);
      this.toast(`${el.name} bound — ${spentEssence} Essency spent. You begin with ${UI.fmt(st.essence)} Essency.`, 'gold', 3400);
      setTimeout(() => this.toast('Wild Rift is open — defeat an elemental foe for Essency.', 'good', 3600), 1300);
      return;
    }

    this.toast(`${el.name} bound & equipped`, 'good');
    this.refreshPanel();
  }

  equip(id) {
    const st = this.state;
    if (!st.owned.includes(id)) return;
    const el = D.getElement(id);
    if (st.active === id) return;
    st.active = id;
    this.save();
    this.audio.ui();
    this.refreshAll();
    this.toast(`${el.name} equipped`, 'good', 1800);
    if (this.panelKind) this.refreshPanel();
  }

  fuse(id) {
    const el = D.getElement(id);
    if (!el || !el.recipe) return;
    const st = this.state;
    if (st.owned.includes(id)) { this.toast(`${el.name} is already forged`, 'bad'); return; }
    const [a, b] = el.recipe.map(rid => D.getElement(rid));
    if (!el.recipe.every(rid => st.owned.includes(rid))) {
      const missing = el.recipe.filter(rid => !st.owned.includes(rid)).map(rid => D.getElement(rid).name);
      this.toast(`Missing ingredient${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`, 'bad');
      this.audio.error();
      return;
    }
    if (st.gems < el.gems) {
      this.toast(`Need ${el.gems - st.gems} more Gem${el.gems - st.gems > 1 ? 's' : ''}`, 'bad');
      this.audio.error();
      return;
    }
    if (st.owned.length >= D.CAPACITY) { this.toast('Element capacity reached', 'bad'); return; }

    st.gems -= el.gems;
    st.owned.push(id);
    this.save();
    this.audio.fuse();
    this.refreshAll();
    this.world.celebrate(el.color);
    this.toast(`${el.name} forged from ${a.name} + ${b.name} — ingredients kept`, 'gold', 3200);

    if (this.panelKind === 'detail') {
      const sc = this.el.overlay.querySelector('.panel-body')?.scrollTop || 0;
      this.openDetail(id);
      const nb = this.el.overlay.querySelector('.panel-body');
      if (nb) nb.scrollTop = sc;
    } else {
      this.refreshPanel();
    }
  }

  /* ---------------------------------------------------------------- */
  /*  BATTLE SETUP                                                     */
  /* ---------------------------------------------------------------- */
  ensureActive() {
    if (this.state.active && this.state.owned.includes(this.state.active)) return true;
    this.toast('Bind an element first', 'bad');
    this.openStarter();
    return false;
  }

  rollRarity() {
    const entries = Object.entries(D.RARITIES);
    const total = entries.reduce((s, [, r]) => s + r.weight, 0);
    let roll = Math.random() * total;
    for (const [k, r] of entries) {
      roll -= r.weight;
      if (roll <= 0) return k;
    }
    return 'common';
  }

  pickWildElement() {
    const owned = this.state.owned.map(id => D.getElement(id)).filter(Boolean);
    const basePool = D.ALL_ELEMENTS.filter(e => ['starter', 'shop1', 'shop2', 'shop3'].includes(e.tier));
    const r = Math.random();
    let pool;
    if (r < 0.5 && owned.length) pool = owned;
    else if (r < 0.78) pool = basePool;
    else if (r < 0.93) pool = D.FUSION_ELEMENTS.filter(e => e.tier === 'fusion');
    else if (r < 0.975) pool = D.FUSION_ELEMENTS.filter(e => e.tier === 'apex');
    else pool = D.ALL_ELEMENTS.filter(e => ['unique', 'uniqueFusion', 'magic', 'legendary', 'transcendental', 'mythic'].includes(e.tier));
    return pick(pool.length ? pool : basePool);
  }

  startWildBattle() {
    if (!this.ensureActive()) return;
    const rarityKey = this.rollRarity();
    const rarity = D.RARITIES[rarityKey];
    const enemyEl = this.pickWildElement();
    const prefixes = {
      common: ['Wild', 'Rift', 'Feral'],
      uncommon: ['Restless', 'Fierce', 'Roaming'],
      rare: ['Ancient', 'Radiant', 'Riftborn'],
      epic: ['Colossal', 'Abyssal', 'Sovereign'],
      legendary: ['Elder', 'Primordial', 'Eternal'],
    };
    const enemyName = `${pick(prefixes[rarityKey] || ['Wild'])} ${enemyEl.name}`;
    this.startBattle({ mode: 'wild', enemyEl, enemyName, rarity });
  }

  challengeRival(name) {
    if (!this.ensureActive()) return;
    const rival = D.RIVALS.find(r => r.name === name);
    if (!rival) return;
    this.startBattle({
      mode: 'arena',
      rival,
      enemyEl: D.getElement(rival.element),
      enemyName: rival.name,
      rarity: null,
    });
  }

  quickMatch() {
    if (!this.ensureActive()) return;
    const rival = [...D.RIVALS].sort((a, b) =>
      Math.abs(a.rating - this.state.rank) - Math.abs(b.rating - this.state.rank)
    )[0];
    this.toast(`Match found: ${rival.name} · ${rival.rating} rating`, 'gold', 1400);
    this.startBattle({
      mode: 'arena',
      rival,
      enemyEl: D.getElement(rival.element),
      enemyName: rival.name,
      rarity: null,
    });
  }

  startBattle(setup) {
    if (this.transitioning) return;
    if (!this.ensureActive()) return;
    if (!setup.enemyEl) return;
    const playerEl = D.getElement(this.state.active);
    const scale = setup.mode === 'arena'
      ? clamp(0.84 + (setup.rival.rating - this.state.rank) / 1800, 0.72, 1.32)
      : setup.rarity.scale;
    const full = { ...setup, playerEl, scale };
    this.lastSetup = { mode: setup.mode, rivalName: setup.rival?.name || null };
    this.lastResult = null;
    this.arenaRivals = null;
    this.transitioning = true;
    this.dismissPanel();
    this.world.setLabelsVisible(false);
    this.el.fade.classList.add('show');

    setTimeout(() => {
      this.battle = new Battle(this, full);
      this.battle.start();
      requestAnimationFrame(() => {
        this.el.fade.classList.remove('show');
        this.transitioning = false;
      });
    }, 310);
  }

  onBattleResult(result) {
    this.lastResult = result;
    const ref = this.battle;
    this.refreshHud();
    setTimeout(() => {
      if (this.battle === ref && ref?.over) this.openResult(result);
    }, 1000);
  }

  openResult(r) {
    this.openPanel({
      kind: 'result',
      kicker: 'BATTLE REPORT',
      title: r.mode === 'arena' ? 'Ranked Duel' : 'Wild Rift Hunt',
      subtitle: r.mode === 'arena' ? `Public Arena · ${r.rival.rating} rating` : `${r.rarity.label} encounter`,
      body: UI.resultBody(r, this.state),
      narrow: true,
      footer: `<span>${r.mode === 'arena' ? 'Season I · Public Arena' : 'Wild Rift'}</span><span>Elements ${this.state.owned.length} / ${D.CAPACITY}</span>`,
    });
  }

  resultAgain() {
    const setup = this.lastSetup;
    this.dismissPanel();
    if (!setup) { this.returnToHub(); return; }
    setTimeout(() => {
      if (setup.mode === 'arena') {
        const rival = D.RIVALS.find(r => r.name === setup.rivalName);
        if (rival) {
          this.startBattle({ mode: 'arena', rival, enemyEl: D.getElement(rival.element), enemyName: rival.name, rarity: null });
        } else this.resultHub();
      } else {
        this.startWildBattle();
      }
    }, 60);
  }

  resultHub() {
    this.dismissPanel();
    this.returnToHub();
  }

  returnToHub() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.el.fade.classList.add('show');
    setTimeout(() => {
      this.battle = null;
      this.world.clearBattle();
      this.world.setMode('hub');
      document.body.classList.remove('in-battle');
      document.body.classList.remove('modal-open');
      this.el.battleHud.classList.add('hidden');
      this.el.tele.classList.add('hidden');
      this.el.damageLayer.innerHTML = '';
      this.dismissPanel();
      this.refreshAll();
      this.world.setLabelsVisible(true);
      this.audio.close();
      requestAnimationFrame(() => {
        this.el.fade.classList.remove('show');
        this.transitioning = false;
      });
    }, 310);
  }

  /* ---------------------------------------------------------------- */
  /*  RESET / LOOP                                                     */
  /* ---------------------------------------------------------------- */
  resetSave() {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.toast('Press "Reset save" again to erase your progress.', 'bad', 3200);
      setTimeout(() => { this.resetArmed = false; }, 3500);
      return;
    }
    this.resetArmed = false;
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    this.state = defaultState();
    this.save();
    this.fusionSel = { a: null, b: null };
    this.codexFilter = 'all';
    this.codexSearch = '';
    this.arenaRivals = null;
    this.lastResult = null;
    this.detailId = null;
    this.world.setActiveElement(null);
    this.world.setOwned([]);
    this.dismissPanel();
    this.refreshAll();
    this.openStarter();
    this.toast('Save erased — a new odyssey begins.', 'gold');
  }

  update(dt) {
    if (this.battle) this.battle.update(dt);
  }
}
