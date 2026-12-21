import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------------------------------------------------------- */
/*  Shared textures                                                  */
/* ---------------------------------------------------------------- */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function swirlTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.translate(128, 128);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.04) {
      const r = 8 + a * 6.2;
      const x = Math.cos(a + i * 1.26) * r;
      const y = Math.sin(a + i * 1.26) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255,255,255,${0.16 + i * 0.05})`;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.3)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 128, 0, TAU); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SVG = {
  shop: '<svg><use href="#i-shop"/></svg>',
  fusion: '<svg><use href="#i-flask"/></svg>',
  codex: '<svg><use href="#i-grid"/></svg>',
  arena: '<svg><use href="#i-sword"/></svg>',
  rift: '<svg><use href="#i-portal"/></svg>',
};

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 600);
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();
    this.time = 0;
    this.mode = 'hub';
    this.labels = [];
    this.hitTargets = [];
    this.effects = [];
    this.projectiles = [];
    this.timers = [];
    this.fighters = {};
    this.battleFxGroup = null;
    this.shake = 0;
    this.battleIntro = 0;
    this.onHotspot = null;

    this.glowTex = glowTexture();
    this.swirlTex = swirlTexture();

    this.orbit = {
      theta: 0.34, phi: 1.14, radius: 27.5,
      target: new THREE.Vector3(0, 2.4, 0),
      dragging: false, lastInteraction: 0, auto: true,
    };

    this.buildHub();
    this.buildBattleBase();
    this.buildLabels();

    this.activeAvatar = null;
    this.ownedOrbit = new THREE.Group();
    this.hub.scene.add(this.ownedOrbit);
    this.setActiveElement(null);
    this.setOwned([]);

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  /* ================================================================ */
  /*  SKY                                                              */
  /* ================================================================ */
  makeSky(top, mid, bottom, glow) {
    const geo = new THREE.SphereGeometry(260, 32, 20);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(top) },
        mid: { value: new THREE.Color(mid) },
        bottom: { value: new THREE.Color(bottom) },
        glow: { value: new THREE.Color(glow) },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec3 vPos;
        uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 glow;
        void main() {
          float h = normalize(vPos).y;
          vec3 c = mix(bottom, mid, smoothstep(-0.45, 0.12, h));
          c = mix(c, top, smoothstep(0.02, 0.85, h));
          float horizon = pow(max(0.0, 1.0 - abs(h + 0.03) * 2.4), 3.0);
          c += glow * horizon * 0.55;
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    return new THREE.Mesh(geo, mat);
  }

  makeStars(count, radius, color, size = 0.7) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const base = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      const r = radius * (0.75 + Math.random() * 0.35);
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.8 + 10;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const tint = 0.65 + Math.random() * 0.35;
      col[i * 3] = base.r * tint;
      col[i * 3 + 1] = base.g * tint;
      col[i * 3 + 2] = base.b * tint;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size, vertexColors: true, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false,
    });
    return new THREE.Points(geo, mat);
  }

  makeMotes(count, radius, height, color, size = 0.1) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU;
      const r = Math.sqrt(Math.random()) * radius;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * height - 1;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color, size, transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    return new THREE.Points(geo, mat);
  }

  /* ================================================================ */
  /*  HUB                                                              */
  /* ================================================================ */
  buildHub() {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070c1c, 0.0135);
    scene.add(this.makeSky('#1b2a5e', '#0a1330', '#04060e', '#4a3b8a'));
    scene.add(this.makeStars(560, 150, '#cfe3ff', 0.75));

    const hemi = new THREE.HemisphereLight(0x8fb4ff, 0x1a1230, 1.25);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffd9b0, 2.1);
    key.position.set(12, 20, 14);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x6ff2e4, 1.4);
    rim.position.set(-16, 8, -12);
    scene.add(rim);
    const centerLight = new THREE.PointLight(0x6ff2e4, 34, 30, 1.8);
    centerLight.position.set(0, 5, 0);
    scene.add(centerLight);

    const island = new THREE.Group();
    scene.add(island);

    // stone rim
    const rimMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(13.2, 12.6, 1.3, 56, 1),
      new THREE.MeshStandardMaterial({ color: 0x162346, roughness: 0.72, metalness: 0.35, flatShading: true })
    );
    rimMesh.position.y = -0.35;
    island.add(rimMesh);

    // top surface
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(12.85, 12.85, 0.34, 56, 1),
      new THREE.MeshStandardMaterial({ color: 0x17365a, roughness: 0.55, metalness: 0.45, emissive: 0x081a2e, emissiveIntensity: 0.8 })
    );
    top.position.y = 0.45;
    island.add(top);

    // glowing rim
    const rimGlow = new THREE.Mesh(
      new THREE.TorusGeometry(12.9, 0.075, 8, 90),
      new THREE.MeshBasicMaterial({ color: 0x6ff2e4, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rimGlow.rotation.x = Math.PI / 2;
    rimGlow.position.y = 0.62;
    island.add(rimGlow);

    // rune circle
    const runeRing = new THREE.Mesh(
      new THREE.RingGeometry(5.6, 5.95, 96),
      new THREE.MeshBasicMaterial({ color: 0x6ff2e4, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    runeRing.rotation.x = -Math.PI / 2;
    runeRing.position.y = 0.64;
    island.add(runeRing);
    this.hubRune = runeRing;

    const runeRing2 = new THREE.Mesh(
      new THREE.RingGeometry(9.3, 9.42, 96),
      new THREE.MeshBasicMaterial({ color: 0xa98bff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    runeRing2.rotation.x = -Math.PI / 2;
    runeRing2.position.y = 0.64;
    island.add(runeRing2);

    // underbelly
    const under = new THREE.Mesh(
      new THREE.ConeGeometry(12.7, 13, 56, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x0a1228, roughness: 0.95, metalness: 0.15, flatShading: true, side: THREE.DoubleSide })
    );
    under.rotation.z = Math.PI;
    under.position.y = -7.0;
    island.add(under);

    const underRim = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.14, 6, 72),
      new THREE.MeshBasicMaterial({ color: 0x3a6aff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    underRim.rotation.x = Math.PI / 2;
    underRim.position.y = -5.6;
    island.add(underRim);

    // central dais
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.95, 0.85, 40),
      new THREE.MeshStandardMaterial({ color: 0x1b2c52, roughness: 0.5, metalness: 0.55, emissive: 0x0b1c38, emissiveIntensity: 0.7 })
    );
    dais.position.y = 0.95;
    island.add(dais);
    const daisRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.05, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0x6ff2e4, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.y = 1.42;
    island.add(daisRing);
    this.daisRing = daisRing;

    // floating debris
    this.debris = [];
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x121c3a, roughness: 0.9, metalness: 0.2, flatShading: true });
    for (let i = 0; i < 16; i++) {
      const s = 0.35 + Math.random() * 1.1;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
      const a = Math.random() * TAU;
      const r = 15 + Math.random() * 10;
      rock.position.set(Math.cos(a) * r, -4 + Math.random() * 8, Math.sin(a) * r);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      rock.userData = { baseY: rock.position.y, phase: Math.random() * TAU, spin: 0.1 + Math.random() * 0.2 };
      scene.add(rock);
      this.debris.push(rock);
    }

    // distant isles
    for (let i = 0; i < 3; i++) {
      const a = -0.7 + i * 2.1;
      const dist = 55 + i * 12;
      const isle = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 8, 7), rockMat);
      cone.rotation.z = Math.PI;
      cone.position.y = -4;
      isle.add(cone);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(4.4, 4.2, 0.7, 7),
        new THREE.MeshStandardMaterial({ color: 0x142a4c, roughness: 0.7, emissive: 0x0a1d38, emissiveIntensity: 0.7 })
      );
      isle.add(cap);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0x6ff2e4, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(12, 12, 1);
      isle.add(glow);
      isle.position.set(Math.cos(a) * dist, -6 + i * 4, Math.sin(a) * dist - 10);
      scene.add(isle);
    }

    // clouds
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0x26365e, transparent: true, opacity: 0.14, depthWrite: false });
    for (let i = 0; i < 8; i++) {
      const cloud = new THREE.Mesh(new THREE.SphereGeometry(3 + Math.random() * 3, 8, 6), cloudMat);
      cloud.scale.set(2.4, 0.45, 1.5);
      const a = Math.random() * TAU;
      const r = 28 + Math.random() * 24;
      cloud.position.set(Math.cos(a) * r, -6 + Math.random() * 7, Math.sin(a) * r);
      scene.add(cloud);
    }

    // motes
    this.hubMotes = this.makeMotes(220, 19, 12, 0x8fe8ff, 0.11);
    this.hubMotes.position.y = 0.4;
    scene.add(this.hubMotes);
    this.hubMotes2 = this.makeMotes(90, 16, 16, 0xa98bff, 0.16);
    this.hubMotes2.position.y = 1.0;
    scene.add(this.hubMotes2);

    // hotspot structures
    this.buildHotspot(scene, {
      id: 'shop', title: 'Essence Shop', sub: 'Bind new elements', cls: 'shop', icon: SVG.shop,
      pos: [-8.4, 0, 2.3], color: 0x6ff2e4, accent: 0xffd27a, kind: 'shop',
    });
    this.buildHotspot(scene, {
      id: 'fusion', title: 'Fusion Forge', sub: 'Combine · forge legends', cls: 'fusion', icon: SVG.fusion,
      pos: [8.4, 0, 2.3], color: 0xff9a5b, accent: 0xff7ad9, kind: 'fusion',
    });
    this.buildHotspot(scene, {
      id: 'rift', title: 'Wild Rift', sub: 'Hunt elemental foes', cls: 'rift', icon: SVG.rift,
      pos: [-6.6, 0, -6.7], color: 0xa98bff, accent: 0x6ff2e4, kind: 'rift',
    });
    this.buildHotspot(scene, {
      id: 'arena', title: 'Public Arena', sub: 'Duel rival holders', cls: 'arena', icon: SVG.arena,
      pos: [6.6, 0, -6.7], color: 0xffd27a, accent: 0xff5f6d, kind: 'arena',
    });

    // active avatar holder
    this.avatarPivot = new THREE.Group();
    this.avatarPivot.position.set(0, 2.05, 0);
    scene.add(this.avatarPivot);

    this.hub = { scene, centerLight, rimGlow, key };
  }

  buildHotspot(scene, cfg) {
    const g = new THREE.Group();
    g.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    const color = new THREE.Color(cfg.color);
    const accent = new THREE.Color(cfg.accent);

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x16223f, roughness: 0.55, metalness: 0.5, emissive: 0x081426, emissiveIntensity: 0.6 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.0, 0.75, 8), baseMat);
    base.position.y = 0.35;
    g.add(base);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.045, 6, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.78;
    g.add(ring);

    const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
    glowSprite.scale.set(7, 7, 1);
    glowSprite.position.y = 2.6;
    g.add(glowSprite);

    const light = new THREE.PointLight(color, 20, 14, 2);
    light.position.y = 3.0;
    g.add(light);

    const anim = { orbiters: [], spins: [], bob: [] };

    if (cfg.kind === 'shop') {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.05, 0),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.15, roughness: 0.15, metalness: 0.6, flatShading: true })
      );
      crystal.scale.set(1, 1.65, 1);
      crystal.position.y = 3.15;
      g.add(crystal);
      anim.spins.push({ obj: crystal, y: 0.5, x: 0.15 });

      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.035, 6, 48),
        new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ring2.rotation.x = Math.PI / 2.4;
      ring2.position.y = 3.1;
      g.add(ring2);
      anim.spins.push({ obj: ring2, y: 0, z: 0.8 });

      for (let i = 0; i < 7; i++) {
        const coin = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.12, 0),
          new THREE.MeshBasicMaterial({ color: accent })
        );
        g.add(coin);
        anim.orbiters.push({ obj: coin, r: 1.9, y: 3.1, speed: 0.6 + i * 0.04, phase: i / 7 * TAU });
      }
      // stacked crates
      for (let i = 0; i < 3; i++) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), baseMat);
        crate.position.set(-1.1 + i * 0.55, 0.85 + i * 0.25, 0.7);
        crate.rotation.y = i * 0.5;
        g.add(crate);
      }
    }

    if (cfg.kind === 'fusion') {
      const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 1.1), baseMat);
      anvil.position.y = 1.15;
      g.add(anvil);
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.52, 0.17, 72, 8),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.5, flatShading: true })
      );
      knot.position.y = 3.15;
      g.add(knot);
      anim.spins.push({ obj: knot, y: 0.9, x: 0.4 });

      for (let i = 0; i < 2; i++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 16, 12),
          new THREE.MeshStandardMaterial({ color: i ? accent : color, emissive: i ? accent : color, emissiveIntensity: 1.4 })
        );
        g.add(orb);
        anim.orbiters.push({ obj: orb, r: 1.5, y: 3.15, speed: 1.1, phase: i * Math.PI, vertical: 0.35 });
      }
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.9, 8),
        new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      flame.position.y = 1.7;
      g.add(flame);
      anim.bob.push({ obj: flame, baseY: 1.7, amp: 0.1, speed: 3 });
    }

    if (cfg.kind === 'rift') {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.23, 8, 36, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x1a2444, roughness: 0.6, metalness: 0.4, emissive: 0x140f2e, emissiveIntensity: 0.8 })
      );
      arch.position.y = 2.65;
      g.add(arch);

      const portal = new THREE.Mesh(
        new THREE.CircleGeometry(1.62, 40),
        new THREE.MeshBasicMaterial({ map: this.swirlTex, color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      );
      portal.position.y = 2.65;
      g.add(portal);
      anim.spins.push({ obj: portal, z: 0.5 });

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(1.65, 1.95, 48),
        new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      );
      halo.position.y = 2.65;
      g.add(halo);
      anim.spins.push({ obj: halo, z: -0.4 });

      for (let i = 0; i < 3; i++) {
        const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + i * 0.1, 0), baseMat);
        stone.position.set(-1.5 + i * 1.5, 0.95, 0.75);
        stone.rotation.set(i, i * 2, 0);
        g.add(stone);
      }
      for (let i = 0; i < 6; i++) {
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), new THREE.MeshBasicMaterial({ color: accent }));
        g.add(spark);
        anim.orbiters.push({ obj: spark, r: 1.7, y: 2.65, speed: 0.9 + i * 0.12, phase: i / 6 * TAU, vertical: 0.5 });
      }
    }

    if (cfg.kind === 'arena') {
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1c2948, roughness: 0.55, metalness: 0.45, emissive: 0x0d1730, emissiveIntensity: 0.6 });
      for (const sx of [-1.55, 1.55]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.8, 0.55), pillarMat);
        pillar.position.set(sx, 2.05, 0);
        g.add(pillar);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.75), new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 0.5, metalness: 0.8, roughness: 0.3 }));
        cap.position.set(sx, 3.98, 0);
        g.add(cap);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.5, 0.55), pillarMat);
      lintel.position.y = 4.1;
      g.add(lintel);

      const crown = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.09, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 0.9, metalness: 0.9, roughness: 0.25 })
      );
      crown.position.y = 4.95;
      crown.rotation.x = Math.PI / 2;
      g.add(crown);
      anim.spins.push({ obj: crown, y: 0.8 });

      for (const sx of [-1.55, 1.55]) {
        const banner = new THREE.Mesh(
          new THREE.PlaneGeometry(0.72, 1.7),
          new THREE.MeshBasicMaterial({ color: sx < 0 ? 0x7a2438 : 0x7a5420, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
        );
        banner.position.set(sx, 2.1, 0.34);
        g.add(banner);
      }

      const archGlow = new THREE.Mesh(
        new THREE.CircleGeometry(1.15, 32),
        new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      );
      archGlow.position.y = 2.4;
      archGlow.position.z = -0.1;
      g.add(archGlow);

      const swords = new THREE.Group();
      for (const s of [-1, 1]) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.06), new THREE.MeshStandardMaterial({ color: 0xcfe0ff, metalness: 0.9, roughness: 0.25, emissive: 0x445577, emissiveIntensity: 0.4 }));
        blade.position.y = 0.85;
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.12), new THREE.MeshStandardMaterial({ color: 0xffd27a, metalness: 0.8, roughness: 0.3 }));
        const sword = new THREE.Group();
        sword.add(blade, hilt);
        sword.rotation.z = s * 0.62;
        sword.position.x = s * 0.1;
        swords.add(sword);
      }
      swords.position.y = 4.95;
      g.add(swords);
      anim.spins.push({ obj: swords, y: 0.5 });

      for (let i = 0; i < 5; i++) {
        const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshBasicMaterial({ color: accent }));
        g.add(ember);
        anim.orbiters.push({ obj: ember, r: 1.9, y: 2.8, speed: 0.5 + i * 0.09, phase: i / 5 * TAU, vertical: 0.7 });
      }
    }

    // hit target
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
    hit.position.y = 2.5;
    hit.userData.hotspot = cfg.id;
    g.add(hit);
    this.hitTargets.push(hit);

    g.userData.anim = anim;
    g.userData.id = cfg.id;
    scene.add(g);
    this.hotspots = this.hotspots || [];
    this.hotspots.push({ cfg, group: g, anim, light });
    return g;
  }

  buildLabels() {
    const layer = document.getElementById('world-labels');
    for (const hs of this.hotspots) {
      const el = document.createElement('button');
      el.className = `world-label ${hs.cfg.cls}`;
      el.innerHTML = `<span class="wl-ico">${hs.cfg.icon}</span><span class="wl-txt"><b>${hs.cfg.title}</b><small>${hs.cfg.sub}</small></span>`;
      el.addEventListener('click', (e) => { e.stopPropagation(); this.onHotspot?.(hs.cfg.id); });
      layer.appendChild(el);
      const anchor = new THREE.Vector3(hs.cfg.pos[0], 5.5, hs.cfg.pos[2]);
      this.labels.push({ el, anchor, hotspot: hs.cfg.id });
    }
  }

  setLabelsVisible(visible) {
    const layer = document.getElementById('world-labels');
    if (!layer) return;
    layer.style.opacity = visible ? '1' : '0';
    layer.style.pointerEvents = visible ? '' : 'none';
    // Children carry their own inline pointer-events from updateLabels(), so
    // clear them too or invisible labels keep intercepting battle clicks.
    layer.querySelectorAll('.world-label').forEach(el => { el.style.pointerEvents = visible ? '' : 'none'; });
  }

  updateLabels() {
    if (this.mode !== 'hub') return;
    const w = window.innerWidth, h = window.innerHeight;
    for (const l of this.labels) {
      const v = l.anchor.clone().project(this.camera);
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      const visible = v.z < 1 && x > -80 && x < w + 80 && y > -40 && y < h + 40;
      l.el.style.opacity = visible ? '1' : '0';
      l.el.style.pointerEvents = visible ? 'auto' : 'none';
      l.el.style.left = x + 'px';
      l.el.style.top = y + 'px';
    }
  }

  /* ================================================================ */
  /*  AVATAR                                                           */
  /* ================================================================ */
  makeAvatar(element, opts = {}) {
    const color = new THREE.Color(element?.color || '#6ff2e4');
    const color2 = new THREE.Color(element?.color2 || '#a98bff');
    const g = new THREE.Group();
    const scale = opts.scale || 1;

    const coreMat = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 1.15,
      roughness: 0.22, metalness: 0.55, flatShading: true,
    });
    coreMat.userData.baseColor = color.clone();
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.74, 1), coreMat);
    g.add(core);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(4.2, 4.2, 1);
    g.add(glow);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.12, 1),
      new THREE.MeshBasicMaterial({ color: color2, wireframe: true, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    g.add(shell);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.028, 6, 56),
      new THREE.MeshBasicMaterial({ color: color2, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ringA.rotation.x = Math.PI / 2.2;
    g.add(ringA);
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.02, 6, 56),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ringB.rotation.set(0.7, 0.4, 0.3);
    g.add(ringB);

    const shards = [];
    const shardMat = new THREE.MeshStandardMaterial({ color: color2, emissive: color2, emissiveIntensity: 1.3, roughness: 0.2, metalness: 0.6, flatShading: true });
    for (let i = 0; i < 5; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 + (i % 2) * 0.04, 0), shardMat);
      g.add(shard);
      shards.push({ mesh: shard, phase: i / 5 * TAU, radius: 1.55 + (i % 3) * 0.13, y: (i % 2 ? 0.5 : -0.35) });
    }

    const crown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: color2, emissive: color2, emissiveIntensity: 1.6, roughness: 0.15, metalness: 0.7 })
    );
    crown.position.y = 1.85;
    g.add(crown);

    const groundRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.55, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    groundRing.rotation.x = -Math.PI / 2;
    groundRing.position.y = -1.95;
    g.add(groundRing);

    const groundRing2 = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 1.76, 48),
      new THREE.MeshBasicMaterial({ color: color2, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    groundRing2.rotation.x = -Math.PI / 2;
    groundRing2.position.y = -1.94;
    g.add(groundRing2);

    const light = new THREE.PointLight(color, 12, 9, 2);
    light.position.y = 0.4;
    g.add(light);

    // battle click target
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
    );
    hit.userData.battleSide = opts.side || null;
    g.add(hit);
    if (opts.side) this.hitTargets.push(hit);

    const teleRing = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.12, 56),
      new THREE.MeshBasicMaterial({ color: 0xff6b7a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    teleRing.rotation.x = -Math.PI / 2;
    teleRing.position.y = -1.9;
    teleRing.visible = false;
    g.add(teleRing);

    g.scale.setScalar(scale);
    g.userData = { core, coreMat, shell, shards, ringA, ringB, crown, groundRing, groundRing2, light, glow, teleRing, phase: Math.random() * 10 };
    return g;
  }

  setActiveElement(element) {
    if (this.activeAvatar) {
      this.avatarPivot.remove(this.activeAvatar);
      this.disposeTree(this.activeAvatar);
      this.activeAvatar = null;
    }
    const avatar = this.makeAvatar(element || { color: '#5a6b95', color2: '#2b375a' });
    avatar.scale.setScalar(1.35);
    this.avatarPivot.add(avatar);
    this.activeAvatar = avatar;
    if (this.hub) {
      const c = new THREE.Color(element?.color || '#6ff2e4');
      this.hub.centerLight.color.copy(c);
    }
  }

  setOwned(elements) {
    while (this.ownedOrbit.children.length) {
      const child = this.ownedOrbit.children.pop();
      this.disposeTree(child);
    }
    const list = elements.slice(-18);
    this.ownedOrbit.userData.items = list.map((el, i) => {
      const c = new THREE.Color(el.color);
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.19, 0),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.4 })
      );
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(1.1, 1.1, 1);
      mesh.add(glow);
      this.ownedOrbit.add(mesh);
      return { mesh, phase: i / Math.max(1, list.length) * TAU, radius: 6.4 + (i % 3) * 0.55, y: 3.2 + (i % 4) * 0.28 };
    });
  }

  celebrate(color = '#6ff2e4') {
    if (!this.hub) return;
    const pos = new THREE.Vector3(0, 4.2, 0);
    this.burst(this.hub.scene, pos, color, 48, 6.5, 0.16);
    this.shockwave(this.hub.scene, new THREE.Vector3(0, 1.0, 0), color, 8);
  }

  /* ================================================================ */
  /*  BATTLE SCENE                                                     */
  /* ================================================================ */
  buildBattleBase() {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080b18, 0.022);
    scene.add(this.makeSky('#202a56', '#0a1024', '#04060e', '#5a2a4a'));
    scene.add(this.makeStars(420, 120, '#ffe8cf', 0.65));

    const hemi = new THREE.HemisphereLight(0x9fb8ff, 0x241428, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffd9b0, 2.4);
    key.position.set(8, 18, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8f7aff, 1.6);
    rim.position.set(-12, 10, -10);
    scene.add(rim);

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x141b32, roughness: 0.85, metalness: 0.25, flatShading: true });
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 13.4, 1.5, 56), rockMat);
    platform.position.y = -0.75;
    scene.add(platform);
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(12.1, 12.1, 0.3, 56),
      new THREE.MeshStandardMaterial({ color: 0x1a2442, roughness: 0.6, metalness: 0.4, emissive: 0x0a1024, emissiveIntensity: 0.8 })
    );
    top.position.y = 0.12;
    scene.add(top);

    this.battleRing = new THREE.Mesh(
      new THREE.TorusGeometry(11.95, 0.09, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.battleRing.rotation.x = Math.PI / 2;
    this.battleRing.position.y = 0.3;
    scene.add(this.battleRing);

    this.battleRune = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 6.55, 96),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    this.battleRune.rotation.x = -Math.PI / 2;
    this.battleRune.position.y = 0.3;
    scene.add(this.battleRune);

    // inner duel circle
    const duel = new THREE.Mesh(
      new THREE.RingGeometry(3.6, 3.68, 80),
      new THREE.MeshBasicMaterial({ color: 0x6ff2e4, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    duel.rotation.x = -Math.PI / 2;
    duel.position.y = 0.3;
    scene.add(duel);

    // pillars
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU;
      const r = 10.4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 3.4, 6), rockMat);
      pillar.position.set(Math.cos(a) * r, 1.7, Math.sin(a) * r);
      scene.add(pillar);
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffd27a : 0x8f7aff, emissive: i % 2 ? 0xffb347 : 0x8f7aff, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.4 })
      );
      crystal.position.set(Math.cos(a) * r, 3.6, Math.sin(a) * r);
      crystal.userData.phase = Math.random() * TAU;
      scene.add(crystal);
      this.pillarCrystals = this.pillarCrystals || [];
      this.pillarCrystals.push(crystal);
    }

    // crowd
    const crowdGeo = new THREE.IcosahedronGeometry(0.16, 0);
    const crowdMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    this.crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, 170);
    const dummy = new THREE.Object3D();
    const palette = [0x6ff2e4, 0xa98bff, 0xff7ad9, 0xffd27a, 0x7dffb0, 0xff8a7a, 0x9ad0ff];
    const col = new THREE.Color();
    this.crowdData = [];
    for (let i = 0; i < 170; i++) {
      const a = i / 170 * TAU + (Math.random() - 0.5) * 0.06;
      const r = 13.2 + Math.random() * 3.4;
      const y = 0.9 + Math.random() * 2.6;
      const pos = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      this.crowdData.push({ pos, phase: Math.random() * TAU, speed: 0.5 + Math.random() * 1.2 });
      dummy.position.copy(pos);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      dummy.scale.setScalar(0.7 + Math.random() * 0.9);
      dummy.updateMatrix();
      this.crowd.setMatrixAt(i, dummy.matrix);
      col.setHex(palette[Math.floor(Math.random() * palette.length)]);
      col.multiplyScalar(0.6 + Math.random() * 0.5);
      this.crowd.setColorAt(i, col);
    }
    this.crowd.instanceMatrix.needsUpdate = true;
    if (this.crowd.instanceColor) this.crowd.instanceColor.needsUpdate = true;
    scene.add(this.crowd);

    // floating rocks outside
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * TAU;
      const r = 17 + Math.random() * 12;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + Math.random() * 1.4, 0), rockMat);
      rock.position.set(Math.cos(a) * r, -6 + Math.random() * 12, Math.sin(a) * r);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      scene.add(rock);
    }

    this.battleMotes = this.makeMotes(140, 12, 8, 0xffc9a0, 0.1);
    scene.add(this.battleMotes);

    this.battleDynamic = new THREE.Group();
    scene.add(this.battleDynamic);
    this.battleFxGroup = new THREE.Group();
    scene.add(this.battleFxGroup);

    this.battleScene = scene;
    this.battleCamBase = new THREE.Vector3(0, 6.2, 13.2);
    this.battleCamLook = new THREE.Vector3(0, 2.1, 0);
  }

  setBattlePalette(arena, enemyColor) {
    const accent = arena ? 0xffd27a : 0x6ff2e4;
    const rune = arena ? 0xff5f6d : 0x8f7aff;
    if (this.battleRing) this.battleRing.material.color.setHex(accent);
    if (this.battleRune) this.battleRune.material.color.setHex(rune);
    if (this.battleScene) this.battleScene.fog.color.setHex(arena ? 0x120b18 : 0x080b18);
    if (this.pillarCrystals) {
      for (const c of this.pillarCrystals) {
        c.material.color.setHex(arena ? 0xffd27a : (Math.random() > 0.5 ? 0x8f7aff : 0x6ff2e4));
        c.material.emissive.copy(c.material.color);
      }
    }
  }

  startBattle(playerEl, enemyEl, opts = {}) {
    this.clearBattle();
    this.setMode('battle');
    this.setBattlePalette(!!opts.arena, enemyEl.color);
    this.battleIntro = 1;
    this.shake = 0;

    const p = this.makeAvatar(playerEl, { scale: 1.5, side: 'player' });
    p.position.set(-4.35, 2.05, 0);
    p.userData.baseX = -4.35;
    p.userData.baseY = 2.05;
    p.userData.dir = 1;
    p.userData.castT = 0;
    p.userData.hitT = 0;
    this.battleDynamic.add(p);
    this.fighters.player = p;

    const e = this.makeAvatar(enemyEl, { scale: 1.5, side: 'enemy' });
    e.position.set(4.35, 2.05, 0);
    e.userData.baseX = 4.35;
    e.userData.baseY = 2.05;
    e.userData.dir = -1;
    e.userData.castT = 0;
    e.userData.hitT = 0;
    this.battleDynamic.add(e);
    this.fighters.enemy = e;

    // ground glow discs under fighters
    for (const [x, color] of [[-4.35, playerEl.color], [4.35, enemyEl.color]]) {
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(2.2, 40),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(x, 0.32, 0);
      this.battleDynamic.add(disc);
    }

    this.burst(this.battleScene, new THREE.Vector3(-4.35, 2.0, 0), playerEl.color, 22, 3.2, 0.12);
    this.burst(this.battleScene, new THREE.Vector3(4.35, 2.0, 0), enemyEl.color, 22, 3.2, 0.12);
  }

  clearBattle() {
    for (const t of this.timers) clearTimeout(t.id);
    this.timers = [];
    this.projectiles.forEach(p => { p.mesh.parent?.remove(p.mesh); p.mesh.geometry?.dispose(); p.mesh.material?.dispose(); });
    this.projectiles = [];
    this.effects.forEach(e => { e.obj.parent?.remove(e.obj); e.obj.geometry?.dispose?.(); e.obj.material?.dispose?.(); });
    this.effects = [];
    if (this.battleDynamic) {
      while (this.battleDynamic.children.length) {
        const child = this.battleDynamic.children.pop();
        this.disposeTree(child);
      }
    }
    // remove battle hit targets except hotspots
    this.hitTargets = this.hitTargets.filter(t => !t.userData.battleSide);
    this.fighters = {};
    this.shake = 0;
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'hub') {
      this.orbit.lastInteraction = performance.now();
      this.setLabelsVisible(true);
    } else {
      this.setLabelsVisible(false);
    }
  }

  /* ================================================================ */
  /*  COMBAT FX                                                        */
  /* ================================================================ */
  fighterPos(side) {
    const f = this.fighters[side];
    if (!f) return new THREE.Vector3();
    return new THREE.Vector3(f.position.x, f.position.y + 0.2, f.position.z);
  }

  playTelegraph(side) {
    const f = this.fighters[side];
    if (!f) return;
    f.userData.tele = true;
    f.userData.teleRing.visible = true;
  }

  clearTelegraph(side) {
    const f = this.fighters[side];
    if (!f) return;
    f.userData.tele = false;
    f.userData.teleRing.visible = false;
  }

  playCast(side, ability, onImpact) {
    const f = this.fighters[side];
    if (!f) { onImpact?.(); return; }
    const targetSide = side === 'player' ? 'enemy' : 'player';
    const target = this.fighters[targetSide];
    f.userData.castT = 0.5;
    this.clearTelegraph(side);

    const utility = ['shield', 'heal', 'buff', 'haste', 'sanctuary'].includes(ability.kind);
    const color = new THREE.Color(f.userData.coreMat.color);
    if (utility) {
      this.schedule(140, () => {
        const pos = this.fighterPos(side);
        this.burst(this.battleScene, pos, '#' + color.getHexString(), 30, 3.4, 0.13);
        this.shockwave(this.battleScene, new THREE.Vector3(f.position.x, 0.34, 0), '#' + color.getHexString(), 3.4);
        onImpact?.();
      });
      return;
    }

    this.schedule(190, () => {
      if (!this.fighters[side] || !target) { onImpact?.(); return; }
      const from = this.fighterPos(side);
      const to = this.fighterPos(targetSide);
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(1.8, 1.8, 1);
      mesh.add(glow);
      mesh.position.copy(from);
      this.battleScene.add(mesh);
      this.projectiles.push({ mesh, from, to, t: 0, dur: 0.36, color, onImpact });
    });
  }

  schedule(ms, fn) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter(t => t.id !== id);
      if (this.mode === 'battle') fn();
    }, ms);
    this.timers.push({ id, fn });
  }

  playHit(side, amount, kind = 'hit') {
    const f = this.fighters[side];
    if (!f) return;
    f.userData.hitT = 0.32;
    const pos = this.fighterPos(side);
    const color = kind === 'heal' ? '#7dffb0' : kind === 'shield' ? '#8fe8ff' : '#ff8a7a';
    this.burst(this.battleScene, pos, color, kind === 'heal' ? 18 : 28, kind === 'heal' ? 2.6 : 4.2, 0.12);
    this.shake = Math.min(0.55, this.shake + (kind === 'hit' ? 0.22 : 0.08));
  }

  playEnemyCast(side, ability, onImpact) {
    this.playCast(side, ability, onImpact);
  }

  finishBattle(win, side = 'player') {
    const f = this.fighters[side] || this.fighters.player;
    if (!f) return;
    const color = win ? '#ffd27a' : '#ff6b7a';
    this.burst(this.battleScene, this.fighterPos(side), color, 70, 7, 0.18);
    this.shockwave(this.battleScene, new THREE.Vector3(f.position.x, 0.34, 0), color, 6);
    this.shake = 0.5;
  }

  burst(scene, pos, color, count = 26, speed = 4, size = 0.11) {
    const positions = new Float32Array(count * 3);
    const vel = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.3;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      const s = speed * (0.35 + Math.random() * 0.9);
      vel.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * s,
        Math.abs(Math.cos(phi)) * s * 0.9 + 0.8,
        Math.sin(phi) * Math.sin(theta) * s
      ));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(color), size, transparent: true, opacity: 1,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    points.position.copy(pos);
    scene.add(points);
    this.effects.push({ type: 'points', obj: points, vel, life: 0, max: 0.85 });
  }

  shockwave(scene, pos, color, maxScale = 5) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(pos);
    scene.add(mesh);
    this.effects.push({ type: 'ring', obj: mesh, life: 0, max: 0.7, maxScale });
  }

  /* ================================================================ */
  /*  PROJECT / PICK                                                   */
  /* ================================================================ */
  project(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      behind: v.z > 1,
    };
  }

  fighterScreen(side) {
    const f = this.fighters[side];
    if (!f) return null;
    return this.project(new THREE.Vector3(f.position.x, f.position.y + 0.9, f.position.z));
  }

  pick(clientX, clientY) {
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitTargets, false);
    for (const h of hits) {
      if (h.object.userData.hotspot) return h.object.userData.hotspot;
      if (h.object.userData.battleSide) return h.object.userData.battleSide;
    }
    return null;
  }

  /* ================================================================ */
  /*  INPUT                                                            */
  /* ================================================================ */
  onPointerDown(e) {
    if (this.mode !== 'hub') return;
    this.orbit.dragging = true;
    this.orbit.moved = 0;
    this.orbit.startX = e.clientX;
    this.orbit.startY = e.clientY;
    this.orbit.lastX = e.clientX;
    this.orbit.lastY = e.clientY;
    this.orbit.auto = false;
    this.orbit.lastInteraction = performance.now();
    this.canvas.setPointerCapture?.(e.pointerId);
  }

  onPointerMove(e) {
    if (this.mode !== 'hub' || !this.orbit.dragging) return;
    const dx = e.clientX - this.orbit.lastX;
    const dy = e.clientY - this.orbit.lastY;
    this.orbit.lastX = e.clientX;
    this.orbit.lastY = e.clientY;
    this.orbit.moved += Math.abs(dx) + Math.abs(dy);
    this.orbit.theta -= dx * 0.0052;
    this.orbit.phi = clamp(this.orbit.phi - dy * 0.0042, 0.52, 1.42);
    this.orbit.lastInteraction = performance.now();
  }

  onPointerUp(e) {
    if (this.mode !== 'hub' || !this.orbit.dragging) return;
    this.orbit.dragging = false;
    const dist = Math.hypot(e.clientX - (this.orbit.startX || 0), e.clientY - (this.orbit.startY || 0));
    this.orbit.auto = false;
    if (dist < 6) {
      const id = this.pick(e.clientX, e.clientY);
      if (id) this.onHotspot?.(id);
    }
    this.orbit.lastInteraction = performance.now();
  }

  onWheel(e) {
    if (this.mode !== 'hub') return;
    e.preventDefault();
    this.orbit.radius = clamp(this.orbit.radius + e.deltaY * 0.02, 16, 38);
    this.orbit.auto = false;
    this.orbit.lastInteraction = performance.now();
  }

  /* ================================================================ */
  /*  UPDATE / RENDER                                                  */
  /* ================================================================ */
  update(dt) {
    this.time += dt;
    const t = this.time;

    if (this.mode === 'hub') {
      if (!this.orbit.dragging && performance.now() - this.orbit.lastInteraction > 4500) this.orbit.auto = true;
      if (this.orbit.auto && !this.orbit.dragging) this.orbit.theta += dt * 0.035;
      const o = this.orbit;
      const sp = Math.sin(o.phi);
      this.camera.position.set(
        o.target.x + o.radius * sp * Math.sin(o.theta),
        o.target.y + o.radius * Math.cos(o.phi),
        o.target.z + o.radius * sp * Math.cos(o.theta)
      );
      this.camera.lookAt(o.target);
      this.camera.updateMatrixWorld();

      // hub animation
      if (this.activeAvatar) {
        const a = this.activeAvatar;
        a.position.y = Math.sin(t * 1.4) * 0.16;
        a.rotation.y += dt * 0.3;
        const d = a.userData;
        d.core.rotation.y += dt * 0.7;
        d.core.rotation.x += dt * 0.25;
        d.shell.rotation.y -= dt * 0.4;
        d.shell.rotation.z += dt * 0.15;
        d.ringA.rotation.z += dt * 0.5;
        d.ringB.rotation.y += dt * 0.4;
        d.crown.rotation.y += dt * 1.4;
        d.crown.position.y = 1.85 + Math.sin(t * 2.2) * 0.1;
        d.shards.forEach((s, i) => {
          const ang = t * 0.9 + s.phase;
          s.mesh.position.set(Math.cos(ang) * s.radius, s.y + Math.sin(t * 1.7 + i) * 0.18, Math.sin(ang) * s.radius);
          s.mesh.rotation.y += dt * 1.5;
        });
      }
      this.ownedOrbit.rotation.y += dt * 0.18;
      const items = this.ownedOrbit.userData.items || [];
      items.forEach((it, i) => {
        const ang = it.phase + t * 0.2;
        it.mesh.position.set(Math.cos(ang) * it.radius, it.y + Math.sin(t * 1.1 + i) * 0.35, Math.sin(ang) * it.radius);
        it.mesh.rotation.y += dt * 0.8;
      });
      if (this.hubRune) this.hubRune.rotation.z += dt * 0.12;
      if (this.daisRing) this.daisRing.rotation.z -= dt * 0.3;
      if (this.hub) {
        this.hub.rimGlow.material.opacity = 0.6 + Math.sin(t * 1.3) * 0.14;
        this.hub.centerLight.intensity = 28 + Math.sin(t * 2.1) * 5;
      }
      if (this.hubMotes) { this.hubMotes.rotation.y += dt * 0.02; this.hubMotes.position.y = 0.4 + Math.sin(t * 0.4) * 0.5; }
      if (this.hubMotes2) { this.hubMotes2.rotation.y -= dt * 0.03; this.hubMotes2.position.y = 1.0 + Math.sin(t * 0.5 + 1) * 0.7; }
      this.debris.forEach(r => {
        r.position.y = r.userData.baseY + Math.sin(t * 0.5 + r.userData.phase) * 0.4;
        r.rotation.y += dt * r.userData.spin;
        r.rotation.x += dt * r.userData.spin * 0.4;
      });
      this.hotspots.forEach((hs, i) => {
        const anim = hs.anim;
        for (const s of anim.spins) {
          if (s.y) s.obj.rotation.y += dt * s.y;
          if (s.x) s.obj.rotation.x += dt * s.x;
          if (s.z) s.obj.rotation.z += dt * s.z;
        }
        for (const o of anim.orbiters) {
          const ang = t * o.speed + o.phase;
          o.obj.position.set(Math.cos(ang) * o.r, o.y + (o.vertical ? Math.sin(t * 1.6 + o.phase) * o.vertical : 0), Math.sin(ang) * o.r);
          o.obj.rotation.y += dt * 1.2;
        }
        for (const b of anim.bob) b.obj.position.y = b.baseY + Math.sin(t * b.speed + i) * b.amp;
      });
      this.updateLabels();
    } else {
      // battle camera
      this.battleIntro = Math.max(0, this.battleIntro - dt * 0.9);
      const intro = easeOut(1 - this.battleIntro);
      const far = new THREE.Vector3(0, 9.2, 19.5);
      const base = this.battleCamBase.clone();
      const pos = far.lerp(base, intro);
      this.shake = Math.max(0, this.shake - dt * 1.6);
      const s = this.shake * this.shake;
      this.camera.position.set(pos.x + (Math.random() - 0.5) * s, pos.y + (Math.random() - 0.5) * s, pos.z + (Math.random() - 0.5) * s);
      this.camera.lookAt(this.battleCamLook);
      this.camera.updateMatrixWorld();

      if (this.battleRing) this.battleRing.material.opacity = 0.6 + Math.sin(t * 2) * 0.18;
      if (this.battleRune) this.battleRune.rotation.z += dt * 0.08;
      if (this.battleMotes) { this.battleMotes.rotation.y += dt * 0.04; }
      if (this.pillarCrystals) {
        for (const c of this.pillarCrystals) {
          c.rotation.y += dt * 1.2;
          c.position.y = 3.6 + Math.sin(t * 1.4 + c.userData.phase) * 0.12;
        }
      }
      // crowd bob
      if (this.crowd) {
        const dummy = new THREE.Object3D();
        this.crowdData.forEach((c, i) => {
          dummy.position.set(c.pos.x, c.pos.y + Math.sin(t * c.speed + c.phase) * 0.14, c.pos.z);
          dummy.rotation.set(0, t * 0.2 + c.phase, 0);
          dummy.scale.setScalar(0.75 + Math.sin(t * c.speed + c.phase) * 0.1);
          dummy.updateMatrix();
          this.crowd.setMatrixAt(i, dummy.matrix);
        });
        this.crowd.instanceMatrix.needsUpdate = true;
      }
      // fighters
      for (const side of ['player', 'enemy']) {
        const f = this.fighters[side];
        if (!f) continue;
        const d = f.userData;
        const bob = Math.sin(t * 1.8 + d.phase) * 0.14;
        f.position.y = d.baseY + bob;
        f.rotation.y += dt * 0.25;
        if (d.castT > 0) {
          d.castT = Math.max(0, d.castT - dt);
          const k = Math.sin((1 - d.castT / 0.5) * Math.PI);
          f.position.x = d.baseX + d.dir * k * 1.25;
        } else {
          f.position.x = lerp(f.position.x, d.baseX, Math.min(1, dt * 9));
        }
        if (d.hitT > 0) {
          d.hitT = Math.max(0, d.hitT - dt);
          const flash = 1.15 + d.hitT * 6;
          d.coreMat.emissiveIntensity = flash;
          d.coreMat.color.lerp(new THREE.Color('#ffffff'), d.hitT * 0.8);
        } else {
          d.coreMat.emissiveIntensity = 1.15;
          d.coreMat.color.lerp(d.coreMat.userData.baseColor || d.coreMat.color, Math.min(1, dt * 6));
        }
        d.core.rotation.y += dt * 0.9;
        d.core.rotation.x += dt * 0.35;
        d.shell.rotation.y -= dt * 0.5;
        d.ringA.rotation.z += dt * 0.8;
        d.ringB.rotation.y += dt * 0.7;
        d.crown.rotation.y += dt * 2;
        d.crown.position.y = 1.85 + Math.sin(t * 2.4) * 0.1;
        d.shards.forEach((s, i) => {
          const ang = t * 1.1 + s.phase;
          s.mesh.position.set(Math.cos(ang) * s.radius, s.y + Math.sin(t * 1.9 + i) * 0.2, Math.sin(ang) * s.radius);
          s.mesh.rotation.y += dt * 2;
        });
        if (d.tele) {
          d.teleRing.visible = true;
          const p = 1 + Math.sin(t * 9) * 0.12;
          d.teleRing.scale.setScalar(p);
          d.teleRing.material.opacity = 0.5 + Math.sin(t * 9) * 0.3;
        }
      }
    }

    // projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt;
      const k = clamp(p.t / p.dur, 0, 1);
      const pos = new THREE.Vector3().lerpVectors(p.from, p.to, k);
      pos.y += Math.sin(k * Math.PI) * 1.1;
      p.mesh.position.copy(pos);
      p.mesh.rotation.y += dt * 8;
      p.mesh.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.6);
      if (k >= 1) {
        this.burst(this.battleScene, p.to, '#' + p.color.getHexString(), 22, 3.2, 0.1);
        p.mesh.parent?.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.projectiles.splice(i, 1);
        p.onImpact?.();
      }
    }

    // effects
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      e.life += dt;
      const k = clamp(e.life / e.max, 0, 1);
      if (e.type === 'points') {
        const pos = e.obj.geometry.attributes.position;
        for (let j = 0; j < e.vel.length; j++) {
          const v = e.vel[j];
          pos.array[j * 3] += v.x * dt;
          pos.array[j * 3 + 1] += v.y * dt;
          pos.array[j * 3 + 2] += v.z * dt;
          v.multiplyScalar(0.985);
          v.y -= 2.4 * dt;
        }
        pos.needsUpdate = true;
        e.obj.material.opacity = 1 - k;
        e.obj.material.size = 0.11 * (1 - k * 0.5);
      } else if (e.type === 'ring') {
        const sc = 1 + easeOut(k) * e.maxScale;
        e.obj.scale.setScalar(sc);
        e.obj.material.opacity = 0.8 * (1 - k);
      }
      if (k >= 1) {
        e.obj.parent?.remove(e.obj);
        e.obj.geometry?.dispose?.();
        e.obj.material?.dispose?.();
        this.effects.splice(i, 1);
      }
    }
  }

  render() {
    const scene = this.mode === 'hub' ? this.hub.scene : this.battleScene;
    this.renderer.render(scene, this.camera);
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
  }

  disposeTree(obj) {
    obj.traverse?.(child => {
      if (child.geometry) child.geometry.dispose?.();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose?.());
        else child.material.dispose?.();
      }
    });
  }
}
