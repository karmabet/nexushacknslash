// Player arsenal (weapons, dash, combo multiplier, pickups, and roguelite cyber-mods).

export const WEAPON_ORDER = ['blaster', 'scatter', 'rail'];

export const WEAPONS = {
  blaster: {
    id: 'blaster',
    key: '1',
    name: 'CYBER_BLASTER',
    shortName: 'BLASTER',
    cooldownMs: 280,
    damage: 1,
    pellets: 1,
    spreadRad: 0,
    pierce: false,
    bulletSpeed: 165,
    colorHex: null // uses active theme color
  },
  scatter: {
    id: 'scatter',
    key: '2',
    name: 'SCATTER_PULSE',
    shortName: 'SCATTER',
    cooldownMs: 780,
    damage: 1,
    pellets: 5,
    spreadRad: 0.075,
    pierce: false,
    bulletSpeed: 145,
    colorHex: null // uses active theme color
  },
  rail: {
    id: 'rail',
    key: '3',
    name: 'RAIL_BEAM',
    shortName: 'RAIL',
    cooldownMs: 1450,
    damage: 3,
    pellets: 1,
    spreadRad: 0,
    pierce: true,
    bulletSpeed: 300,
    colorHex: null // uses active theme color
  }
};

export const PICKUP_TYPES = {
  shield: {
    id: 'shield',
    label: 'REPAIR_CELL',
    shortLabel: '+25% SHIELD',
    colorHex: 0x10b981,
    duration: 0
  },
  overdrive: {
    id: 'overdrive',
    label: 'OVERDRIVE_CORE',
    shortLabel: 'OVERDRIVE 6S',
    colorHex: 0xf59e0b,
    duration: 6.0
  },
  emp: {
    id: 'emp',
    label: 'EMP_PULSE',
    shortLabel: 'EMP SHOCKWAVE',
    colorHex: 0x38bdf8,
    duration: 0
  }
};

export const KATANA_SPEC = {
  id: 'katana',
  name: 'CYBER_KATANA',
  cooldownSec: 0.44,
  parryWindowSec: 0.28,
  baseRange: 6.8,
  dashRange: 9.2,
  baseDamage: 3,
  dashBonusDamage: 2,
  parryDamage: 4,
  parryHeal: 8,
  executeHeal: 15
};

export const GRAPPLE_SPEC = {
  id: 'grapple',
  name: 'CYBER_GRAPPLE',
  maxRange: 100,
  cooldownSec: 0,
  rehookCooldownSec: 0.65,
  reelUpSpeed: 48,
  rappelDownSpeed: 28,
  minRopeLength: 1.8,
  maxRopeLength: 100,
  gravity: 23,
  swingAccel: 28
};

export const CYBER_MODS = [
  {
    id: 'overclock_barrel',
    name: 'OVERCLOCK_BARREL',
    tag: 'FIRE RATE',
    desc: '+22% weapon fire rate and faster Cyber-Katana cooldown.',
    accent: 'cyan'
  },
  {
    id: 'vampiric_siphon',
    name: 'VAMPIRIC_SIPHON',
    tag: 'SUSTAIN',
    desc: 'Restore +4% shield integrity on every core purge.',
    accent: 'emerald'
  },
  {
    id: 'phase_capacitor',
    name: 'PHASE_CAPACITOR',
    tag: 'MOBILITY',
    desc: '-35% Dash cooldown, +20% dash burst, and faster Cyber-Grapple winch.',
    accent: 'cyan'
  },
  {
    id: 'pierce_amp',
    name: 'HIGH_OUTPUT_CORE',
    tag: 'DAMAGE',
    desc: '+1 bonus damage per shot for Cyber Blaster and Rail Beam.',
    accent: 'rose'
  },
  {
    id: 'scatter_choke',
    name: 'SCATTER_CHOKE',
    tag: 'SHOTGUN',
    desc: '+2 plasma pellets and tighter cone for Scatter Pulse.',
    accent: 'amber'
  },
  {
    id: 'aegis_plating',
    name: 'AEGIS_PLATING',
    tag: 'DEFENSE',
    desc: 'Instant +35% shield repair and -20% incoming damage.',
    accent: 'emerald'
  },
  {
    id: 'monomolecular_edge',
    name: 'MONOMOLECULAR_EDGE',
    tag: 'KATANA',
    desc: '+2 Cyber-Katana damage, +25% parry window, and +10% shield per parry.',
    accent: 'rose'
  }
];

export const COMBO_WINDOW_SEC = 4.5;

export function computeComboMultiplier(streak) {
  if (!streak || streak < 2) return 1;
  if (streak < 4) return 2;
  if (streak < 7) return 3;
  if (streak < 11) return 4;
  return 5;
}

export function pickRandomMods(ownedCounts = {}, count = 3, rng = Math.random) {
  const pool = [...CYBER_MODS].sort((a, b) => {
    const ca = ownedCounts[a.id] || 0;
    const cb = ownedCounts[b.id] || 0;
    if (ca !== cb) return ca - cb;
    return rng() - 0.5;
  });
  return pool.slice(0, Math.min(count, pool.length));
}
