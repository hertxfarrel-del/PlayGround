import * as D from './data.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => new Intl.NumberFormat('en-US').format(Math.round(n));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const TIER_LABEL = {
  starter: 'Starter', shop1: 'Lesser', shop2: 'Greater', shop3: 'Prime',
  unique: 'Unique', magic: 'Magical', legendary: 'Legendary', transcendental: 'Transcendental',
  fusion: 'Fusion', uniqueFusion: 'Unique Fusion', apex: 'Apex', mythic: 'Mythic',
};
export const KIND_LABEL = {
  attack: 'Strike', stun: 'Control', drain: 'Drain', debuff: 'Weaken', wild: 'Chaos',
  shield: 'Guard', heal: 'Restore', buff: 'Empower', haste: 'Haste', sanctuary: 'Sanctuary',
};

export function icon(id, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
}
export function orb(el, cls = '') {
  if (!el) return `<span class="orb placeholder ${cls}">?</span>`;
  return `<span class="orb ${cls}" style="--c1:${el.color};--c2:${el.color2}">${el.glyph}</span>`;
}
export function priceHtml(el) {
  if (el.cost > 0) {
    return `<span class="cost ess">${icon('i-ess')}${fmt(el.cost)}</span>${el.gems > 0 ? `<span class="cost gem">${icon('i-gem')}${el.gems}</span>` : ''}`;
  }
  return `<span class="cost gem">${icon('i-gem')}${el.gems}</span>`;
}
export function priceText(el) {
  const parts = [];
  if (el.cost > 0) parts.push(`${fmt(el.cost)} Essency`);
  if (el.gems > 0) parts.push(`${el.gems} Gem${el.gems > 1 ? 's' : ''}`);
  return parts.join(' + ');
}
export function canAfford(state, el) {
  return state.essence >= el.cost && state.gems >= (el.gems || 0);
}
export function schoolOf(el) { return D.SCHOOLS[el.school]; }
export function elementLine(el) {
  const s = schoolOf(el);
  return `${s.name} school · ${D.affinityLabel(el)} affinity`;
}

/* ---------------------------------------------------------------- */
export function starterBody(state) {
  const ids = ['fire', 'water', 'plant'];
  const afford = state.essence >= 150;
  const cards = ids.map(id => {
    const el = D.getElement(id);
    const s = schoolOf(el);
    return `<div class="starter-card" style="--c1:${el.color};--c2:${el.color2}">
      ${orb(el)}
      <h3>${esc(el.name)}</h3>
      <div class="sc-school">${s.name} school</div>
      <p>${esc(el.desc)}</p>
      <div class="starter-stats"><span>HEALTH <b>${el.hp + 36}</b></span><span>POWER <b>${el.power}</b></span></div>
      <button class="btn gold" data-action="buy" data-id="${id}" ${afford ? '' : 'disabled'}>Bind ${esc(el.name)} · 150 Essency</button>
    </div>`;
  }).join('');
  return `<div class="starter-wrap">${cards}</div>
    <div class="starter-foot">
      <span>Balance: <b style="color:var(--gold)">${fmt(state.essence)} Essency</b> · binding a starter spends all 150, so you begin at 0.</span>
      <span>Other starters can be bound later in the shop.</span>
    </div>
    ${afford ? '' : '<div class="note" style="margin-top:10px">You need 150 Essency to form your first bond.</div>'}`;
}

/* ---------------------------------------------------------------- */
export function shopBody(state) {
  const owned = new Set(state.owned);
  const sections = [
    { key: 'starter', title: 'Starter Elements', sub: '150 Essency · the first bond' },
    { key: 'shop1', title: 'Lesser Elements', sub: '300 Essency each' },
    { key: 'shop2', title: 'Greater Elements', sub: '500 Essency each' },
    { key: 'shop3', title: 'Prime Elements', sub: '700 Essency each' },
    { key: 'unique', title: 'Unique Elements', sub: '500 Essency + 1 to 9 Gems' },
    { key: 'magic', title: 'Magical Elements', sub: '100 Gems each' },
    { key: 'legendary', title: 'Legendary Elements', sub: '800 Essency each' },
    { key: 'transcendental', title: 'Transcendental Elements', sub: '1,500 Essency each' },
  ];
  const balance = `<div class="shop-balance">
    <div class="bal">
      <span class="ess">${icon('i-ess')} ${fmt(state.essence)} Essency</span>
      <span class="gem">${icon('i-gem')} ${fmt(state.gems)} Gems</span>
    </div>
    <span class="hint">Essency comes from defeating elemental foes · Gems from rare foes &amp; the arena</span>
  </div>`;

  const body = sections.map(sec => {
    const items = D.ALL_ELEMENTS.filter(e => e.tier === sec.key);
    if (!items.length) return '';
    const cards = items.map(el => {
      const isOwned = owned.has(el.id);
      const afford = canAfford(state, el);
      const shortE = Math.max(0, el.cost - state.essence);
      const shortG = Math.max(0, (el.gems || 0) - state.gems);
      const reason = shortE > 0 ? `Need ${fmt(shortE)} more Essency` : shortG > 0 ? `Need ${shortG} more Gems` : '';
      return `<div class="el-card shop-card ${isOwned ? 'owned' : ''}" data-action="detail" data-id="${el.id}">
        <div class="sc-top">${orb(el)}
          <div class="sc-info"><b>${esc(el.name)}</b><small>${schoolOf(el).name} · ${TIER_LABEL[el.tier]}${el.gems ? ` · ${el.gems} gem${el.gems > 1 ? 's' : ''}` : ''}</small></div>
        </div>
        <div class="sc-desc">${esc(el.desc)}</div>
        <div class="sc-bottom">
          ${isOwned ? '<span class="pill good">BOUND</span>' : `<span class="price">${priceHtml(el)}</span>
            <button class="btn sm gold" data-action="buy" data-id="${el.id}" ${afford ? '' : 'disabled'} title="${esc(reason)}">${afford ? 'Bind' : (shortE > 0 && el.cost > state.essence ? 'Need Essency' : 'Need Gems')}</button>`}
        </div>
      </div>`;
    }).join('');
    return `<div class="section-head"><h3>${sec.title}</h3><span>${sec.sub}</span></div>
      <div class="el-grid">${cards}</div>`;
  }).join('');

  return balance + body;
}

/* ---------------------------------------------------------------- */
export function fusionPreview(state, recipe) {
  if (!recipe) {
    return `<div class="result-preview empty">These two essences do not resonate into a known fusion.<br>Try another pairing, or browse the recipe list on the right.</div>`;
  }
  const forged = state.owned.includes(recipe.id);
  const afford = state.gems >= recipe.gems;
  const can = !forged && afford;
  const [a, b] = recipe.recipe.map(id => D.getElement(id));
  return `<div class="result-preview">
    <div class="rp-top">${orb(recipe)}
      <div class="rp-info"><b>${esc(recipe.name)}</b><small>${schoolOf(recipe).name} · ${TIER_LABEL[recipe.tier]} · ${esc(a.name)} + ${esc(b.name)}</small></div>
    </div>
    <div class="rp-desc">${esc(recipe.desc)}</div>
    <div class="rp-stats">
      <span class="pill cyan">HEALTH ${recipe.hp + 36}</span>
      <span class="pill cyan">POWER ${recipe.power}</span>
      ${forged ? '<span class="pill good">ALREADY FORGED</span>' : `<span class="pill gold">${icon('i-gem')} ${recipe.gems} GEMS</span>`}
    </div>
    <button class="btn gold block" data-action="fuse" data-id="${recipe.id}" ${can ? '' : 'disabled'}>
      ${forged ? 'Already in your collection' : afford ? `Fuse · ${recipe.gems} Gems` : `Need ${recipe.gems - state.gems} more Gem${recipe.gems - state.gems > 1 ? 's' : ''}`}
    </button>
  </div>`;
}

export function fusionBody(state, ownedEls, sel, recipe, available) {
  if (!ownedEls.length) {
    return `<div class="fusion-empty">You have no elements to fuse yet.<br>Choose a starter or bind an element in the Essence Shop first.</div>`;
  }
  const opts = selected => ownedEls.map(e => `<option value="${e.id}" ${e.id === selected ? 'selected' : ''}>${esc(e.name)} · ${schoolOf(e).name}</option>`).join('');
  const elA = D.getElement(sel.a), elB = D.getElement(sel.b);
  const slot = (el, label) => el
    ? `<div class="slot filled">${orb(el)}<b>${esc(el.name)}</b><span>${label}</span></div>`
    : `<div class="slot"><span>${label}</span></div>`;

  const list = available.length
    ? available.map(el => {
        const afford = state.gems >= el.gems;
        const [a, b] = el.recipe.map(id => D.getElement(id));
        return `<div class="fusion-item">
          ${orb(el)}
          <div class="fi-info"><b>${esc(el.name)}</b><small>${esc(a.name)} + ${esc(b.name)} · ${schoolOf(el).name}</small></div>
          <div class="fi-right">
            <span class="cost gem ${afford ? '' : 'no'}">${icon('i-gem')}${el.gems}</span>
            <button class="btn sm violet" data-action="fuse" data-id="${el.id}" ${afford ? '' : 'disabled'}>Forge</button>
          </div>
        </div>`;
      }).join('')
    : `<div class="fusion-empty">No new fusions are ready right now.<br>Bind more elements in the shop, or hunt Gems in the Wild Rift and Public Arena.</div>`;

  return `<div class="fusion-layout">
    <div>
      <div class="forge-box">
        <div class="forge-title">Essence Forge</div>
        <div class="forge-slots">${slot(elA, 'Essence I')}<span class="plus">+</span>${slot(elB, 'Essence II')}</div>
        <div class="forge-fields">
          <label><span class="field-label">Essence I</span><select class="field" id="fuse-a">${opts(sel.a)}</select></label>
          <label><span class="field-label">Essence II</span><select class="field" id="fuse-b">${opts(sel.b)}</select></label>
        </div>
        ${fusionPreview(state, recipe)}
      </div>
      <div class="note" style="margin-top:10px">Fusing costs only <b>Gems</b>. Ingredients are <b>never consumed</b> — every fusion is a permanent addition to your collection.</div>
    </div>
    <div>
      <div class="section-head" style="margin-top:2px"><h3>Ready to fuse</h3><span>${available.length} available</span></div>
      <div class="fusion-list">${list}</div>
      <div class="note" style="margin-top:10px">Fusions forged: <b>${state.owned.filter(id => D.FUSION_ELEMENTS.some(f => f.id === id)).length}</b> / ${D.FUSION_ELEMENTS.length} · Fusion elements can be fused again into Apex legends, and Magical, Legendary and Transcendental elements unlock Ascendant and Mythic fusions.</div>
    </div>
  </div>`;
}

/* ---------------------------------------------------------------- */
export function codexBody(state, filter) {
  const owned = new Set(state.owned);
  const cap = D.CAPACITY;
  const pct = clamp(owned.size / cap, 0, 1) * 100;

  const filterDefs = [
    ['all', 'All'], ['owned', 'Bound'], ['forgeable', 'Ready to fuse'], ['locked', 'Undiscovered'],
  ];
  const chips = filterDefs.map(([k, label]) =>
    `<button data-action="codex-filter" data-filter="${k}" class="${filter === k ? 'active' : ''}">${label}</button>`
  ).join('');

  const canForge = el => !owned.has(el.id) && el.recipe && el.recipe.every(id => owned.has(id));

  let shownTotal = 0;
  const groups = D.CATEGORIES.map(cat => {
    let items = D.ALL_ELEMENTS.filter(e => e.tier === cat.key);
    if (filter === 'owned') items = items.filter(e => owned.has(e.id));
    else if (filter === 'locked') items = items.filter(e => !owned.has(e.id));
    else if (filter === 'forgeable') items = items.filter(canForge);
    if (!items.length) return '';
    shownTotal += items.length;

    const cards = items.map(el => {
      const isOwned = owned.has(el.id);
      const forge = canForge(el);
      let sub;
      if (isOwned) sub = `${schoolOf(el).name} · ${TIER_LABEL[el.tier]}`;
      else if (el.cost > 0) sub = priceText(el);
      else if (el.recipe) sub = `Fuse ${el.recipe.map(id => D.getElement(id).name).join(' + ')}`;
      else sub = priceText(el);
      const search = `${el.name} ${schoolOf(el).name} ${TIER_LABEL[el.tier]} ${el.desc}`.toLowerCase();
      const badge = isOwned ? (state.active === el.id ? 'ACTIVE' : 'BOUND') : (forge ? 'READY' : '');
      return `<button class="el-card ${isOwned ? 'owned' : 'locked'}" data-action="detail" data-id="${el.id}" data-search="${esc(search)}">
        ${orb(el)}
        <span class="ec-txt"><b>${esc(el.name)}</b><small>${esc(sub)}</small></span>
        <span class="ec-badge">${badge}</span>
      </button>`;
    }).join('');

    return `<div class="codex-group" data-group="${cat.key}">
      <div class="section-head"><h3>${cat.label}</h3><span>${items.length} · ${cat.desc}</span></div>
      <div class="el-grid">${cards}</div>
    </div>`;
  }).join('');

  return `<div class="codex-stats">
      <div class="big-num">${owned.size}<small> / ${cap} elements held</small></div>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <span class="pill cyan">${D.ELEMENT_COUNT} known in the realm</span>
    </div>
    <div class="toolbar">
      <label class="search">${icon('i-grid')}<input id="codex-search" type="search" placeholder="Search elements, schools, recipes…" autocomplete="off" /></label>
      <div class="filter-chips">${chips}</div>
    </div>
    <div style="font-size:10px;color:var(--dim);margin:-6px 0 4px">Showing <b id="codex-visible" style="color:var(--muted)">${shownTotal}</b> elements. Locked entries reveal their unlock path.</div>
    <div id="codex-groups">${groups || '<div class="fusion-empty">Nothing matches this filter yet. Hunt foes, bind elements and forge fusions to fill your Codex.</div>'}</div>`;
}

/* ---------------------------------------------------------------- */
export function detailBody(el, state) {
  const s = schoolOf(el);
  const isOwned = state.owned.includes(el.id);
  const isActive = state.active === el.id;
  const isShop = !el.recipe && (el.cost > 0 || el.gems > 0);

  let action = '';
  if (isOwned) {
    action = isActive
      ? `<span class="pill good" style="padding:6px 12px;font-size:10px">ACTIVE ELEMENT</span>`
      : `<button class="btn gold" data-action="equip" data-id="${el.id}">Equip ${esc(el.name)}</button>`;
  } else if (isShop) {
    const afford = canAfford(state, el);
    action = `<button class="btn gold" data-action="buy" data-id="${el.id}" ${afford ? '' : 'disabled'}>Bind · ${priceText(el)}</button>`;
  } else {
    const ingredients = el.recipe.every(id => state.owned.includes(id));
    const afford = state.gems >= el.gems;
    action = `<button class="btn violet" data-action="fuse" data-id="${el.id}" ${ingredients && afford ? '' : 'disabled'}>
      ${!ingredients ? 'Ingredients missing' : afford ? `Fuse · ${el.gems} Gems` : `Need ${el.gems - state.gems} more Gems`}
    </button>`;
  }

  const abilities = s.abilities.map((ab, i) => `<div class="ability-row">
      <span class="ab-key">${i + 1}</span>
      <div class="ab-info"><b>${esc(ab.name)}</b><small>${esc(ab.desc)} ${esc(D.abilitySummary({ ...el }, ab))}</small></div>
      <span class="ab-cd">${ab.cd}s</span>
    </div>`).join('');

  const recipe = el.recipe ? `<div class="recipe-line">
      <span style="font-size:9px;letter-spacing:.16em;text-transform:uppercase">Recipe</span>
      ${el.recipe.map(id => { const r = D.getElement(id); return `${orb(r)}<b style="color:var(--text)">${esc(r.name)}</b>`; }).join('<span class="plus">+</span>')}
      <span style="margin-left:auto" class="cost gem">${icon('i-gem')}${el.gems} Gems</span>
    </div>` : '';

  return `<div class="detail-top">
      ${orb(el, 'big')}
      <div class="dt-info">
        <h3>${esc(el.name)}</h3>
        <p>${esc(elementLine(el))} · ${TIER_LABEL[el.tier]}</p>
      </div>
      <div style="margin-left:auto">${action}</div>
    </div>
    <p class="detail-desc">“${esc(el.desc)}”</p>
    <div class="stat-grid">
      <div class="stat-box"><small>Health</small><b>${el.hp + 36}</b></div>
      <div class="stat-box"><small>Power</small><b>${el.power}</b></div>
      <div class="stat-box"><small>School</small><b>${s.name}</b></div>
      <div class="stat-box"><small>Tier</small><b>${TIER_LABEL[el.tier]}</b></div>
    </div>
    <div class="section-head" style="margin-top:8px"><h3>Battle abilities</h3><span>${esc(s.name)} school</span></div>
    <div class="ability-list">${abilities}</div>
    ${recipe}
    <div class="note">${isOwned
      ? 'You hold this element permanently. Switch your active element any time — elements are never consumed or lost.'
      : isShop
        ? 'Bind this element in the Essence Shop. Essency is earned by defeating elemental foes in the Wild Rift.'
        : 'Fuse the recipe ingredients in the Fusion Forge. Ingredients are <b>not consumed</b>; the fusion costs Gems.'}</div>`;
}

/* ---------------------------------------------------------------- */
export const RANK_TIERS = [
  { min: 0, name: 'Wood', color: '#b08a6a' },
  { min: 900, name: 'Bronze', color: '#d18b5a' },
  { min: 1050, name: 'Silver', color: '#cfd8e8' },
  { min: 1150, name: 'Gold', color: '#ffd27a' },
  { min: 1250, name: 'Platinum', color: '#8ff0ff' },
  { min: 1350, name: 'Diamond', color: '#a98bff' },
  { min: 1500, name: 'Master', color: '#ff7ad9' },
  { min: 1650, name: 'Legend', color: '#ffb347' },
];
export function rankInfo(rating) {
  let tier = RANK_TIERS[0], next = null;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (rating >= RANK_TIERS[i].min) { tier = RANK_TIERS[i]; next = RANK_TIERS[i + 1] || null; }
  }
  const span = next ? next.min - tier.min : 1;
  const prog = next ? clamp((rating - tier.min) / span, 0, 1) : 1;
  return { tier, next, prog, toNext: next ? Math.max(0, next.min - rating) : 0 };
}

export function arenaBody(state, rivals) {
  const info = rankInfo(state.rank);
  const total = state.wins + state.losses;
  const wr = total ? Math.round(state.wins / total * 100) : 0;

  const rivalRows = rivals.map(r => {
    const el = D.getElement(r.element);
    const diff = r.rating - state.rank;
    const tier = r.difficulty ? D.RIVAL_DIFFICULTY[r.difficulty] : null;
    const badge = tier
      ? `<span class="threat-tag" style="--tc:${tier.color}" title="Tougher stats, faster casts and smarter tactics">${esc(tier.label)}</span>`
      : '';
    return `<div class="rival ${tier ? 'elite' : ''}" ${tier ? `style="--tc:${tier.color}"` : ''}>
      ${orb(el)}
      <div class="rv-info">
        <b>${esc(r.name)} <i class="online-dot ${r.tag === 'In arena' ? 'arena' : ''}" title="${esc(r.tag)}"></i>${badge}</b>
        <small>${esc(r.title)} · ${esc(el.name)} · ${schoolOf(el).name} school</small>
      </div>
      <div class="rv-rating"><b>${fmt(r.rating)}</b><small>${diff > 0 ? '+' : ''}${fmt(diff)} RATING</small></div>
      <button class="btn sm ${tier ? 'violet' : 'gold'}" data-action="challenge" data-id="${esc(r.name)}">Duel</button>
    </div>`;
  }).join('');

  const all = [
    ...D.RIVALS.map(r => ({ name: r.name, rating: r.rating, me: false })),
    { name: 'You', rating: state.rank, me: true },
  ].sort((a, b) => b.rating - a.rating);
  let top = all.slice(0, 10);
  if (!top.some(e => e.me)) top = [...all.slice(0, 9), all.find(e => e.me)];
  const lbRows = top.map((e, i) => `<div class="lb-row ${e.me ? 'me' : ''} ${i === 0 ? 'top1' : ''}">
      <span class="lb-rank">#${i + 1}</span>
      <span class="lb-name">${e.me ? '<b>You</b> · Holder' : esc(e.name)}</span>
      <span class="lb-rating">${fmt(e.rating)}</span>
    </div>`).join('');

  return `<div class="arena-head">
      <div class="arena-rank">
        <div class="rank-badge">${icon('i-sword')}</div>
        <div class="ar-info">
          <small>YOUR RATING</small>
          <b style="color:${info.tier.color}">${fmt(state.rank)}</b>
          <span>${info.tier.name} tier · ${info.next ? `${info.toNext} to ${info.next.name}` : 'Peak of the realm'}</span>
          <div class="progress" style="width:150px;margin-top:5px"><i style="width:${info.prog * 100}%;background:linear-gradient(90deg,${info.tier.color},#fff)"></i></div>
        </div>
      </div>
      <div class="arena-record">
        <div><b>${state.arenaWins}</b><small>Arena wins</small></div>
        <div><b>${state.losses}</b><small>Losses</small></div>
        <div><b>${wr}%</b><small>Win rate</small></div>
      </div>
    </div>
    <div class="arena-layout">
      <div>
        <button class="btn gold block" data-action="quick-match" style="margin-bottom:12px">${icon('i-sword')} Quick Match <span class="qm-hint" style="opacity:.7;font-weight:500">· nearest-rated holder</span></button>
        <div class="section-head" style="margin-top:0"><h3>Holders online</h3><span><i class="online-dot" style="display:inline-block"></i> ${rivals.length} ready to duel</span></div>
        <div class="rival-list">${rivalRows}</div>
        <div class="arena-note">Each ranked duel pays <b style="color:var(--cyan)">1–3 Gems</b> and Essency. Wins raise your rating; losses lower it. Forfeiting costs −10 rating. Element advantage applies in the arena too. <b style="color:#ffd9a8">Elite rivals</b> at the top of the ladder have tougher stats, faster casts and smarter tactics.</div>
      </div>
      <div>
        <div class="section-head" style="margin-top:2px"><h3>Leaderboard</h3><span>Season I · Public Arena</span></div>
        <div class="leaderboard">${lbRows}</div>
        <div class="note" style="margin-top:10px">Rival holders fight with their own bound elements and tactics. Out-play them in real time — read the cast telegraph, shield or stun, then strike while they recover.</div>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------- */
export function wildBody(state) {
  const active = state.active ? D.getElement(state.active) : null;
  const total = Object.values(D.RARITIES).reduce((s, r) => s + r.weight, 0);
  const rows = Object.entries(D.RARITIES).map(([key, r]) => `<div class="rival">
      <span class="orb small" style="--c1:${r.color};--c2:#0a1226;box-shadow:none">${key === 'legendary' ? '★' : key === 'epic' ? '◆' : key === 'rare' ? '✦' : '·'}</span>
      <div class="rv-info"><b style="color:${r.color}">${r.label}</b><small>${(r.weight / total * 100).toFixed(1)}% chance · foe strength ×${r.scale.toFixed(2)}</small></div>
      <div class="rv-rating"><b style="color:${r.color}">${r.gems ? `+${r.gems} ${icon('i-gem')}` : '—'}</b><small>${r.gems ? 'GEMS' : 'NO GEMS'}</small></div>
    </div>`).join('');

  const activeCard = active
    ? `<div class="rival" style="border-color:${active.color}55;background:color-mix(in srgb, ${active.color} 7%, transparent)">
        ${orb(active)}
        <div class="rv-info"><b>${esc(active.name)}</b><small>${esc(elementLine(active))}</small></div>
        <div class="rv-rating"><b>${active.hp + 36}</b><small>HEALTH · ${active.power} POWER</small></div>
      </div>
      <div class="note" style="margin-top:8px">You fight with <b>${esc(active.name)}</b>. Element advantage multiplies damage ×1.25; weakness reduces it ×0.85.</div>`
    : `<div class="fusion-empty">No active element yet. Choose a starter element first.</div>`;

  const chance = Object.fromEntries(Object.entries(D.RARITIES).map(([k, r]) => [k, (r.weight / total * 100).toFixed(1)]));

  return `<div class="section-head" style="margin-top:2px"><h3>Your hunter</h3><span>${active ? 'Ready to hunt' : 'Unbound'}</span></div>
    ${activeCard}
    <div class="section-head"><h3>Foe rarity</h3><span>Rare and above drop Gems</span></div>
    <div class="rival-list">${rows}</div>
    <div class="note" style="margin-top:10px">Common ${chance.common}% · Uncommon ${chance.uncommon}% · Rare ${chance.rare}% · Epic ${chance.epic}% · Legendary ${chance.legendary}%.
      Essency rewards scale with your element's power and your win streak. Each fight takes about 10–20 seconds.</div>
    <button class="btn gold block" data-action="start-wild-now" style="margin-top:14px" ${active ? '' : 'disabled'}>${icon('i-portal')} Enter the Wild Rift</button>`;
}

/* ---------------------------------------------------------------- */
export function helpBody(state) {
  return `
  <div class="section-head" style="margin-top:0"><h3>The holder's path</h3><span>How to play</span></div>
  <div class="note" style="margin-bottom:10px">
    You are an <b>element holder</b>. You begin with <b>150 Essency</b> and no element — binding a starter (Fire, Water or Plant) costs all 150, so you start at 0. From there, battle elemental foes for Essency, earn Gems from rare foes and the Public Arena, and fuse elements into new ones. <b>Elements are never consumed or lost.</b>
  </div>
  <div class="section-head"><h3>Elements &amp; pricing</h3><span>Shop costs</span></div>
  <div class="stat-grid" style="grid-template-columns:repeat(2,1fr)">
    <div class="stat-box" style="text-align:left"><small>Starter</small><b style="font-size:12px">Fire · Water · Plant — 150 Essency</b></div>
    <div class="stat-box" style="text-align:left"><small>Lesser</small><b style="font-size:12px">Earth · Air · Energy — 300 Essency</b></div>
    <div class="stat-box" style="text-align:left"><small>Greater</small><b style="font-size:12px">Light · Dark · Life — 500 Essency</b></div>
    <div class="stat-box" style="text-align:left"><small>Prime</small><b style="font-size:12px">Strength · Sound · Death — 700 Essency</b></div>
    <div class="stat-box" style="text-align:left;grid-column:span 2"><small>Unique</small><b style="font-size:12px">Metal · Illusion · Power · Oxygen · Chaos · Reaper · Technology · Vision · Nightmare — 500 Essency + 1 to 9 Gems each</b></div>
    <div class="stat-box" style="text-align:left;grid-column:span 2"><small>Magical</small><b style="font-size:12px">Magic · Fairy · Bug — 100 Gems each</b></div>
    <div class="stat-box" style="text-align:left"><small>Legendary</small><b style="font-size:12px">Gravity · Time · Space — 800 Essency each</b></div>
    <div class="stat-box" style="text-align:left"><small>Transcendental</small><b style="font-size:12px">Creation · Destruction · Balance — 1,500 Essency each</b></div>
  </div>
  <div class="note" style="margin-bottom:10px">The realm holds <b>${D.ELEMENT_COUNT} elements</b> and you can hold up to <b>${D.CAPACITY}</b> of them. ${D.FUSION_ELEMENTS.length} are forged through fusion — base pairs, unique fusions, Apex legends, Ascendant combinations, and Mythic convergences of the expanded realm.</div>
  <div class="section-head"><h3>Essency &amp; Gems</h3><span>Two currencies</span></div>
  <ul class="help-list">
    <li><b>Essency</b> — won by defeating elemental foes in the <b>Wild Rift</b> and duels in the Public Arena. Used to bind shop elements.</li>
    <li><b>Gems</b> — rare currency. Dropped by <b>Rare and stronger Wild Rift foes</b> and rewarded by <b>ranked arena wins</b>. Used for Unique and Magical elements and all fusions.</li>
  </ul>
  <div class="section-head"><h3>Fusion</h3><span>Costs Gems, keeps ingredients</span></div>
  <ul class="help-list">
    <li>Pick any two bound elements in the <b>Fusion Forge</b>. If they resonate, you forge a new element for <b>1–9 Gems</b>.</li>
    <li>Both ingredients stay in your collection. Fusion elements can be fused again into Apex legends, and special pairings with Magical, Legendary and Transcendental elements unlock Ascendant and Mythic fusions.</li>
    <li>The Codex lists every recipe and shows which fusions are ready.</li>
  </ul>
  <div class="section-head"><h3>Combat</h3><span>Real-time duels</span></div>
  <ul class="help-list">
    <li>Press <span class="kbd">1</span><span class="kbd">2</span><span class="kbd">3</span> to cast abilities (or tap the buttons). Clicking the enemy uses your basic strike.</li>
    <li>Enemies <b>telegraph</b> their next cast — shield, heal, or stun them before it lands.</li>
    <li>Element advantage: Fire → Plant → Water → Fire; Earth → Energy → Air → Earth; Light ↔ Dark; Life → Death → Strength → Sound → Life.</li>
  </ul>
  <div class="section-head"><h3>Public Arena</h3><span>Fight other holders</span></div>
  <ul class="help-list">
    <li>Challenge rival holders or use <b>Quick Match</b> to face the nearest-rated holder. Wins pay Essency, <b>1–3 Gems</b> and rating; losses cost rating.</li>
    <li><b>Elite rivals</b> sit at the top of the arena ladder (1,760+ rating). They have tougher stats, faster cast times and smarter ability choices — bring a strong element and use shields and stuns well.</li>
    <li>Climb from Bronze through Gold, Platinum, Diamond, Master and Legend.</li>
  </ul>
  <div class="section-head"><h3>Controls</h3><span>Realm &amp; arena</span></div>
  <ul class="help-list">
    <li><b>Drag</b> to orbit the realm · <b>Scroll</b> to zoom · <b>Click a glowing beacon</b> or use the dock.</li>
    <li><span class="kbd">Esc</span> closes panels. <span class="kbd">H</span> opens this guide.</li>
  </ul>
  <div class="btn-row" style="margin-top:14px">
    <button class="btn danger sm" data-action="reset-save">Reset save</button>
    <button class="btn ghost sm" data-action="close">Close guide</button>
  </div>`;
}

/* ---------------------------------------------------------------- */
export function resultBody(r, state) {
  const win = r.win && !r.fled;
  const title = r.fled ? 'RETREAT' : win ? 'VICTORY' : 'DEFEAT';
  let sub;
  if (r.mode === 'arena') {
    sub = win ? `Ranked duel won against ${r.enemyName}` : r.fled ? `Forfeited against ${r.enemyName}` : `Defeated by ${r.enemyName}`;
  } else {
    sub = win ? `${r.rarity.label} ${r.enemyEl.name} subdued` : r.fled ? 'Retreated from the Wild Rift' : `Felled by ${r.enemyName}`;
  }

  const rewards = [];
  if (r.essence > 0) rewards.push(`<span class="reward-chip ess">${icon('i-ess')} +${fmt(r.essence)} Essency</span>`);
  if (r.gems > 0) rewards.push(`<span class="reward-chip gem">${icon('i-gem')} +${r.gems} Gem${r.gems > 1 ? 's' : ''}</span>`);
  if (r.rankDelta) rewards.push(`<span class="reward-chip rank">${icon('i-sword')} ${r.rankDelta > 0 ? '+' : ''}${r.rankDelta} Rank · ${fmt(r.newRank)}</span>`);
  if (!rewards.length) rewards.push(`<span class="reward-chip" style="color:var(--muted)">No rewards</span>`);

  const oldInfo = rankInfo(r.oldRank), newInfo = rankInfo(r.newRank);
  const tierUp = r.rankDelta > 0 && newInfo.tier.name !== oldInfo.tier.name;
  const streakLine = win && r.streak >= 2
    ? `<div class="result-streak">${r.streak} win streak${r.mode === 'wild' ? ' · bonus Essency' : ' · bonus Essency & rating'}</div>` : '';

  return `<div class="result-hero ${win ? '' : 'lose'}">
      <h2 class="res-title">${title}</h2>
      <div class="res-sub">${esc(sub)}</div>
    </div>
    <div class="result-vs">
      ${orb(r.playerEl)}<span class="res-vs-txt">VS</span>${orb(r.enemyEl)}
    </div>
    ${tierUp ? `<div class="tier-up">Rank up — ${esc(oldInfo.tier.name)} → ${esc(newInfo.tier.name)}</div>` : ''}
    <div class="result-rewards">${rewards.join('')}</div>
    ${streakLine}
    <div class="result-stats">
      <div class="stat-box"><small>Damage dealt</small><b>${fmt(r.dmgDealt)}</b></div>
      <div class="stat-box"><small>Damage taken</small><b>${fmt(r.dmgTaken)}</b></div>
      <div class="stat-box"><small>Battle time</small><b>${r.duration}s</b></div>
    </div>
    <div class="note" style="margin-bottom:14px">${esc(r.note)}</div>
    <div class="result-actions">
      <button class="btn ghost" data-action="result-hub">Return to Realm</button>
      <button class="btn gold" data-action="result-again">${r.mode === 'arena' ? 'Rematch' : 'Hunt Again'}</button>
    </div>`;
}
