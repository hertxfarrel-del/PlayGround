// ELEMENTAL REALM — static game data: schools, elements, fusion recipes

export const CAPACITY = 350;

/* ------------------------------------------------------------------ */
/*  Schools (combat archetypes)                                        */
/* ------------------------------------------------------------------ */
export const SCHOOLS = {
  fire: {
    name: 'Flame', color: '#ff6a35', color2: '#ffd166', glyph: '▲', affinity: 'fire', hp: 86, power: 12.2,
    abilities: [
      { name: 'Ember Dart', desc: 'Quick burst of flame.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Blaze Lance', desc: 'Heavy piercing fire.', mult: 2.0, cd: 4.4, kind: 'attack' },
      { name: 'Flame Guard', desc: 'Wrap yourself in a shield.', mult: 0, cd: 9, kind: 'shield', value: 0.32 },
    ],
  },
  water: {
    name: 'Tide', color: '#3aa8ff', color2: '#9be7ff', glyph: '≈', affinity: 'water', hp: 90, power: 11.2,
    abilities: [
      { name: 'Ripple Strike', desc: 'A lashing whip of water.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Tidal Crush', desc: 'A crushing wave crashes down.', mult: 1.9, cd: 4.2, kind: 'attack' },
      { name: 'Spring of Renewal', desc: 'Restore 24% of your health.', mult: 0, cd: 9, kind: 'heal', value: 0.24 },
    ],
  },
  plant: {
    name: 'Bloom', color: '#4fd67a', color2: '#d8ff8a', glyph: '❦', affinity: 'plant', hp: 92, power: 10.8,
    abilities: [
      { name: 'Thorn Lash', desc: 'A whip of barbed vines.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Strangling Vine', desc: 'Deals damage and roots the foe.', mult: 1.55, cd: 5.2, kind: 'stun', value: 1.15 },
      { name: 'Photosynthesis', desc: 'Absorb sunlight to heal 22%.', mult: 0, cd: 8.5, kind: 'heal', value: 0.22 },
    ],
  },
  earth: {
    name: 'Terra', color: '#c88a4a', color2: '#ffe0a8', glyph: '◆', affinity: 'earth', hp: 100, power: 11.0,
    abilities: [
      { name: 'Stone Fist', desc: 'A steady punch of solid rock.', mult: 1.0, cd: 1.2, kind: 'attack' },
      { name: 'Boulder Slam', desc: 'Drop a meteor-sized boulder.', mult: 2.1, cd: 4.9, kind: 'attack' },
      { name: 'Bulwark', desc: 'Raise a stone shield.', mult: 0, cd: 10, kind: 'shield', value: 0.36 },
    ],
  },
  air: {
    name: 'Gale', color: '#7fe8d8', color2: '#d6fff8', glyph: '≋', affinity: 'air', hp: 82, power: 11.4,
    abilities: [
      { name: 'Gust Slash', desc: 'A razor-thin blade of wind.', mult: 1.0, cd: 0.95, kind: 'attack' },
      { name: 'Razor Wind', desc: 'A flurry of cutting gusts.', mult: 1.7, cd: 3.4, kind: 'attack' },
      { name: 'Tailwind', desc: 'Shield yourself and hasten your casts.', mult: 0, cd: 9, kind: 'haste', value: 0.18, dur: 4 },
    ],
  },
  energy: {
    name: 'Voltaic', color: '#ffe14d', color2: '#a7f3ff', glyph: '⚡', affinity: 'energy', hp: 84, power: 12.6,
    abilities: [
      { name: 'Spark Bolt', desc: 'A crackling bolt of current.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Chain Lightning', desc: 'Arc lightning through the foe.', mult: 1.8, cd: 3.7, kind: 'attack' },
      { name: 'Overcharge', desc: 'Next 2 attacks deal +55% damage.', mult: 0, cd: 8.5, kind: 'buff', value: 0.55, dur: 6 },
    ],
  },
  light: {
    name: 'Radiance', color: '#ffeaa0', color2: '#ffffff', glyph: '✦', affinity: 'light', hp: 88, power: 11.6,
    abilities: [
      { name: 'Light Ray', desc: 'A focused beam of daylight.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Solar Judgment', desc: 'Call down a pillar of sunfire.', mult: 2.0, cd: 4.6, kind: 'attack' },
      { name: 'Sanctuary', desc: 'Heal 16% and shield 16%.', mult: 0, cd: 10, kind: 'sanctuary', value: 0.16 },
    ],
  },
  dark: {
    name: 'Umbra', color: '#9a6bff', color2: '#ff7ad9', glyph: '☾', affinity: 'dark', hp: 86, power: 12.0,
    abilities: [
      { name: 'Shadow Cut', desc: 'A silent slash from the dark.', mult: 1.0, cd: 1.05, kind: 'attack' },
      { name: 'Nightfall', desc: 'Engulf the foe in living shadow.', mult: 1.85, cd: 4.0, kind: 'attack' },
      { name: 'Drain', desc: 'Deal damage and heal for 65% of it.', mult: 1.1, cd: 6.5, kind: 'drain', value: 0.65 },
    ],
  },
  life: {
    name: 'Vitality', color: '#7dffb0', color2: '#ffe98a', glyph: '✚', affinity: 'life', hp: 96, power: 10.6,
    abilities: [
      { name: 'Life Tap', desc: 'A pulse of living energy.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Bloom Burst', desc: 'An explosion of vitality.', mult: 1.7, cd: 4.0, kind: 'attack' },
      { name: 'Renewal', desc: 'Restore 30% of your health.', mult: 0, cd: 10, kind: 'heal', value: 0.30 },
    ],
  },
  strength: {
    name: 'Might', color: '#ff7b54', color2: '#ffd08a', glyph: '✖', affinity: 'strength', hp: 98, power: 12.8,
    abilities: [
      { name: 'Heavy Blow', desc: 'A crushing physical strike.', mult: 1.05, cd: 1.25, kind: 'attack' },
      { name: 'Crushing Impact', desc: 'A seismic smash.', mult: 2.2, cd: 5.0, kind: 'attack' },
      { name: 'Battle Cry', desc: '+38% damage for 5 seconds.', mult: 0, cd: 9, kind: 'buff', value: 0.38, dur: 5 },
    ],
  },
  sound: {
    name: 'Sonic', color: '#66e6ff', color2: '#ff9ff3', glyph: '♪', affinity: 'sound', hp: 84, power: 11.8,
    abilities: [
      { name: 'Sonic Ping', desc: 'A piercing pulse of sound.', mult: 0.95, cd: 0.95, kind: 'attack' },
      { name: 'Resonance Wave', desc: 'An echoing concussive wave.', mult: 1.75, cd: 3.6, kind: 'attack' },
      { name: 'Dissonance', desc: 'Stun the foe with a jarring chord.', mult: 0.6, cd: 8, kind: 'stun', value: 1.4 },
    ],
  },
  death: {
    name: 'Entropy', color: '#b28dff', color2: '#7fffd4', glyph: '☠', affinity: 'death', hp: 88, power: 12.4,
    abilities: [
      { name: 'Grave Touch', desc: 'A chilling touch of decay.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Soul Reap', desc: 'Sever a piece of the foe\'s soul.', mult: 1.95, cd: 4.4, kind: 'attack' },
      { name: 'Wither', desc: 'Weaken the foe\'s attacks for 5s.', mult: 0.8, cd: 7.5, kind: 'debuff', value: 0.28, dur: 5 },
    ],
  },
  /* ---- unique schools ---- */
  metal: {
    name: 'Alloy', color: '#c9d6e8', color2: '#8fb3ff', glyph: '⬢', affinity: 'earth', hp: 98, power: 12.0,
    abilities: [
      { name: 'Iron Jab', desc: 'A piston-fast steel punch.', mult: 1.0, cd: 1.2, kind: 'attack' },
      { name: 'Steel Edge', desc: 'A crescent blade of chrome.', mult: 1.95, cd: 4.5, kind: 'attack' },
      { name: 'Chrome Plating', desc: 'Plating absorbs incoming damage.', mult: 0, cd: 9.5, kind: 'shield', value: 0.34 },
    ],
  },
  force: {
    name: 'Force', color: '#ff8a5b', color2: '#ffe66d', glyph: '✹', affinity: 'strength', hp: 94, power: 13.2,
    abilities: [
      { name: 'Force Punch', desc: 'A concentrated shockwave.', mult: 1.05, cd: 1.2, kind: 'attack' },
      { name: 'Kinetic Blast', desc: 'Unleash raw momentum.', mult: 2.1, cd: 4.8, kind: 'attack' },
      { name: 'Overdrive', desc: '+40% damage for 5 seconds.', mult: 0, cd: 9, kind: 'buff', value: 0.4, dur: 5 },
    ],
  },
  psyche: {
    name: 'Psyche', color: '#ff7ad9', color2: '#9ad0ff', glyph: '◉', affinity: 'dark', hp: 84, power: 12.8,
    abilities: [
      { name: 'Mind Pierce', desc: 'A lancing thought.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Psychic Crush', desc: 'Crush the foe\'s will.', mult: 1.9, cd: 4.1, kind: 'attack' },
      { name: 'Cloak', desc: 'Veil yourself: shield and haste.', mult: 0, cd: 9.5, kind: 'haste', value: 0.26, dur: 4 },
    ],
  },
  terror: {
    name: 'Terror', color: '#7a5cff', color2: '#ff5c8a', glyph: '☿', affinity: 'dark', hp: 86, power: 12.6,
    abilities: [
      { name: 'Dread Bolt', desc: 'A shard of pure fear.', mult: 1.0, cd: 1.05, kind: 'attack' },
      { name: 'Night Terror', desc: 'Tear at the foe\'s sanity.', mult: 1.95, cd: 4.3, kind: 'attack' },
      { name: 'Sleep Paralysis', desc: 'Freeze the foe in place.', mult: 0.5, cd: 8.5, kind: 'stun', value: 1.6 },
    ],
  },
  oxy: {
    name: 'Oxy', color: '#8ff0ff', color2: '#d8fbff', glyph: '○', affinity: 'air', hp: 86, power: 11.8,
    abilities: [
      { name: 'Oxygen Slash', desc: 'A blade of compressed air.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Pressure Drop', desc: 'Crush the foe under atmosphere.', mult: 1.8, cd: 3.8, kind: 'attack' },
      { name: 'Second Wind', desc: 'Draw a deep breath: heal 26%.', mult: 0, cd: 9, kind: 'heal', value: 0.26 },
    ],
  },
  chaos: {
    name: 'Chaos', color: '#ff5f6d', color2: '#ffc371', glyph: '✺', affinity: 'energy', hp: 88, power: 13.0,
    abilities: [
      { name: 'Wild Bolt', desc: 'Unstable damage: 0.7x to 1.5x.', mult: 1.0, cd: 0.95, kind: 'wild' },
      { name: 'Reality Tear', desc: 'Rip a seam in the world.', mult: 2.05, cd: 4.6, kind: 'attack' },
      { name: 'Twist of Fate', desc: 'Gain a shield and hasten casts.', mult: 0, cd: 9, kind: 'haste', value: 0.28, dur: 4 },
    ],
  },
  reaper: {
    name: 'Reaper', color: '#c4a0ff', color2: '#6dffcf', glyph: '⚰', affinity: 'death', hp: 88, power: 13.0,
    abilities: [
      { name: 'Reaper\'s Cut', desc: 'Sweep of the spectral scythe.', mult: 1.05, cd: 1.15, kind: 'attack' },
      { name: 'Soul Harvest', desc: 'Reap damage and heal 60% of it.', mult: 1.85, cd: 4.6, kind: 'drain', value: 0.6 },
      { name: 'Grave Veil', desc: 'Shroud yourself from harm.', mult: 0, cd: 9.5, kind: 'shield', value: 0.34 },
    ],
  },
  tech: {
    name: 'Tech', color: '#5ffbf1', color2: '#7aa7ff', glyph: '⌬', affinity: 'energy', hp: 90, power: 12.2,
    abilities: [
      { name: 'Pulse Shot', desc: 'A precise plasma round.', mult: 1.0, cd: 1.05, kind: 'attack' },
      { name: 'Laser Array', desc: 'Sweep the field with beams.', mult: 1.95, cd: 4.3, kind: 'attack' },
      { name: 'Shield Matrix', desc: 'Deploy a hard-light barrier.', mult: 0, cd: 9.5, kind: 'shield', value: 0.36 },
    ],
  },
  /* ---- magical / legendary / transcendental schools ---- */
  arcane: {
    name: 'Arcane', color: '#a56bff', color2: '#ff9ff3', glyph: '✧', affinity: 'energy', hp: 88, power: 13.2,
    abilities: [
      { name: 'Arcane Spark', desc: 'A dart of raw magic.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Prismatic Hex', desc: 'Blast and weaken the foe for 5s.', mult: 1.65, cd: 4.2, kind: 'debuff', value: 0.25, dur: 5 },
      { name: 'Mana Ward', desc: 'Weave a barrier of pure magic.', mult: 0, cd: 9, kind: 'shield', value: 0.34 },
    ],
  },
  fae: {
    name: 'Fae', color: '#ff9ad5', color2: '#fff0b8', glyph: '❀', affinity: 'light', hp: 86, power: 11.8,
    abilities: [
      { name: 'Pixie Spark', desc: 'A flurry of enchanted light.', mult: 1.0, cd: 1.05, kind: 'attack' },
      { name: 'Enchanted Dust', desc: 'Dazzle the foe and stun them.', mult: 1.0, cd: 6, kind: 'stun', value: 1.1 },
      { name: 'Fae Blessing', desc: 'Restore 24% of your health.', mult: 0, cd: 9, kind: 'heal', value: 0.24 },
    ],
  },
  swarm: {
    name: 'Swarm', color: '#b6d94c', color2: '#5a3b2e', glyph: '⁂', affinity: 'plant', hp: 88, power: 12.0,
    abilities: [
      { name: 'Mandible Bite', desc: 'A fast, vicious chomp.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Venom Spray', desc: 'Corrode and weaken the foe.', mult: 0.95, cd: 5.5, kind: 'debuff', value: 0.3, dur: 5 },
      { name: 'Chitin Guard', desc: 'Harden your shell into a shield.', mult: 0, cd: 9.5, kind: 'shield', value: 0.34 },
    ],
  },
  gravity: {
    name: 'Gravity', color: '#6c7bff', color2: '#c7d2ff', glyph: '◈', affinity: 'earth', hp: 100, power: 13.0,
    abilities: [
      { name: 'Gravity Fist', desc: 'A crushing downward blow.', mult: 1.05, cd: 1.2, kind: 'attack' },
      { name: 'Collapse', desc: 'Implode the space around the foe.', mult: 2.1, cd: 4.8, kind: 'attack' },
      { name: 'Gravity Well', desc: 'Pin the foe under crushing weight.', mult: 1.0, cd: 6.5, kind: 'stun', value: 1.15 },
    ],
  },
  chrono: {
    name: 'Chrono', color: '#57e6c9', color2: '#fff2a8', glyph: '⧗', affinity: 'light', hp: 86, power: 12.4,
    abilities: [
      { name: 'Temporal Slash', desc: 'Strike between one instant and the next.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Chrono Strike', desc: 'A blow that lands before it is thrown.', mult: 1.9, cd: 4.2, kind: 'attack' },
      { name: 'Time Warp', desc: 'Shield yourself and hasten casts for 4s.', mult: 0, cd: 9, kind: 'haste', value: 0.22, dur: 4 },
    ],
  },
  cosmic: {
    name: 'Cosmos', color: '#7d5cff', color2: '#8ff0ff', glyph: '✵', affinity: 'air', hp: 90, power: 12.8,
    abilities: [
      { name: 'Star Shard', desc: 'A splinter of distant starlight.', mult: 1.0, cd: 1.0, kind: 'attack' },
      { name: 'Dimensional Rift', desc: 'Tear open a fold in space.', mult: 2.0, cd: 4.3, kind: 'attack' },
      { name: 'Warp Step', desc: 'Slip sideways in space: shield and haste.', mult: 0, cd: 9.5, kind: 'haste', value: 0.25, dur: 4 },
    ],
  },
  origin: {
    name: 'Origin', color: '#ffe9a8', color2: '#8fffc4', glyph: '☼', affinity: 'life', hp: 98, power: 13.6,
    abilities: [
      { name: 'Spark of Being', desc: 'Ignite the first flicker of existence.', mult: 1.05, cd: 1.1, kind: 'attack' },
      { name: 'Shaping Word', desc: 'Speak a new law into the world.', mult: 2.15, cd: 4.8, kind: 'attack' },
      { name: 'Genesis', desc: 'Heal 20% and shield 20%.', mult: 0, cd: 10, kind: 'sanctuary', value: 0.2 },
    ],
  },
  ruin: {
    name: 'Ruin', color: '#ff4d6d', color2: '#2b1b3d', glyph: '☄', affinity: 'death', hp: 92, power: 14.2,
    abilities: [
      { name: 'Oblivion Strike', desc: 'A blow that erases what it touches.', mult: 1.05, cd: 1.15, kind: 'attack' },
      { name: 'Ruinous Blast', desc: 'Unmake a portion of the battlefield.', mult: 2.25, cd: 5.0, kind: 'attack' },
      { name: 'Entropy Field', desc: 'Weaken the foe\'s attacks for 5s.', mult: 1.2, cd: 7.5, kind: 'debuff', value: 0.3, dur: 5 },
    ],
  },
  equilibrium: {
    name: 'Equilibrium', color: '#f5e6b3', color2: '#9ad0ff', glyph: '☯', affinity: 'light', hp: 96, power: 13.0,
    abilities: [
      { name: 'Balanced Strike', desc: 'A measured blow, perfectly placed.', mult: 1.0, cd: 1.1, kind: 'attack' },
      { name: 'Karmic Reversal', desc: 'Return harm to its source; heal 55%.', mult: 1.7, cd: 4.5, kind: 'drain', value: 0.55 },
      { name: 'Equilibrium', desc: 'Restore 18% health and shield 18%.', mult: 0, cd: 10, kind: 'sanctuary', value: 0.18 },
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Base purchasable elements                                          */
/* ------------------------------------------------------------------ */
const BASE_DEFS = [
  // id, name, tier, essency cost, school, desc
  ['fire', 'Fire', 'starter', 150, 'fire', 'A wild spark of creation. Fire overwhelms Plant, but Water smothers it.'],
  ['water', 'Water', 'starter', 150, 'water', 'Patient, adaptable, unstoppable. Water erodes Earth\'s rivals and douses Fire.'],
  ['plant', 'Plant', 'starter', 150, 'plant', 'Life that takes root. Plant strangles Water and sprouts from the ashes of Fire.'],
  ['earth', 'Earth', 'shop1', 300, 'earth', 'The bones of the world. Earth grounds Energy and shelters all beneath it.'],
  ['air', 'Air', 'shop1', 300, 'air', 'Unbound and everywhere. Air lifts Earth and outpaces the storm.'],
  ['energy', 'Energy', 'shop1', 300, 'energy', 'The pulse of the realm. Energy arcs past Air and scorches all it touches.'],
  ['light', 'Light', 'shop2', 500, 'light', 'A radiant truth. Light burns away the Dark, though the Dark devours it in turn.'],
  ['dark', 'Dark', 'shop2', 500, 'dark', 'The quiet between stars. Dark swallows Light, and fears nothing else.'],
  ['life', 'Life', 'shop2', 500, 'life', 'The first heartbeat. Life blooms against Death and sings over the grave.'],
  ['strength', 'Strength', 'shop3', 700, 'strength', 'The will made iron. Strength shatters Sound and breaks the back of Death.'],
  ['sound', 'Sound', 'shop3', 700, 'sound', 'The world\'s first music. Sound rides past Life and shakes Strength to its core.'],
  ['death', 'Death', 'shop3', 700, 'death', 'The final threshold. Death silences Strength, yet Life forever returns.'],
];

/* Unique elements: 500 essence + 1..9 gems */
const UNIQUE_DEFS = [
  ['metal', 'Metal', 'metal', 2, '#c9d6e8', 'Forged in the heart of a dying star. Metal bends the world into shape.'],
  ['illusion', 'Illusion', 'psyche', 3, '#ff7ad9', 'What is real? Illusion rewrites what your senses swear is true.'],
  ['power', 'Power', 'force', 4, '#ff8a5b', 'Raw, unbound potential. Power turns intent into impact.'],
  ['oxygen', 'Oxygen', 'oxy', 1, '#8ff0ff', 'The breath of the realm. Oxygen is the quiet spark behind every flame.'],
  ['chaos', 'Chaos', 'chaos', 5, '#ff5f6d', 'Every rule has an exception. Chaos is the exception that walks.'],
  ['reaper', 'Reaper', 'reaper', 6, '#c4a0ff', 'The harvest at the end of all things. Reaper collects what is owed.'],
  ['technology', 'Technology', 'tech', 7, '#5ffbf1', 'Ingenuity crystallised. Technology turns the impossible into the next prototype.'],
  ['vision', 'Vision', 'psyche', 8, '#9ad0ff', 'To see every thread. Vision knows the outcome before the first move is made.'],
  ['nightmare', 'Nightmare', 'terror', 9, '#7a5cff', 'The dream that watches back. Nightmare rules the hours before dawn.'],
];

/* Magical elements: 100 gems each */
const MAGIC_DEFS = [
  ['magic', 'Magic', 'arcane', 100, '#a56bff', '#ff9ff3', 'The hidden current beneath reality. Magic bends the impossible into a spoken word.'],
  ['fairy', 'Fairy', 'fae', 100, '#ff9ad5', '#fff0b8', 'A giggle in the twilight garden. Fairy charms the heart and dances on starlight.'],
  ['bug', 'Bug', 'swarm', 100, '#b6d94c', '#5a3b2e', 'Small, countless and relentless. Bug proves that the swarm outlasts the giant.'],
];

/* Legendary elements: 800 Essency each */
const LEGENDARY_DEFS = [
  ['gravity', 'Gravity', 'gravity', 800, '#6c7bff', '#c7d2ff', 'The invisible hand that gathers the stars. Gravity pulls all things toward their center.'],
  ['time', 'Time', 'chrono', 800, '#57e6c9', '#fff2a8', 'The river that only flows forward. Time remembers every beginning and every ending.'],
  ['space', 'Space', 'cosmic', 800, '#7d5cff', '#8ff0ff', 'The endless room between worlds. Space is the canvas on which every star is painted.'],
];

/* Transcendental elements: 1,500 Essency each */
const TRANSCENDENTAL_DEFS = [
  ['creation', 'Creation', 'origin', 1500, '#ffe9a8', '#8fffc4', 'The first word that became a world. Creation turns nothing into everything.'],
  ['destruction', 'Destruction', 'ruin', 1500, '#ff4d6d', '#2b1b3d', 'The final note of every song. Destruction clears the board for what comes next.'],
  ['balance', 'Balance', 'equilibrium', 1500, '#f5e6b3', '#9ad0ff', 'The still point between all extremes. Balance holds creation and destruction in perfect measure.'],
];

/* ------------------------------------------------------------------ */
/*  Fusion recipes (base pairs) — 78                                     */
/* ------------------------------------------------------------------ */
const BASE_FUSIONS = [
  ['fire', 'fire', 'Inferno', 'fire', 'Two flames entwined — an endless, roaring conflagration.'],
  ['fire', 'water', 'Steam', 'water', 'Opposites meet and rise together as scalding vapour.'],
  ['fire', 'plant', 'Emberbloom', 'plant', 'A flower that blossoms in fire and scatters burning seeds.'],
  ['fire', 'earth', 'Magma', 'earth', 'Stone melted to its core, flowing like a river of stars.'],
  ['fire', 'air', 'Wildfire', 'fire', 'Wind-fed flames that dance across the horizon.'],
  ['fire', 'energy', 'Plasma', 'energy', 'Matter stripped to its glowing, electrified essence.'],
  ['fire', 'light', 'Solar Flare', 'light', 'A tongue of the sun itself, blazing with furious brilliance.'],
  ['fire', 'dark', 'Shadowflame', 'dark', 'Fire that gives no warmth and casts no light.'],
  ['fire', 'life', 'Phoenix', 'fire', 'From every ending, a burning rebirth rises on new wings.'],
  ['fire', 'strength', 'Forge', 'strength', 'The hammer, the anvil, and the fire that shapes legends.'],
  ['fire', 'sound', 'Crackle', 'sound', 'A pop, a hiss, a spark — the music of burning embers.'],
  ['fire', 'death', 'Pyre', 'death', 'The last fire, offered up in solemn farewell.'],
  ['water', 'water', 'Tide', 'water', 'The moon\'s pull given form, rising and falling without end.'],
  ['water', 'plant', 'Bloom', 'plant', 'One drop of rain and the whole valley wakes in colour.'],
  ['water', 'earth', 'Mire', 'earth', 'Soft earth that remembers the river and refuses to let go.'],
  ['water', 'air', 'Mist', 'air', 'A veil of droplets drifting between cloud and sea.'],
  ['water', 'energy', 'Hydropower', 'energy', 'The river\'s relentless pull, turned to thrumming current.'],
  ['water', 'light', 'Moonwater', 'water', 'Silver pools that hold the night sky like a mirror.'],
  ['water', 'dark', 'Abyss', 'dark', 'The crushing depth where light goes to disappear.'],
  ['water', 'life', 'Spring', 'life', 'The source from which every living thing drinks.'],
  ['water', 'strength', 'Torrent', 'strength', 'A wall of water with the weight of a mountain behind it.'],
  ['water', 'sound', 'Ripple', 'sound', 'A single pebble, and rings of sound spread across the stillness.'],
  ['water', 'death', 'Brine', 'death', 'Salt and sorrow — the sea that preserves what it takes.'],
  ['plant', 'plant', 'Grove', 'plant', 'A hush of leaves, a canopy of green, a world in miniature.'],
  ['plant', 'earth', 'Root', 'earth', 'The patient grip beneath the soil that holds the forest upright.'],
  ['plant', 'air', 'Pollen', 'air', 'Golden dust that rides the breeze and wakes the meadow.'],
  ['plant', 'energy', 'Verdance', 'plant', 'The spark of growth — every seed a tiny power plant.'],
  ['plant', 'light', 'Radiant Bloom', 'light', 'Petals that capture dawn and glow from within.'],
  ['plant', 'dark', 'Nightshade', 'dark', 'Beautiful, deadly, blooming only under a moonless sky.'],
  ['plant', 'life', 'Everbloom', 'life', 'A flower that never wilts and never stops giving.'],
  ['plant', 'strength', 'Vine', 'plant', 'A green muscle that coils, tightens and pulls down towers.'],
  ['plant', 'sound', 'Chime', 'sound', 'Hollow reeds that sing when the wind remembers them.'],
  ['plant', 'death', 'Wither', 'death', 'The autumn touch that turns every leaf to dust.'],
  ['earth', 'earth', 'Mountain', 'earth', 'The realm\'s spine, ancient and unshakable.'],
  ['earth', 'air', 'Dust', 'air', 'The mountain\'s memory, scattered on the wind.'],
  ['earth', 'energy', 'Crystal', 'earth', 'Pressure and time and storm, fused into perfect facets.'],
  ['earth', 'light', 'Sunstone', 'light', 'A warm amber gem that stores daylight for the long night.'],
  ['earth', 'dark', 'Obsidian', 'dark', 'Volcanic glass, black as a starless midnight.'],
  ['earth', 'life', 'Terracotta', 'life', 'Clay shaped by warm hands into vessels for life.'],
  ['earth', 'strength', 'Stone', 'earth', 'The foundation upon which all things are built.'],
  ['earth', 'sound', 'Resonance', 'sound', 'The low hum of caverns and the ring of struck stone.'],
  ['earth', 'death', 'Grave', 'death', 'The quiet earth that waits for every living thing.'],
  ['air', 'air', 'Gale', 'air', 'A howling rush that uproots forests and scours cliffs.'],
  ['air', 'energy', 'Storm', 'energy', 'Clouds collide and the sky answers with thunder.'],
  ['air', 'light', 'Aurora', 'light', 'Curtains of colour dancing across the polar night.'],
  ['air', 'dark', 'Miasma', 'dark', 'A creeping fog that carries whispers of the void.'],
  ['air', 'life', 'Breath', 'life', 'The first gift and the last request of every living soul.'],
  ['air', 'strength', 'Cyclone', 'strength', 'A spinning fist of wind that lifts the world off its feet.'],
  ['air', 'sound', 'Echo', 'sound', 'A voice returning from the far side of the canyon.'],
  ['air', 'death', 'Squall', 'air', 'A sudden storm that swallows ships and swallows names.'],
  ['energy', 'energy', 'Surge', 'energy', 'A wave of pure current, crackling and unstoppable.'],
  ['energy', 'light', 'Laser', 'energy', 'Coherent light, focused into a line of pure intent.'],
  ['energy', 'dark', 'Void', 'dark', 'The absence that eats energy, light and meaning alike.'],
  ['energy', 'life', 'Spark', 'life', 'The first flicker of a new beginning.'],
  ['energy', 'strength', 'Kinetic', 'strength', 'Motion itself, weaponised and aimed at a single point.'],
  ['energy', 'sound', 'Frequency', 'sound', 'A single tone tuned to shatter the world.'],
  ['energy', 'death', 'Static', 'energy', 'The last crackle before the signal dies forever.'],
  ['light', 'light', 'Radiance', 'light', 'Pure, unfiltered brilliance that leaves no shadow.'],
  ['light', 'dark', 'Twilight', 'light', 'The quiet hour where day and night share the sky.'],
  ['light', 'life', 'Dawn', 'life', 'The promise kept every single morning.'],
  ['light', 'strength', 'Glory', 'strength', 'The roar of victory and the warmth of a thousand suns.'],
  ['light', 'sound', 'Halo', 'sound', 'A ring of gentle resonance crowning the worthy.'],
  ['light', 'death', 'Requiem', 'death', 'A hymn for the fallen, sung in shafts of gold.'],
  ['dark', 'dark', 'Eclipse', 'dark', 'The sun swallowed whole by a black disc of night.'],
  ['dark', 'life', 'Umbral Bloom', 'dark', 'A strange flower thriving where no light has ever fallen.'],
  ['dark', 'strength', 'Dread', 'strength', 'The cold weight in your chest before the blow lands.'],
  ['dark', 'sound', 'Silence', 'dark', 'The loudest sound in the universe is the absence of it.'],
  ['dark', 'death', 'Nether', 'death', 'The space between life and what comes after.'],
  ['life', 'life', 'Genesis', 'life', 'The first breath of a brand-new world.'],
  ['life', 'strength', 'Vigor', 'life', 'Strength fueled by a relentless will to live.'],
  ['life', 'sound', 'Harmony', 'life', 'Many voices, one pulse, a perfect living chord.'],
  ['life', 'death', 'Cycle', 'life', 'An ending is only the garden turning toward the sun again.'],
  ['strength', 'strength', 'Titan', 'strength', 'A body of legend that once carried mountains.'],
  ['strength', 'sound', 'War Drum', 'strength', 'The heartbeat of an army, hammering the ground.'],
  ['strength', 'death', 'Carnage', 'death', 'The brutal harvest of the battlefield.'],
  ['sound', 'sound', 'Chorus', 'sound', 'A thousand voices rising in one impossible harmony.'],
  ['sound', 'death', 'Dirge', 'death', 'A slow, mournful song for the road beyond.'],
  ['death', 'death', 'Entropy', 'death', 'The final heat death, the slow unmaking of all things.'],
];

/* ------------------------------------------------------------------ */
/*  Unique fusions (unique + base) — 27                                  */
/* ------------------------------------------------------------------ */
const UNIQUE_FUSIONS = [
  ['metal', 'fire', 'Molten Steel', 'metal', 'Metal that flows red-hot and remembers the shape of a blade.'],
  ['metal', 'earth', 'Alloy', 'metal', 'Ore from the deep, refined into something far stronger.'],
  ['metal', 'strength', 'Titanium', 'metal', 'Unbreakable, unstoppable, and blinding in the sun.'],
  ['illusion', 'dark', 'Phantasm', 'psyche', 'A shape you see only when you close your eyes.'],
  ['illusion', 'water', 'Mirror', 'psyche', 'It shows you what you want — then what you fear.'],
  ['illusion', 'sound', 'Misdirection', 'psyche', 'A voice from the left while the blade comes from the right.'],
  ['power', 'strength', 'Juggernaut', 'force', 'An unstoppable force wrapped in an immovable body.'],
  ['power', 'fire', 'Overdrive', 'force', 'Every limit pushed past the red line and into glory.'],
  ['power', 'energy', 'Reactor', 'force', 'A caged star, humming with barely contained potential.'],
  ['oxygen', 'air', 'Atmosphere', 'oxy', 'The invisible blanket every living thing calls home.'],
  ['oxygen', 'water', 'Oxide', 'oxy', 'The slow red bloom where water and air meet metal.'],
  ['oxygen', 'fire', 'Combustion', 'oxy', 'The spark, the fuel, the breath — the reaction begins.'],
  ['chaos', 'dark', 'Pandemonium', 'chaos', 'The capital of a thousand screaming possibilities.'],
  ['chaos', 'light', 'Discord', 'chaos', 'A broken melody that somehow sounds more honest.'],
  ['chaos', 'death', 'Ruin', 'chaos', 'What remains when every plan and every god has fallen.'],
  ['reaper', 'death', 'Soulreap', 'reaper', 'The harvest bell tolls and something vital is carried away.'],
  ['reaper', 'dark', 'Grim', 'reaper', 'The quiet figure who always arrives on time.'],
  ['reaper', 'life', 'Reincarnation', 'reaper', 'A door closes, another opens, and the journey begins again.'],
  ['technology', 'energy', 'Circuit', 'tech', 'Lightning taught to count, stored in silver pathways.'],
  ['technology', 'metal', 'Automaton', 'tech', 'A machine that dreams of being more than gears.'],
  ['technology', 'air', 'Drone', 'tech', 'A tireless eye and humming wing circling the clouds.'],
  ['vision', 'light', 'Clairvoyance', 'psyche', 'To see what has not yet happened, laid out like a map.'],
  ['vision', 'life', 'Foresight', 'psyche', 'A thousand futures grow from one small seed of choice.'],
  ['vision', 'energy', 'Hologram', 'psyche', 'Light bent into shape, convincing enough to touch.'],
  ['nightmare', 'dark', 'Terror', 'terror', 'The shape in the closet that was always real.'],
  ['nightmare', 'life', 'Lullaby', 'terror', 'A soothing song with a jagged shadow behind it.'],
  ['nightmare', 'death', 'Night Terror', 'terror', 'The last dream of the drowning, the falling, the lost.'],
];

/* ------------------------------------------------------------------ */
/*  Apex fusions (fusion + fusion) — 98                                  */
/* ------------------------------------------------------------------ */
const APEX_FUSIONS = [
  ['steam', 'magma', 'Geothermal', 'earth'],
  ['steam', 'gale', 'Hurricane', 'air'],
  ['steam', 'crystal', 'Geyser', 'water'],
  ['steam', 'storm', 'Monsoon', 'water'],
  ['steam', 'dawn', 'Rainbow', 'light'],
  ['steam', 'void', 'Nebula', 'energy'],
  ['steam', 'forge', 'Turbine', 'metal'],
  ['steam', 'brine', 'Glacier', 'water'],
  ['magma', 'obsidian', 'Volcano', 'fire'],
  ['magma', 'stone', 'Basalt', 'earth'],
  ['magma', 'forge', 'Crucible', 'metal'],
  ['magma', 'tide', 'Caldera', 'earth'],
  ['inferno', 'gale', 'Firestorm', 'fire'],
  ['inferno', 'obsidian', 'Purgatory', 'dark'],
  ['inferno', 'pyre', 'Conflagration', 'fire'],
  ['inferno', 'phoenix', 'Sunbird', 'fire'],
  ['phoenix', 'dawn', 'Solaris', 'light'],
  ['phoenix', 'cycle', 'Eternal', 'light'],
  ['phoenix', 'requiem', 'Seraph', 'light'],
  ['storm', 'tide', 'Tempest', 'water'],
  ['storm', 'gale', 'Supercell', 'air'],
  ['storm', 'laser', 'Tesla', 'energy'],
  ['storm', 'static', 'Thunderhead', 'air'],
  ['storm', 'crystal', 'Stormquartz', 'energy'],
  ['crystal', 'radiance', 'Prismatic', 'light'],
  ['crystal', 'obsidian', 'Geode', 'earth'],
  ['crystal', 'halo', 'Reliquary', 'light'],
  ['crystal', 'forge', 'Runeblade', 'metal'],
  ['bloom', 'root', 'Garden', 'plant'],
  ['bloom', 'dawn', 'Blossomfall', 'plant'],
  ['bloom', 'nightshade', 'Briar', 'plant'],
  ['grove', 'dawn', 'Eden', 'plant'],
  ['grove', 'cycle', 'Forest', 'plant'],
  ['grove', 'grave', 'Barrow', 'dark'],
  ['root', 'grave', 'Crypt', 'dark'],
  ['vine', 'dread', 'Thicket', 'plant'],
  ['everbloom', 'cycle', 'Everspring', 'plant'],
  ['mountain', 'gale', 'Highland', 'earth'],
  ['stone', 'titan', 'Colossus', 'earth'],
  ['mountain', 'grave', 'Mausoleum', 'dark'],
  ['mountain', 'storm', 'Peakstorm', 'air'],
  ['obsidian', 'eclipse', 'Blackglass', 'dark'],
  ['obsidian', 'forge', 'Anvil', 'metal'],
  ['obsidian', 'void', 'Singularity', 'dark'],
  ['void', 'eclipse', 'Event Horizon', 'dark'],
  ['void', 'nether', 'Null', 'dark'],
  ['void', 'abyss', 'Leviathan', 'water'],
  ['abyss', 'tide', 'Maelstrom', 'water'],
  ['abyss', 'dread', 'Kraken', 'water'],
  ['aurora', 'radiance', 'Solarwind', 'light'],
  ['aurora', 'silence', 'Polaris', 'light'],
  ['eclipse', 'twilight', 'Penumbra', 'dark'],
  ['eclipse', 'radiance', 'Corona', 'light'],
  ['radiance', 'glory', 'Ascension', 'light'],
  ['radiance', 'halo', 'Seraphim', 'light'],
  ['halo', 'glory', 'Sanctum', 'light'],
  ['halo', 'chorus', 'Celestia', 'light'],
  ['silence', 'echo', 'Hush', 'sound'],
  ['silence', 'requiem', 'Elegy', 'sound'],
  ['echo', 'chorus', 'Symphony', 'sound'],
  ['echo', 'mist', 'Fog', 'air'],
  ['miasma', 'nether', 'Blight', 'death'],
  ['miasma', 'pollen', 'Spore', 'plant'],
  ['miasma', 'wither', 'Rot', 'death'],
  ['nether', 'dread', 'Hades', 'dark'],
  ['nether', 'grave', 'Underworld', 'dark'],
  ['nether', 'eclipse', 'Umbra', 'dark'],
  ['pyre', 'requiem', 'Cremation', 'fire'],
  ['requiem', 'dirge', 'Funeral', 'death'],
  ['dirge', 'cycle', 'Rebirth', 'life'],
  ['cycle', 'dawn', 'Ouroboros', 'life'],
  ['cycle', 'genesis', 'Genesis Prime', 'life'],
  ['genesis', 'void', 'Cosmos', 'light'],
  ['genesis', 'harmony', 'Worldsong', 'life'],
  ['genesis', 'forge', 'Golem', 'earth'],
  ['forge', 'titan', 'Warforge', 'metal'],
  ['forge', 'kinetic', 'Mech', 'metal'],
  ['titan', 'dread', 'Behemoth', 'strength'],
  ['titan', 'glory', 'Champion', 'strength'],
  ['kinetic', 'surge', 'Overclock', 'energy'],
  ['kinetic', 'wardrum', 'Stampede', 'strength'],
  ['surge', 'static', 'Ion', 'energy'],
  ['surge', 'laser', 'Railgun', 'energy'],
  ['laser', 'frequency', 'Photon', 'light'],
  ['frequency', 'chorus', 'Overtone', 'sound'],
  ['frequency', 'kinetic', 'Vibroblade', 'sound'],
  ['dawn', 'twilight', 'Equinox', 'light'],
  ['dawn', 'requiem', 'Daybreak', 'light'],
  ['stone', 'root', 'Canyon', 'earth'],
  ['stone', 'kinetic', 'Avalanche', 'earth'],
  ['dust', 'gale', 'Sandstorm', 'air'],
  ['dust', 'eclipse', 'Ashfall', 'dark'],
  ['mist', 'dawn', 'Dew', 'water'],
  ['mist', 'silence', 'Stillness', 'air'],
  ['tide', 'moonwater', 'Moonsea', 'water'],
  ['squall', 'tide', 'Storm Surge', 'air'],
  ['squall', 'requiem', 'Siren', 'sound'],
  ['titan', 'mountain', 'Olympus', 'light'],
];

/* ------------------------------------------------------------------ */
/*  Ascendant fusions (new magical / legendary / transcendental) — 15  */
/* ------------------------------------------------------------------ */
const ASCENDANT_FUSIONS = [
  // Magical trio
  ['magic', 'fairy', 'Enchantment', 'arcane', 4, 'A whispered spell woven into a living charm — magic and fae grace made one.'],
  ['magic', 'bug', 'Hexswarm', 'swarm', 4, 'A thousand tiny wings humming one curse. The swarm remembers every rune.'],
  ['fairy', 'bug', 'Glimmerwing', 'fae', 4, 'Dust of starlit pollen shed from wings too bright to look upon.'],
  // Legendary trio
  ['gravity', 'time', 'Spacetime', 'gravity', 6, 'Where gravity bends, time follows — one fabric, two names.'],
  ['gravity', 'space', 'Galaxy', 'cosmic', 6, 'A spiral of stars caught in gravity\'s patient hand.'],
  ['time', 'space', 'Wormhole', 'cosmic', 6, 'Two far places folded together, and a door that should not exist.'],
  // Transcendental trio
  ['creation', 'destruction', 'Cataclysm', 'ruin', 8, 'Everything begins and ends in the same breath. The world is remade by its breaking.'],
  ['creation', 'balance', 'Mandala', 'equilibrium', 8, 'Creation arranged in perfect symmetry, every petal held in balance.'],
  ['destruction', 'balance', 'Judgment', 'equilibrium', 8, 'The scale tips, and what was broken is weighed against what remains.'],
  // Cross-tier fusions
  ['magic', 'gravity', 'Arcane Core', 'arcane', 5, 'A knot of pure magic collapsed under its own impossible weight.'],
  ['magic', 'time', 'Chronomancy', 'chrono', 5, 'Magic spoken across every tense at once — a spell already answered.'],
  ['fairy', 'time', 'Everafter', 'fae', 5, 'A fairy-tale that refused to end, folded gently around a moment that never passes.'],
  ['bug', 'space', 'Hivemind', 'swarm', 5, 'One insect, then a thousand, then a galaxy — a single thought spread across the stars.'],
  ['creation', 'light', 'Demiurge', 'origin', 7, 'The artisan of worlds, shaping light into law and law into life.'],
  ['destruction', 'fire', 'Annihilation', 'ruin', 7, 'Fire that burns even ash, leaving nothing but the quiet after.'],
];

/* ------------------------------------------------------------------ */
/*  Mythic fusions (expanded realm) — 102                              */
/* ------------------------------------------------------------------ */
const MYTHIC_FUSIONS = [
  // Magic
  ['magic', 'fire', 'Spellfire', 'arcane', 4],
  ['magic', 'water', 'Mana Tide', 'arcane', 4],
  ['magic', 'earth', 'Runestone', 'arcane', 4],
  ['magic', 'air', 'Mirage', 'arcane', 4],
  ['magic', 'light', 'Lumina', 'fae', 4],
  ['magic', 'dark', 'Witchlight', 'arcane', 4],
  ['magic', 'life', 'Animancy', 'arcane', 4],
  ['magic', 'death', 'Necromancy', 'arcane', 4],
  ['magic', 'sound', 'Incantation', 'arcane', 4],
  ['magic', 'strength', 'Spellblade', 'arcane', 4],
  ['magic', 'chaos', 'Wild Magic', 'chaos', 5],
  ['magic', 'void', 'Voidweave', 'arcane', 5],
  ['magic', 'space', 'Astral', 'cosmic', 5],
  ['magic', 'creation', 'First Spell', 'origin', 6],
  ['magic', 'balance', 'Symmetry', 'equilibrium', 6],
  // Fairy
  ['fairy', 'fire', 'Will-o-Wisp', 'fae', 4],
  ['fairy', 'water', 'Naiad', 'fae', 4],
  ['fairy', 'plant', 'Faebloom', 'fae', 4],
  ['fairy', 'air', 'Sylph', 'fae', 4],
  ['fairy', 'life', 'Dryad', 'fae', 4],
  ['fairy', 'dark', 'Unseelie', 'fae', 4],
  ['fairy', 'destruction', 'Banshee', 'fae', 6],
  // Bug
  ['bug', 'fire', 'Firefly', 'swarm', 4],
  ['bug', 'water', 'Dragonfly', 'swarm', 4],
  ['bug', 'earth', 'Termite', 'swarm', 4],
  ['bug', 'plant', 'Mantis', 'swarm', 4],
  ['bug', 'death', 'Locust', 'swarm', 4],
  ['bug', 'metal', 'Scarab', 'swarm', 5],
  ['bug', 'nightmare', 'Webweaver', 'swarm', 5],
  ['bug', 'creation', 'Metamorphosis', 'swarm', 6],
  // Gravity
  ['gravity', 'fire', 'Sunfall', 'gravity', 5],
  ['gravity', 'water', 'Undertow', 'gravity', 5],
  ['gravity', 'earth', 'Tectonic', 'gravity', 5],
  ['gravity', 'air', 'Pressure', 'gravity', 5],
  ['gravity', 'light', 'Lightwell', 'gravity', 5],
  ['gravity', 'dark', 'Black Star', 'cosmic', 5],
  ['gravity', 'metal', 'Density', 'gravity', 5],
  ['gravity', 'strength', 'G-Force', 'gravity', 5],
  ['gravity', 'destruction', 'Implosion', 'ruin', 7],
  ['gravity', 'energy', 'Starpull', 'gravity', 5],
  // Time
  ['time', 'fire', 'Pyroclock', 'chrono', 5],
  ['time', 'water', 'Tideclock', 'chrono', 5],
  ['time', 'plant', 'Perennial', 'chrono', 5],
  ['time', 'earth', 'Fossil', 'chrono', 5],
  ['time', 'air', 'Zephyr', 'chrono', 5],
  ['time', 'life', 'Ageless', 'chrono', 5],
  ['time', 'death', 'Epitaph', 'chrono', 5],
  ['time', 'sound', 'Metronome', 'chrono', 5],
  ['time', 'light', 'Solstice', 'chrono', 5],
  ['time', 'dark', 'Midnight', 'chrono', 5],
  ['time', 'creation', 'First Moment', 'origin', 7],
  ['time', 'balance', 'Rhythm', 'equilibrium', 7],
  // Space
  ['space', 'water', 'Starwater', 'cosmic', 5],
  ['space', 'light', 'Starlight', 'cosmic', 5],
  ['space', 'dark', 'Dark Matter', 'cosmic', 5],
  ['space', 'metal', 'Starforged', 'cosmic', 5],
  ['space', 'sound', 'Pulsar', 'cosmic', 5],
  ['space', 'life', 'Starseed', 'cosmic', 5],
  ['space', 'destruction', 'Supernova', 'cosmic', 7],
  ['space', 'balance', 'Orbit', 'cosmic', 7],
  ['space', 'air', 'Vacuum', 'cosmic', 5],
  // Creation
  ['creation', 'water', 'Wellspring', 'origin', 6],
  ['creation', 'earth', 'Worldseed', 'origin', 6],
  ['creation', 'air', 'Inspiration', 'origin', 6],
  ['creation', 'fire', 'First Flame', 'origin', 6],
  ['creation', 'life', 'Quickening', 'origin', 6],
  ['creation', 'sound', 'Worldnote', 'origin', 6],
  // Destruction
  ['destruction', 'earth', 'Fracture', 'ruin', 6],
  ['destruction', 'water', 'Deluge', 'ruin', 6],
  ['destruction', 'air', 'Ruinwind', 'ruin', 6],
  ['destruction', 'dark', 'Extinction', 'ruin', 6],
  // Balance
  ['balance', 'fire', 'Tempering', 'equilibrium', 6],
  ['balance', 'water', 'Karma', 'equilibrium', 6],
  ['balance', 'earth', 'Meridian', 'equilibrium', 6],
  ['balance', 'air', 'Libra', 'equilibrium', 6],
  ['balance', 'dark', 'Syzygy', 'equilibrium', 6],
  ['balance', 'death', 'Reckoning', 'equilibrium', 6],
  // Magic + unique
  ['magic', 'metal', 'Mithril', 'arcane', 5],
  ['magic', 'illusion', 'Glamour', 'psyche', 5],
  ['magic', 'power', 'Spellpower', 'force', 5],
  ['magic', 'vision', 'Scrying', 'psyche', 5],
  ['magic', 'technology', 'Technomancy', 'tech', 5],
  ['magic', 'reaper', 'Soulbind', 'reaper', 5],
  // Fairy + unique
  ['fairy', 'illusion', 'Seelie', 'fae', 5],
  ['fairy', 'nightmare', 'Dreamweaver', 'fae', 5],
  ['fairy', 'reaper', 'Faeharvest', 'fae', 5],
  // Bug + unique
  ['bug', 'technology', 'Nanite', 'tech', 5],
  ['bug', 'chaos', 'Swarmstorm', 'swarm', 5],
  // Legendary + unique
  ['gravity', 'technology', 'Graviton', 'gravity', 5],
  ['time', 'illusion', 'Deja Vu', 'psyche', 5],
  ['time', 'technology', 'Clockwork', 'tech', 5],
  ['time', 'nightmare', 'Sleepless', 'chrono', 5],
  ['space', 'technology', 'Satellite', 'tech', 5],
  ['space', 'vision', 'Cosmovision', 'cosmic', 5],
  ['space', 'chaos', 'Riftstorm', 'cosmic', 5],
  // Transcendental + unique
  ['creation', 'metal', 'Transmutation', 'origin', 6],
  ['creation', 'technology', 'Simulation', 'tech', 7],
  ['creation', 'illusion', 'Daydream', 'origin', 6],
  ['destruction', 'metal', 'Corrosion', 'ruin', 6],
  ['destruction', 'technology', 'Disruptor', 'ruin', 6],
  ['destruction', 'chaos', 'Ragnarok', 'ruin', 7],
  ['balance', 'chaos', 'Kismet', 'equilibrium', 7],
];

/* ------------------------------------------------------------------ */
/*  Build the element registry                                         */
/* ------------------------------------------------------------------ */
export const ALL_ELEMENTS = [];
export const ELEMENT_MAP = new Map();
export const RECIPES = new Map(); // "a+b" sorted -> element

const TIER_ORDER = { starter: 0, shop1: 1, shop2: 2, shop3: 3, unique: 4, magic: 5, legendary: 6, transcendental: 7, fusion: 8, apex: 9, uniqueFusion: 10, mythic: 11 };

export const CATEGORIES = [
  { key: 'starter', label: 'Starter Elements', desc: 'Your first bond. Choose one to begin your journey.' },
  { key: 'shop1', label: 'Lesser Elements', desc: '300 Essency each' },
  { key: 'shop2', label: 'Greater Elements', desc: '500 Essency each' },
  { key: 'shop3', label: 'Prime Elements', desc: '700 Essency each' },
  { key: 'unique', label: 'Unique Elements', desc: '500 Essency + 1 to 9 Gems' },
  { key: 'magic', label: 'Magical Elements', desc: '100 Gems each' },
  { key: 'legendary', label: 'Legendary Elements', desc: '800 Essency each' },
  { key: 'transcendental', label: 'Transcendental Elements', desc: '1,500 Essency each' },
  { key: 'fusion', label: 'Fusion Elements', desc: 'Created in the Fusion Forge' },
  { key: 'uniqueFusion', label: 'Unique Fusions', desc: 'Unique elements fused with base elements' },
  { key: 'apex', label: 'Apex Elements', desc: 'Fusion elements fused into legends' },
  { key: 'mythic', label: 'Mythic Elements', desc: 'Advanced fusions of the expanded realm' },
];

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
function mixColor(a, b, t = 0.5) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
export { mixColor };

function addElement(def) {
  const school = SCHOOLS[def.school];
  const r = rng(hashStr(def.id));
  const hpVar = Math.round((r() * 10 - 5));
  const powVar = (r() * 1.6 - 0.8);
  const el = {
    id: def.id,
    name: def.name,
    tier: def.tier,
    school: def.school,
    color: def.color || school.color,
    color2: def.color2 || school.color2,
    glyph: school.glyph,
    desc: def.desc,
    cost: def.cost || 0,
    gems: def.gems || 0,
    recipe: def.recipe || null,
    hp: Math.round((def.hp ?? school.hp + def.hpBonus) + hpVar),
    power: Math.round(((def.power ?? school.power + def.powerBonus) + powVar) * 10) / 10,
    rarity: def.tier,
  };
  ALL_ELEMENTS.push(el);
  ELEMENT_MAP.set(el.id, el);
  return el;
}

// Base
for (const [id, name, tier, cost, school, desc] of BASE_DEFS) {
  addElement({ id, name, tier, cost, school, desc, hpBonus: [0, 6, 10, 14][TIER_ORDER[tier]], powerBonus: TIER_ORDER[tier] });
}
// Unique
for (const [id, name, school, gems, color, desc] of UNIQUE_DEFS) {
  addElement({ id, name, tier: 'unique', school, cost: 500, gems, color, color2: SCHOOLS[school].color2, desc, hpBonus: 18, powerBonus: 4 });
}
// Magical (100 gems)
for (const [id, name, school, gems, color, color2, desc] of MAGIC_DEFS) {
  addElement({ id, name, tier: 'magic', school, cost: 0, gems, color, color2, desc, hpBonus: 22, powerBonus: 5 });
}
// Legendary (800 Essency)
for (const [id, name, school, cost, color, color2, desc] of LEGENDARY_DEFS) {
  addElement({ id, name, tier: 'legendary', school, cost, gems: 0, color, color2, desc, hpBonus: 28, powerBonus: 6.5 });
}
// Transcendental (1,500 Essency)
for (const [id, name, school, cost, color, color2, desc] of TRANSCENDENTAL_DEFS) {
  addElement({ id, name, tier: 'transcendental', school, cost, gems: 0, color, color2, desc, hpBonus: 34, powerBonus: 8 });
}
// Base fusions
for (const [a, b, name, school, desc] of BASE_FUSIONS) {
  const A = ELEMENT_MAP.get(a), B = ELEMENT_MAP.get(b);
  const id = name.toLowerCase().replace(/[^a-z]/g, '');
  const gemCost = 1 + Math.min(3, Math.floor((TIER_ORDER[A.tier] + TIER_ORDER[B.tier]) / 2)) + (a === b ? 1 : 0);
  const color = mixColor(A.color, B.color, 0.5);
  const color2 = mixColor(A.color2, B.color2, 0.5);
  addElement({ id, name, tier: 'fusion', school, desc, gems: gemCost, color, color2, hpBonus: 20, powerBonus: 4, recipe: [a, b] });
}
// Unique fusions
for (const [u, b, name, school, desc] of UNIQUE_FUSIONS) {
  const U = ELEMENT_MAP.get(u), B = ELEMENT_MAP.get(b);
  const id = name.toLowerCase().replace(/[^a-z]/g, '');
  const gemCost = 2 + TIER_ORDER[B.tier];
  const color = mixColor(U.color, B.color, 0.45);
  addElement({ id, name, tier: 'uniqueFusion', school, desc, gems: gemCost, color, color2: mixColor(U.color2, B.color2, 0.5), hpBonus: 28, powerBonus: 5, recipe: [u, b] });
}
// Apex fusions
for (const [a, b, name, school] of APEX_FUSIONS) {
  const A = ELEMENT_MAP.get(a), B = ELEMENT_MAP.get(b);
  if (!A || !B) { console.warn('Missing apex ingredient', a, b, name); continue; }
  const id = name.toLowerCase().replace(/[^a-z]/g, '');
  const r = rng(hashStr(id));
  const gemCost = 4 + Math.floor(r() * 3); // 4-6
  const desc = `Apex fusion of ${A.name} and ${B.name}. A legend whispered of in the Holder's Codex.`;
  const hpBonus = Math.round((A.hp + B.hp) / 2 - SCHOOLS[school].hp * 0.8);
  const powerBonus = Math.round(((A.power + B.power) / 2 - SCHOOLS[school].power * 0.8) * 10) / 10;
  addElement({ id, name, tier: 'apex', school, desc, gems: gemCost, color: mixColor(A.color, B.color, 0.5), color2: mixColor(A.color2, B.color2, 0.5), hpBonus, powerBonus, recipe: [a, b] });
}

// Ascendant fusions (magical / legendary / transcendental)
const ASCENDANT_TIER_BONUS = {
  starter: [0, 0], shop1: [6, 1], shop2: [10, 2], shop3: [14, 3],
  unique: [18, 4], magic: [22, 5], legendary: [28, 6.5], transcendental: [34, 8],
};
for (const [a, b, name, school, gems, desc] of ASCENDANT_FUSIONS) {
  const A = ELEMENT_MAP.get(a), B = ELEMENT_MAP.get(b);
  if (!A || !B) { console.warn('Missing ascendant ingredient', a, b, name); continue; }
  const id = name.toLowerCase().replace(/[^a-z]/g, '');
  const bonusA = ASCENDANT_TIER_BONUS[A.tier] || [10, 2];
  const bonusB = ASCENDANT_TIER_BONUS[B.tier] || [10, 2];
  const hpBonus = Math.round((bonusA[0] + bonusB[0]) / 2) + 14;
  const powerBonus = Math.round((((bonusA[1] + bonusB[1]) / 2) + 3) * 10) / 10;
  addElement({
    id, name, tier: 'fusion', school, desc, gems,
    color: mixColor(A.color, B.color, 0.5),
    color2: mixColor(A.color2, B.color2, 0.5),
    hpBonus, powerBonus, recipe: [a, b],
  });
}

// Mythic fusions (expanded realm)
const MYTHIC_TIER_BONUS = {
  starter: [0, 0], shop1: [6, 1], shop2: [10, 2], shop3: [14, 3],
  unique: [18, 4], magic: [22, 5], legendary: [28, 6.5], transcendental: [34, 8],
  fusion: [24, 5.5], uniqueFusion: [24, 5.5], apex: [30, 7],
};
for (const [a, b, name, school, gems] of MYTHIC_FUSIONS) {
  const A = ELEMENT_MAP.get(a), B = ELEMENT_MAP.get(b);
  if (!A || !B) { console.warn('Missing mythic ingredient', a, b, name); continue; }
  const id = name.toLowerCase().replace(/[^a-z]/g, '');
  const bonusA = MYTHIC_TIER_BONUS[A.tier] || [20, 4.5];
  const bonusB = MYTHIC_TIER_BONUS[B.tier] || [20, 4.5];
  const hpBonus = Math.round((bonusA[0] + bonusB[0]) / 2) + 16;
  const powerBonus = Math.round((((bonusA[1] + bonusB[1]) / 2) + 3.5) * 10) / 10;
  addElement({
    id, name, tier: 'mythic', school, gems,
    desc: `A mythic convergence of ${A.name} and ${B.name}, whispered of in the Holder's Codex.`,
    color: mixColor(A.color, B.color, 0.5),
    color2: mixColor(A.color2, B.color2, 0.5),
    hpBonus, powerBonus, recipe: [a, b],
  });
}

// Recipes index
for (const el of ALL_ELEMENTS) {
  if (el.recipe) {
    const key = recipeKey(el.recipe[0], el.recipe[1]);
    RECIPES.set(key, el);
  }
}
export function recipeKey(a, b) { return a < b ? a + '+' + b : b + '+' + a; }
export function findRecipe(a, b) { return RECIPES.get(recipeKey(a, b)) || null; }
export function getElement(id) { return ELEMENT_MAP.get(id) || null; }

export const ELEMENT_COUNT = ALL_ELEMENTS.length;
export const PURCHASABLE = ALL_ELEMENTS.filter(e => ['starter', 'shop1', 'shop2', 'shop3', 'unique', 'magic', 'legendary', 'transcendental'].includes(e.tier));
export const FUSION_ELEMENTS = ALL_ELEMENTS.filter(e => ['fusion', 'uniqueFusion', 'apex', 'mythic'].includes(e.tier));

/* ------------------------------------------------------------------ */
/*  Combat advantage chart                                             */
/* ------------------------------------------------------------------ */
const BEATS = {
  fire: ['plant'], plant: ['water'], water: ['fire'],
  earth: ['energy'], energy: ['air'], air: ['earth'],
  light: ['dark'], dark: ['light'],
  life: ['death'], death: ['strength'], strength: ['sound'], sound: ['life'],
};
export function affinityOf(element) { return SCHOOLS[element.school].affinity; }
/** returns 1.25 (advantage), 0.85 (disadvantage) or 1 */
export function advantageBetween(a, b) {
  const sa = affinityOf(a), sb = affinityOf(b);
  if (BEATS[sa]?.includes(sb)) return 1.25;
  if (BEATS[sb]?.includes(sa)) return 0.85;
  return 1;
}
export function affinityLabel(element) {
  const names = { fire: 'Flame', water: 'Tide', plant: 'Bloom', earth: 'Terra', air: 'Gale', energy: 'Voltaic', light: 'Radiance', dark: 'Umbra', life: 'Vitality', strength: 'Might', sound: 'Sonic', death: 'Entropy' };
  return names[affinityOf(element)] || SCHOOLS[element.school].name;
}

/* ------------------------------------------------------------------ */
/*  Wild foe rarity table                                              */
/* ------------------------------------------------------------------ */
export const RARITIES = {
  common: { label: 'Common', essenceMult: 0.85, gems: 0, weight: 62, color: '#a9b8d8', scale: 0.82, tag: '' },
  uncommon: { label: 'Uncommon', essenceMult: 1.0, gems: 0, weight: 24, color: '#6fe3a0', scale: 0.92, tag: 'Rare foe!' },
  rare: { label: 'Rare', essenceMult: 1.3, gems: 1, weight: 10, color: '#5fb8ff', scale: 1.02, tag: 'Rare elemental foe' },
  epic: { label: 'Epic', essenceMult: 1.6, gems: 2, weight: 3.2, color: '#c48bff', scale: 1.14, tag: 'Epic elemental foe' },
  legendary: { label: 'Legendary', essenceMult: 2.15, gems: 4, weight: 0.8, color: '#ffd166', scale: 1.28, tag: 'Legendary elemental foe' },
};

/* ------------------------------------------------------------------ */
/*  Arena rivals (AI-controlled rival holders)                         */
/* ------------------------------------------------------------------ */
/* Difficulty tiers for elite rivals. Each tier makes the rival tougher,  */
/* hits harder, casts faster and chooses its abilities more intelligently. */
export const RIVAL_DIFFICULTY = {
  1: { label: 'Elite', color: '#ffd166', hp: 1.10, atk: 1.06, telegraph: 0.90, gap: 0.90, smart: 0.20 },
  2: { label: 'Champion', color: '#ff9f5b', hp: 1.15, atk: 1.10, telegraph: 0.85, gap: 0.85, smart: 0.30 },
  3: { label: 'Ascendant', color: '#ff7ad9', hp: 1.20, atk: 1.14, telegraph: 0.80, gap: 0.80, smart: 0.40 },
  4: { label: 'Mythic', color: '#c48bff', hp: 1.27, atk: 1.18, telegraph: 0.75, gap: 0.75, smart: 0.50 },
  5: { label: 'Transcendent', color: '#8ff0ff', hp: 1.35, atk: 1.22, telegraph: 0.70, gap: 0.70, smart: 0.60 },
};

export const RIVALS = [
  { name: 'AshKeeper', title: 'Ember Duelist', element: 'inferno', rating: 940, tag: 'Online' },
  { name: 'TidalFox', title: 'Wavecaller', element: 'tide', rating: 1010, tag: 'Online' },
  { name: 'VerdantRook', title: 'Grove Warden', element: 'grove', rating: 1060, tag: 'In arena' },
  { name: 'StormLynx', title: 'Thunderborn', element: 'storm', rating: 1110, tag: 'Online' },
  { name: 'ObsidianOwl', title: 'Void Tactician', element: 'obsidian', rating: 1170, tag: 'In arena' },
  { name: 'SunPetals', title: 'Dawnblade', element: 'dawn', rating: 1230, tag: 'Online' },
  { name: 'CryptoWraith', title: 'Circuit Breaker', element: 'circuit', rating: 1290, tag: 'In arena' },
  { name: 'CrucibleKing', title: 'Forge Baron', element: 'crucible', rating: 1360, tag: 'Online' },
  { name: 'NightOracle', title: 'Dream Eater', element: 'terror', rating: 1430, tag: 'In arena' },
  { name: 'PrismHawk', title: 'Apex Holder', element: 'prismatic', rating: 1500, tag: 'Online' },
  { name: 'GlacierMoth', title: 'Frost Sovereign', element: 'glacier', rating: 1580, tag: 'In arena' },
  { name: 'PhoenixSage', title: 'Eternal Champion', element: 'solaris', rating: 1670, tag: 'Online' },
  /* Elite rivals — harder foes with difficulty modifiers */
  { name: 'VoidMonarch', title: 'Abyss Sovereign', element: 'blackstar', rating: 1760, tag: 'Online', difficulty: 1 },
  { name: 'ChronoEmpress', title: 'Mistress of Moments', element: 'chronomancy', rating: 1880, tag: 'In arena', difficulty: 2 },
  { name: 'StarForger', title: 'Worldsmith', element: 'creation', rating: 2010, tag: 'Online', difficulty: 3 },
  { name: 'RuinSovereign', title: 'The Unmaker', element: 'cataclysm', rating: 2150, tag: 'In arena', difficulty: 4 },
  { name: 'EternalArbiter', title: 'Keeper of Equilibrium', element: 'balance', rating: 2300, tag: 'Online', difficulty: 5 },
];

/* ------------------------------------------------------------------ */
/*  Helper: starter-friendly descriptions of abilities                  */
/* ------------------------------------------------------------------ */
export function abilitySummary(el, ability) {
  const adv = advantageBetween(el, el); // always 1
  switch (ability.kind) {
    case 'attack': return `Deals ${Math.round(el.power * ability.mult)} damage`;
    case 'wild': return `Deals ${Math.round(el.power * 0.7)}–${Math.round(el.power * 1.5)} damage`;
    case 'shield': return `Absorbs ${Math.round((el.hp + 36) * ability.value)} damage`;
    case 'heal': return `Heals ${Math.round((el.hp + 36) * ability.value)} health`;
    case 'sanctuary': return `Heals ${Math.round((el.hp + 36) * ability.value)} & shields ${Math.round((el.hp + 36) * ability.value)}`;
    case 'haste': return `Shield ${Math.round((el.hp + 36) * ability.value)} + faster cooldowns (${ability.dur}s)`;
    case 'buff': return `+${Math.round(ability.value * 100)}% damage for ${ability.dur}s`;
    case 'stun': return `Deals ${Math.round(el.power * ability.mult)} & stuns for ${ability.value}s`;
    case 'drain': return `Deals ${Math.round(el.power * ability.mult)} & heals 65%`;
    case 'debuff': return `Deals ${Math.round(el.power * ability.mult)} & weakens foe`;
    default: return '';
  }
}
