import { World } from './world.js';
import { Game } from './game.js';

function boot() {
  const canvas = document.getElementById('scene');
  const loading = document.getElementById('loading');
  if (!canvas) throw new Error('Missing #scene canvas');

  const world = new World(canvas);
  const game = new Game(world);

  // World input
  canvas.addEventListener('pointerdown', e => world.onPointerDown(e));
  canvas.addEventListener('pointermove', e => world.onPointerMove(e));
  canvas.addEventListener('pointerup', e => {
    world.onPointerUp(e);
    // Clicking the enemy fighter during a duel casts your basic strike.
    if (world.mode === 'battle' && game.battle && !game.battle.over && world.pick(e.clientX, e.clientY) === 'enemy') {
      game.battle.cast(0);
    }
  });
  canvas.addEventListener('pointercancel', e => world.onPointerUp(e));
  canvas.addEventListener('wheel', e => world.onWheel(e), { passive: false });
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // Expose for debugging / smoke tests
  window.__world = world;
  window.__game = game;

  // Main loop
  let last = performance.now();
  let frames = 0;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    try {
      game.update(dt);
      world.update(dt);
      world.render();
    } catch (err) {
      console.error('[loop]', err);
    }
    frames++;
    if (frames === 2 && loading) {
      loading.classList.add('done');
      setTimeout(() => loading.remove(), 700);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function showBootError(err) {
  console.error('[boot]', err);
  const loading = document.getElementById('loading');
  if (!loading) return;
  loading.classList.remove('done');
  const text = loading.querySelector('.load-text');
  if (text) {
    text.textContent = 'THE REALM FAILED TO OPEN';
    text.style.color = '#ff8a96';
  }
  const bar = loading.querySelector('.load-bar');
  if (bar) bar.style.display = 'none';
  const detail = document.createElement('p');
  detail.textContent = String(err?.message || err);
  detail.style.cssText = 'max-width:520px;text-align:center;color:#a9b6d6;font-size:12px;line-height:1.6;padding:0 24px';
  loading.appendChild(detail);
}

try {
  boot();
} catch (err) {
  showBootError(err);
}
