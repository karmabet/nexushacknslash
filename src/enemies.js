// Cyberpunk enemy archetypes, tier-weighted spawning, and clean Edel-Neon 3D builders.

export const ENEMY_ARCHETYPES = {
  glyph_drone: {
    type: 'glyph_drone',
    label: 'ROGUE_NODE',
    minTier: 0,
    hp: 1,
    points: 1,
    speedMin: 3.6,
    speedMax: 5.8,
    contactDamage: 14,
    baseYMin: 2.4,
    baseYMax: 6.4,
    role: 'chaser'
  },
  hex_crystal: {
    type: 'hex_crystal',
    label: 'HEX_CRYSTAL',
    minTier: 0,
    hp: 2,
    points: 3,
    speedMin: 4.8,
    speedMax: 7.2,
    contactDamage: 16,
    baseYMin: 2.6,
    baseYMax: 6.8,
    role: 'chaser'
  },
  ice_sentinel: {
    type: 'ice_sentinel',
    label: 'ICE_SENTINEL',
    minTier: 1,
    hp: 2,
    points: 3,
    speedMin: 3.4,
    speedMax: 4.6,
    contactDamage: 14,
    baseYMin: 4.2,
    baseYMax: 7.8,
    role: 'sniper',
    preferredDistMin: 18,
    preferredDistMax: 32,
    fireCooldown: 3.1,
    chargeDuration: 0.95,
    projectileSpeed: 28,
    projectileDamage: 12
  },
  daemon_spike: {
    type: 'daemon_spike',
    label: 'DAEMON_SPIKE',
    minTier: 1,
    hp: 2,
    points: 3,
    speedMin: 4.2,
    speedMax: 5.4,
    contactDamage: 22,
    baseYMin: 2.0,
    baseYMax: 4.4,
    role: 'charger',
    chargeRange: 26,
    chargeDuration: 0.65,
    dashSpeed: 24,
    dashDuration: 0.72,
    dashCooldown: 2.1
  },
  virus_splitter: {
    type: 'virus_splitter',
    label: 'VIRUS_SPLITTER',
    minTier: 2,
    hp: 1,
    points: 2,
    speedMin: 3.5,
    speedMax: 4.9,
    contactDamage: 15,
    baseYMin: 2.5,
    baseYMax: 5.8,
    role: 'splitter',
    splitCount: 3
  },
  micro_wisp: {
    type: 'micro_wisp',
    label: 'MICRO_WISP',
    minTier: 99,
    hp: 1,
    points: 1,
    speedMin: 7.2,
    speedMax: 9.4,
    contactDamage: 9,
    baseYMin: 1.6,
    baseYMax: 3.8,
    role: 'swarm'
  },
  firewall_bastion: {
    type: 'firewall_bastion',
    label: 'FIREWALL_BASTION',
    minTier: 2,
    hp: 2,
    shieldPlateHp: 2,
    points: 5,
    speedMin: 2.5,
    speedMax: 3.4,
    contactDamage: 20,
    baseYMin: 2.4,
    baseYMax: 4.6,
    role: 'bastion'
  },
  glitch_phantom: {
    type: 'glitch_phantom',
    label: 'GLITCH_PHANTOM',
    minTier: 3,
    hp: 3,
    points: 4,
    speedMin: 4.6,
    speedMax: 6.2,
    contactDamage: 18,
    baseYMin: 2.4,
    baseYMax: 5.6,
    role: 'phantom',
    blinkCooldown: 4.2
  },
  kernel_warden: {
    type: 'kernel_warden',
    label: 'KERNEL_WARDEN',
    minTier: 99,
    isBoss: true,
    hp: 22,
    shieldPlateHp: 2,
    points: 15,
    healOnKill: 20,
    speedMin: 2.6,
    speedMax: 3.0,
    contactDamage: 26,
    baseYMin: 4.5,
    baseYMax: 4.5,
    role: 'boss',
    fireCooldown: 2.7,
    chargeDuration: 0.9,
    projectileSpeed: 26,
    projectileDamage: 14
  },
  void_seraph: {
    type: 'void_seraph',
    label: 'VOID_SERAPH',
    minTier: 99,
    isBoss: true,
    hp: 26,
    points: 20,
    healOnKill: 25,
    speedMin: 4.4,
    speedMax: 5.0,
    contactDamage: 22,
    baseYMin: 6.2,
    baseYMax: 6.2,
    role: 'boss_seraph',
    fireCooldown: 2.2,
    chargeDuration: 0.85,
    projectileSpeed: 34,
    projectileDamage: 15,
    blinkCooldown: 5.2,
    novaCooldown: 7.4
  },
  cyber_trooper: {
    type: 'cyber_trooper',
    label: 'SHADOW_TROOPER',
    minTier: 0,
    hp: 3,
    points: 4,
    speedMin: 4.0,
    speedMax: 5.5,
    contactDamage: 15,
    baseYMin: 0,
    baseYMax: 0,
    role: 'trooper',
    variants: {
      laser: {
        tag: 'LASER',
        preferredDistMin: 20,
        preferredDistMax: 34,
        fireCooldown: 2.35,
        chargeDuration: 0.5,
        projectileSpeed: 38,
        projectileDamage: 13,
        burstCount: 1,
        burstInterval: 0.1,
        pellets: 1,
        spread: 0.012
      },
      smg: {
        tag: 'SMG',
        preferredDistMin: 11,
        preferredDistMax: 23,
        fireCooldown: 2.2,
        chargeDuration: 0.25,
        projectileSpeed: 29,
        projectileDamage: 6,
        burstCount: 4,
        burstInterval: 0.13,
        pellets: 1,
        spread: 0.048
      },
      shotgun: {
        tag: 'SHOTGUN',
        preferredDistMin: 7,
        preferredDistMax: 15,
        fireCooldown: 2.55,
        chargeDuration: 0.45,
        projectileSpeed: 25,
        projectileDamage: 6,
        burstCount: 1,
        burstInterval: 0.1,
        pellets: 5,
        spread: 0.14
      }
    }
  },
  cyber_ronin: {
    type: 'cyber_ronin',
    label: 'CYBER_RONIN',
    minTier: 0,
    hp: 3,
    points: 5,
    speedMin: 6.4,
    speedMax: 7.8,
    contactDamage: 18,
    baseYMin: 0,
    baseYMax: 0,
    role: 'trooper_melee',
    variant: 'katana',
    meleeRange: 3.4,
    lungeRange: 4.3,
    windupDuration: 0.28,
    swingDuration: 0.24,
    attackCooldown: 1.05,
    meleeDamage: 18
  },
  jetpack_trooper: {
    type: 'jetpack_trooper',
    label: 'SKY_RAIDER',
    minTier: 0,
    hp: 3,
    points: 5,
    speedMin: 5.2,
    speedMax: 6.8,
    contactDamage: 14,
    baseYMin: 0,
    baseYMax: 0,
    role: 'trooper_jetpack',
    variant: 'jetpack',
    preferredDistMin: 14,
    preferredDistMax: 30,
    fireCooldown: 2.35,
    chargeDuration: 0.42,
    projectileSpeed: 34,
    projectileDamage: 9,
    burstCount: 2,
    burstInterval: 0.16,
    pellets: 1,
    spread: 0.032
  }
};

export function getArchetypeConfig(type) {
  return ENEMY_ARCHETYPES[type] || ENEMY_ARCHETYPES.glyph_drone;
}

export function pickEnemyArchetype(tier, rng = Math.random) {
  const safeTier = Math.max(0, Math.floor(tier || 0));
  const weights = [
    { type: 'glyph_drone', weight: Math.max(14, 58 - safeTier * 7) },
    { type: 'hex_crystal', weight: 18 + safeTier * 2 },
    { type: 'cyber_trooper', weight: 13 + safeTier * 4 },
    { type: 'cyber_ronin', weight: 10 + safeTier * 3 },
    { type: 'jetpack_trooper', weight: 12 + safeTier * 4 }
  ];

  if (safeTier >= 1) {
    weights.push({ type: 'ice_sentinel', weight: 16 + safeTier * 3 });
    weights.push({ type: 'daemon_spike', weight: 12 + safeTier * 3 });
  }
  if (safeTier >= 2) {
    weights.push({ type: 'virus_splitter', weight: 12 + safeTier * 2 });
    weights.push({ type: 'firewall_bastion', weight: 10 + safeTier * 2 });
  }
  if (safeTier >= 3) {
    weights.push({ type: 'glitch_phantom', weight: 10 + safeTier * 3 });
  }

  const total = weights.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * total;
  for (const entry of weights) {
    roll -= entry.weight;
    if (roll <= 0) return entry.type;
  }
  return 'glyph_drone';
}

const SYMBOL_CHARS = ["ｦ", "ｧ", "ｨ", "ｩ", "ｪ", "ｫ", "ｬ", "ｭ", "ｮ", "ｱ", "ｲ", "ｳ", "ｴ", "ｵ", "Ψ", "Ω", "Ξ", "★", "∑", "Ø", "Æ", "𝝵", "𝝺", "𝝿"];

function addWireframe(THREE, parentMesh, geom, colorHex, opacity = 1) {
  const edgesGeom = new THREE.EdgesGeometry(geom);
  const edgesMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: opacity < 1,
    opacity
  });
  const line = new THREE.LineSegments(edgesGeom, edgesMat);
  parentMesh.add(line);
  return { line, edgesMat };
}

export function buildEnemyVisual(THREE, type, theme, id, options = {}) {
  const group = new THREE.Group();
  const primaryColorMaterials = [];
  const primaryEmissiveMaterials = [];
  const secondaryColorMaterials = [];
  const secondaryEmissiveMaterials = [];
  const shieldPlates = [];

  let core = null;
  let outerRing = null;
  let innerRing = null;
  let symbolSprite = null;
  let chargeCore = null;
  let orbitNodes = [];
  let wingPivots = [];
  let humanoidRig = null;
  let enemyChar = null;
  let enemyCanvas = null;
  let enemyTexture = null;

  const darkMetal = (emissiveHex, emissiveIntensity = 0.4) =>
    new THREE.MeshStandardMaterial({
      color: 0x050914,
      metalness: 0.95,
      roughness: 0.12,
      emissive: emissiveHex,
      emissiveIntensity
    });

  const neonMetal = (colorHex, emissiveIntensity = 1.15) =>
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity,
      metalness: 0.88,
      roughness: 0.14
    });

  if (type === 'glyph_drone') {
    const char = SYMBOL_CHARS[Math.floor(Math.random() * SYMBOL_CHARS.length)];
    enemyChar = char;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.shadowColor = theme.color;
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 88px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 64, 64);
    enemyCanvas = canvas;

    const texture = new THREE.CanvasTexture(canvas);
    enemyTexture = texture;

    const coreGeom = new THREE.DodecahedronGeometry(0.75, 0);
    const coreMat = darkMetal(theme.colorHexSecondary, 0.35);
    secondaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    group.add(core);

    const { edgesMat } = addWireframe(THREE, core, coreGeom, theme.colorHex);
    primaryColorMaterials.push(edgesMat);

    const planeGeom = new THREE.PlaneGeometry(1.5, 1.5);
    const planeMat = new THREE.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: theme.colorHex,
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    primaryEmissiveMaterials.push(planeMat);
    symbolSprite = new THREE.Mesh(planeGeom, planeMat);
    group.add(symbolSprite);

    const ringGeom = new THREE.TorusGeometry(1.35, 0.035, 16, 48);
    const ringMat = neonMetal(theme.colorHex, 1.1);
    primaryColorMaterials.push(ringMat);
    primaryEmissiveMaterials.push(ringMat);
    outerRing = new THREE.Mesh(ringGeom, ringMat);
    outerRing.rotation.x = Math.PI / 4;
    group.add(outerRing);
  } else if (type === 'hex_crystal') {
    const coreGeom = new THREE.OctahedronGeometry(1.05, 0);
    const coreMat = darkMetal(theme.colorHexSecondary, 0.5);
    secondaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    group.add(core);

    const { edgesMat } = addWireframe(THREE, core, coreGeom, theme.colorHexSecondary);
    secondaryColorMaterials.push(edgesMat);

    const ringGeom1 = new THREE.TorusGeometry(1.5, 0.038, 16, 48);
    const ringMat1 = neonMetal(theme.colorHex, 1.2);
    primaryColorMaterials.push(ringMat1);
    primaryEmissiveMaterials.push(ringMat1);
    outerRing = new THREE.Mesh(ringGeom1, ringMat1);
    outerRing.rotation.x = Math.PI / 3;
    group.add(outerRing);

    const ringGeom2 = new THREE.TorusGeometry(1.9, 0.03, 16, 48);
    const ringMat2 = neonMetal(theme.colorHexSecondary, 1.0);
    secondaryColorMaterials.push(ringMat2);
    secondaryEmissiveMaterials.push(ringMat2);
    innerRing = new THREE.Mesh(ringGeom2, ringMat2);
    innerRing.rotation.y = Math.PI / 3;
    group.add(innerRing);
  } else if (type === 'ice_sentinel') {
    // Tall vertical sniper spindle with optic charge core & twin targeting halos
    const coreGroup = new THREE.Group();
    const topGeom = new THREE.ConeGeometry(0.68, 1.5, 4);
    const topMat = darkMetal(theme.colorHex, 0.4);
    primaryEmissiveMaterials.push(topMat);
    const topMesh = new THREE.Mesh(topGeom, topMat);
    topMesh.position.y = 0.85;
    const { edgesMat: topEdge } = addWireframe(THREE, topMesh, topGeom, theme.colorHex);
    primaryColorMaterials.push(topEdge);
    coreGroup.add(topMesh);

    const botGeom = new THREE.ConeGeometry(0.68, 1.5, 4);
    const botMesh = new THREE.Mesh(botGeom, topMat.clone());
    primaryEmissiveMaterials.push(botMesh.material);
    botMesh.position.y = -0.85;
    botMesh.rotation.x = Math.PI;
    const { edgesMat: botEdge } = addWireframe(THREE, botMesh, botGeom, theme.colorHex);
    primaryColorMaterials.push(botEdge);
    coreGroup.add(botMesh);

    const opticGeom = new THREE.OctahedronGeometry(0.38, 0);
    const opticMat = new THREE.MeshStandardMaterial({
      color: 0xff3366,
      emissive: 0xff3366,
      emissiveIntensity: 1.4,
      metalness: 0.7,
      roughness: 0.1
    });
    chargeCore = new THREE.Mesh(opticGeom, opticMat);
    coreGroup.add(chargeCore);

    core = coreGroup;
    group.add(coreGroup);

    const ringGeom1 = new THREE.TorusGeometry(1.35, 0.032, 12, 40);
    const ringMat1 = neonMetal(theme.colorHexSecondary, 1.1);
    secondaryColorMaterials.push(ringMat1);
    secondaryEmissiveMaterials.push(ringMat1);
    outerRing = new THREE.Mesh(ringGeom1, ringMat1);
    outerRing.rotation.x = Math.PI / 2;
    group.add(outerRing);

    const ringGeom2 = new THREE.TorusGeometry(1.05, 0.025, 12, 32);
    const ringMat2 = neonMetal(0xff3366, 0.9);
    innerRing = new THREE.Mesh(ringGeom2, ringMat2);
    group.add(innerRing);
  } else if (type === 'daemon_spike') {
    // Forward-pointing spearhead rammer with glowing thruster collar
    const spearGeom = new THREE.ConeGeometry(0.82, 2.5, 4);
    spearGeom.rotateX(Math.PI / 2); // Point along +Z so lookAt aims spearhead at player
    const spearMat = darkMetal(0xff5500, 0.45);
    core = new THREE.Mesh(spearGeom, spearMat);
    group.add(core);

    const { edgesMat } = addWireframe(THREE, core, spearGeom, 0xff5522);
    chargeCore = core;

    const collarGeom = new THREE.TorusGeometry(1.1, 0.045, 12, 32);
    const collarMat = neonMetal(theme.colorHexSecondary, 1.2);
    secondaryColorMaterials.push(collarMat);
    secondaryEmissiveMaterials.push(collarMat);
    outerRing = new THREE.Mesh(collarGeom, collarMat);
    outerRing.position.z = -0.55;
    group.add(outerRing);

    const rearFinGeom = new THREE.TorusGeometry(0.65, 0.03, 10, 24);
    const rearFinMat = neonMetal(0xff4422, 1.2);
    innerRing = new THREE.Mesh(rearFinGeom, rearFinMat);
    innerRing.position.z = -1.05;
    group.add(innerRing);
  } else if (type === 'virus_splitter') {
    const centerGeom = new THREE.IcosahedronGeometry(0.55, 0);
    const centerMat = darkMetal(theme.colorHexSecondary, 0.65);
    secondaryEmissiveMaterials.push(centerMat);
    core = new THREE.Mesh(centerGeom, centerMat);
    const { edgesMat } = addWireframe(THREE, core, centerGeom, theme.colorHexBright || theme.colorHex);
    primaryColorMaterials.push(edgesMat);
    group.add(core);

    const ringGeom = new THREE.TorusGeometry(1.45, 0.028, 12, 36);
    const ringMat = neonMetal(theme.colorHex, 1.0);
    primaryColorMaterials.push(ringMat);
    primaryEmissiveMaterials.push(ringMat);
    outerRing = new THREE.Mesh(ringGeom, ringMat);
    group.add(outerRing);

    const subGeom = new THREE.OctahedronGeometry(0.42, 0);
    for (let i = 0; i < 3; i++) {
      const subMat = darkMetal(theme.colorHex, 0.55);
      primaryEmissiveMaterials.push(subMat);
      const subMesh = new THREE.Mesh(subGeom, subMat);
      const angle = (i / 3) * Math.PI * 2;
      subMesh.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 0.45, Math.sin(angle) * 1.15);
      const { edgesMat: subEdge } = addWireframe(THREE, subMesh, subGeom, theme.colorHexSecondary);
      secondaryColorMaterials.push(subEdge);
      group.add(subMesh);
      orbitNodes.push({ mesh: subMesh, angleOffset: angle, radius: 1.15 });
    }
  } else if (type === 'micro_wisp') {
    const coreGeom = new THREE.OctahedronGeometry(0.48, 0);
    const coreMat = darkMetal(theme.colorHex, 0.6);
    primaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    const { edgesMat } = addWireframe(THREE, core, coreGeom, theme.colorHexSecondary);
    secondaryColorMaterials.push(edgesMat);
    group.add(core);

    const ringGeom = new THREE.TorusGeometry(0.78, 0.026, 10, 24);
    const ringMat = neonMetal(theme.colorHexSecondary, 1.2);
    secondaryColorMaterials.push(ringMat);
    secondaryEmissiveMaterials.push(ringMat);
    outerRing = new THREE.Mesh(ringGeom, ringMat);
    outerRing.rotation.x = Math.PI / 3;
    group.add(outerRing);
  } else if (type === 'firewall_bastion') {
    const coreGeom = new THREE.IcosahedronGeometry(0.95, 0);
    const coreMat = darkMetal(theme.colorHexSecondary, 0.55);
    secondaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    const { edgesMat } = addWireframe(THREE, core, coreGeom, theme.colorHex);
    primaryColorMaterials.push(edgesMat);
    group.add(core);

    const ringGeom = new THREE.TorusGeometry(1.45, 0.035, 12, 40);
    const ringMat = neonMetal(theme.colorHex, 1.0);
    primaryColorMaterials.push(ringMat);
    primaryEmissiveMaterials.push(ringMat);
    outerRing = new THREE.Mesh(ringGeom, ringMat);
    outerRing.rotation.x = Math.PI / 2;
    group.add(outerRing);

    // 3 Rotating Neon Shield Plates (part: 'shield' so raycasts can hit/break them!)
    const shieldPivot = new THREE.Group();
    const plateGeom = new THREE.BoxGeometry(1.45, 1.85, 0.16);
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const plateMat = new THREE.MeshStandardMaterial({
        color: 0x061022,
        emissive: theme.colorHex,
        emissiveIntensity: 0.75,
        metalness: 0.9,
        roughness: 0.12,
        transparent: true,
        opacity: 0.86
      });
      primaryEmissiveMaterials.push(plateMat);
      const plate = new THREE.Mesh(plateGeom, plateMat);
      plate.position.set(Math.sin(angle) * 1.85, 0, Math.cos(angle) * 1.85);
      plate.rotation.y = angle;
      const { edgesMat: plateEdge } = addWireframe(THREE, plate, plateGeom, 0x38bdf8);
      shieldPivot.add(plate);
      shieldPlates.push({
        mesh: plate,
        edgeMat: plateEdge,
        hp: ENEMY_ARCHETYPES.firewall_bastion.shieldPlateHp,
        maxHp: ENEMY_ARCHETYPES.firewall_bastion.shieldPlateHp,
        alive: true
      });
    }
    group.add(shieldPivot);
    innerRing = shieldPivot;
  } else if (type === 'glitch_phantom') {
    const coreGeom = new THREE.OctahedronGeometry(0.62, 0);
    const coreMat = darkMetal(theme.colorHexSecondary, 0.8);
    secondaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    const { edgesMat: cEdge } = addWireframe(THREE, core, coreGeom, 0xffffff);
    group.add(core);

    const boxGeom1 = new THREE.BoxGeometry(1.45, 1.45, 1.45);
    const boxMat1 = new THREE.MeshBasicMaterial({ color: theme.colorHex, wireframe: true, transparent: true, opacity: 0.7 });
    primaryColorMaterials.push(boxMat1);
    outerRing = new THREE.Mesh(boxGeom1, boxMat1);
    group.add(outerRing);

    const boxGeom2 = new THREE.BoxGeometry(1.9, 1.9, 1.9);
    const boxMat2 = new THREE.MeshBasicMaterial({ color: theme.colorHexSecondary, wireframe: true, transparent: true, opacity: 0.45 });
    secondaryColorMaterials.push(boxMat2);
    innerRing = new THREE.Mesh(boxGeom2, boxMat2);
    innerRing.rotation.set(0.6, 0.8, 0.3);
    group.add(innerRing);
  } else if (type === 'kernel_warden') {
    // Imposing Sector Mini-Boss (dynamically inherits active color theme / SPECTRUM_FLOW)
    const coreGeom = new THREE.IcosahedronGeometry(1.85, 0);
    const coreMat = darkMetal(theme.colorHexSecondary, 0.55);
    secondaryEmissiveMaterials.push(coreMat);
    core = new THREE.Mesh(coreGeom, coreMat);
    const { edgesMat: coreEdges } = addWireframe(THREE, core, coreGeom, theme.colorHex);
    primaryColorMaterials.push(coreEdges);
    group.add(core);

    const opticGeom = new THREE.OctahedronGeometry(1.05, 0);
    const opticMat = neonMetal(theme.colorHexBright || theme.colorHex, 1.5);
    primaryColorMaterials.push(opticMat);
    primaryEmissiveMaterials.push(opticMat);
    chargeCore = new THREE.Mesh(opticGeom, opticMat);
    group.add(chargeCore);

    const ringGeom1 = new THREE.TorusGeometry(2.75, 0.06, 16, 56);
    const ringMat1 = neonMetal(theme.colorHex, 1.25);
    primaryColorMaterials.push(ringMat1);
    primaryEmissiveMaterials.push(ringMat1);
    outerRing = new THREE.Mesh(ringGeom1, ringMat1);
    outerRing.rotation.x = Math.PI / 3;
    group.add(outerRing);

    const ringGeom2 = new THREE.TorusGeometry(3.35, 0.05, 16, 56);
    const ringMat2 = neonMetal(theme.colorHexSecondary, 1.15);
    secondaryColorMaterials.push(ringMat2);
    secondaryEmissiveMaterials.push(ringMat2);
    innerRing = new THREE.Mesh(ringGeom2, ringMat2);
    innerRing.rotation.y = Math.PI / 4;
    group.add(innerRing);

    // 3 Orbiting Boss Shield Satellites
    const shieldPivot = new THREE.Group();
    const plateGeom = new THREE.BoxGeometry(1.9, 2.2, 0.22);
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const plateMat = new THREE.MeshStandardMaterial({
        color: 0x060916,
        emissive: theme.colorHexSecondary,
        emissiveIntensity: 0.8,
        metalness: 0.9,
        roughness: 0.12,
        transparent: true,
        opacity: 0.84
      });
      secondaryEmissiveMaterials.push(plateMat);
      const plate = new THREE.Mesh(plateGeom, plateMat);
      plate.position.set(Math.sin(angle) * 3.1, 0, Math.cos(angle) * 3.1);
      plate.rotation.y = angle;
      const { edgesMat: plateEdge } = addWireframe(THREE, plate, plateGeom, theme.colorHex);
      primaryColorMaterials.push(plateEdge);
      shieldPivot.add(plate);
      shieldPlates.push({
        mesh: plate,
        edgeMat: plateEdge,
        hp: ENEMY_ARCHETYPES.kernel_warden.shieldPlateHp,
        maxHp: ENEMY_ARCHETYPES.kernel_warden.shieldPlateHp,
        alive: true
      });
    }
    group.add(shieldPivot);
    orbitNodes.push({ mesh: shieldPivot, isPivot: true });
  } else if (type === 'void_seraph') {
    // Winged Orbital Rail-Seraph Boss (inherits active theme / SPECTRUM_FLOW)
    const spineGroup = new THREE.Group();

    const upperConeGeom = new THREE.ConeGeometry(0.95, 2.2, 6);
    const spineMat = darkMetal(theme.colorHexSecondary, 0.52);
    secondaryEmissiveMaterials.push(spineMat);
    const upperCone = new THREE.Mesh(upperConeGeom, spineMat);
    upperCone.position.y = 1.25;
    const { edgesMat: upperEdges } = addWireframe(THREE, upperCone, upperConeGeom, theme.colorHex);
    primaryColorMaterials.push(upperEdges);
    spineGroup.add(upperCone);

    const lowerConeGeom = new THREE.ConeGeometry(0.88, 2.4, 6);
    const lowerCone = new THREE.Mesh(lowerConeGeom, spineMat.clone());
    secondaryEmissiveMaterials.push(lowerCone.material);
    lowerCone.position.y = -1.3;
    lowerCone.rotation.x = Math.PI;
    const { edgesMat: lowerEdges } = addWireframe(THREE, lowerCone, lowerConeGeom, theme.colorHexSecondary);
    secondaryColorMaterials.push(lowerEdges);
    spineGroup.add(lowerCone);

    // Crown crest halo
    const crownGeom = new THREE.TorusGeometry(1.15, 0.055, 8, 6);
    const crownMat = neonMetal(theme.colorHexBright || theme.colorHex, 1.35);
    primaryColorMaterials.push(crownMat);
    primaryEmissiveMaterials.push(crownMat);
    const crown = new THREE.Mesh(crownGeom, crownMat);
    crown.position.y = 2.45;
    crown.rotation.x = Math.PI * 0.42;
    spineGroup.add(crown);

    core = spineGroup;
    group.add(spineGroup);

    // Chest reactor charge prism
    const opticGeom = new THREE.OctahedronGeometry(0.75, 0);
    const opticMat = neonMetal(theme.colorHexBright || theme.colorHex, 1.5);
    primaryColorMaterials.push(opticMat);
    primaryEmissiveMaterials.push(opticMat);
    chargeCore = new THREE.Mesh(opticGeom, opticMat);
    group.add(chargeCore);

    // Articulated swept cyber-wings (left & right, upper + lower blades)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.25);
    wingShape.lineTo(3.4, 1.45);
    wingShape.lineTo(4.1, 0.95);
    wingShape.lineTo(1.5, -0.32);
    wingShape.closePath();
    const wingGeom = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2
    });
    wingGeom.center();

    const lowerWingGeom = new THREE.BoxGeometry(2.7, 0.42, 0.12);
    const veinGeom = new THREE.BoxGeometry(2.85, 0.08, 0.18);

    [-1, 1].forEach(side => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.85, 0.45, -0.15);

      // Upper swept blade
      const upperBladeMat = darkMetal(theme.colorHex, 0.35);
      primaryEmissiveMaterials.push(upperBladeMat);
      const upperBlade = new THREE.Mesh(wingGeom, upperBladeMat);
      upperBlade.position.set(side * 1.9, 0.55, 0);
      if (side < 0) upperBlade.scale.x = -1;
      upperBlade.rotation.z = side * 0.22;
      const { edgesMat: bladeEdge } = addWireframe(THREE, upperBlade, wingGeom, theme.colorHex);
      primaryColorMaterials.push(bladeEdge);
      pivot.add(upperBlade);

      // Neon power vein along upper blade
      const veinMat = neonMetal(theme.colorHexSecondary, 1.25);
      secondaryColorMaterials.push(veinMat);
      secondaryEmissiveMaterials.push(veinMat);
      const vein = new THREE.Mesh(veinGeom, veinMat);
      vein.position.set(side * 1.95, 0.62, 0);
      vein.rotation.z = side * 0.32;
      pivot.add(vein);

      // Lower secondary fin
      const lowerMat = darkMetal(theme.colorHexSecondary, 0.45);
      secondaryEmissiveMaterials.push(lowerMat);
      const lowerBlade = new THREE.Mesh(lowerWingGeom, lowerMat);
      lowerBlade.position.set(side * 1.45, -0.75, -0.1);
      lowerBlade.rotation.z = -side * 0.38;
      const { edgesMat: lowEdge } = addWireframe(THREE, lowerBlade, lowerWingGeom, theme.colorHexSecondary);
      secondaryColorMaterials.push(lowEdge);
      pivot.add(lowerBlade);

      group.add(pivot);
      wingPivots.push({ mesh: pivot, side });
    });

    // Twin counter-rotating gyroscopic halos
    const ringGeom1 = new THREE.TorusGeometry(2.65, 0.05, 14, 52);
    const ringMat1 = neonMetal(theme.colorHex, 1.2);
    primaryColorMaterials.push(ringMat1);
    primaryEmissiveMaterials.push(ringMat1);
    outerRing = new THREE.Mesh(ringGeom1, ringMat1);
    outerRing.rotation.x = Math.PI / 3;
    group.add(outerRing);

    const ringGeom2 = new THREE.TorusGeometry(3.25, 0.042, 14, 52);
    const ringMat2 = neonMetal(theme.colorHexSecondary, 1.1);
    secondaryColorMaterials.push(ringMat2);
    secondaryEmissiveMaterials.push(ringMat2);
    innerRing = new THREE.Mesh(ringGeom2, ringMat2);
    innerRing.rotation.y = Math.PI / 3;
    group.add(innerRing);

    // 3 Orbiting rail pylons
    const pylonGeom = new THREE.OctahedronGeometry(0.45, 0);
    pylonGeom.scale(0.65, 1.75, 0.65);
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const pylonMat = darkMetal(theme.colorHex, 0.6);
      primaryEmissiveMaterials.push(pylonMat);
      const pylon = new THREE.Mesh(pylonGeom, pylonMat);
      pylon.position.set(Math.cos(angle) * 2.95, 0.9, Math.sin(angle) * 2.95);
      const { edgesMat: pylonEdge } = addWireframe(THREE, pylon, pylonGeom, theme.colorHexBright || theme.colorHex);
      primaryColorMaterials.push(pylonEdge);
      group.add(pylon);
      orbitNodes.push({ mesh: pylon, angleOffset: angle, radius: 2.95 });
    }
  } else if (type === 'cyber_trooper' || type === 'cyber_ronin' || type === 'jetpack_trooper') {
    // High-detail Humanoid Cyber-Silhouette Operative (Articulated Pelvis/Hip/Knee/Ankle Rig + Gun/Katana/Jetpack silhouettes)
    const isRonin = type === 'cyber_ronin';
    const isJetpack = type === 'jetpack_trooper';
    const variant = isRonin ? 'katana' : isJetpack ? 'jetpack' : (options.variant || 'laser');
    const brightHex = theme.colorHexBright || theme.colorHex;
    const armorMat = darkMetal(theme.colorHex, 0.34);
    armorMat.userData.baseEmissive = 0.34;
    primaryEmissiveMaterials.push(armorMat);
    const accentTrimMat = neonMetal(theme.colorHex, 1.05);
    accentTrimMat.userData.baseEmissive = 1.05;
    primaryColorMaterials.push(accentTrimMat);
    primaryEmissiveMaterials.push(accentTrimMat);
    const secondaryTrimMat = neonMetal(theme.colorHexSecondary, 1.1);
    secondaryTrimMat.userData.baseEmissive = 1.1;
    secondaryColorMaterials.push(secondaryTrimMat);
    secondaryEmissiveMaterials.push(secondaryTrimMat);

    // Root pelvis pivot positioned so exact leg length (0.45 + 0.45 + 0.09 = 0.99) plants boots at y = 0
    const rootPelvisPivot = new THREE.Group();
    rootPelvisPivot.position.set(0, 0.99, 0);
    group.add(rootPelvisPivot);

    // Lower body pivot rotates independently toward stride/strafe direction
    const lowerBodyPivot = new THREE.Group();
    rootPelvisPivot.add(lowerBodyPivot);

    // Pelvis & Tactical Belt
    const pelvisGeom = new THREE.CylinderGeometry(0.22, 0.17, 0.24, 6);
    const pelvis = new THREE.Mesh(pelvisGeom, armorMat);
    pelvis.position.set(0, 0.05, 0);
    const { edgesMat: pelvisEdge } = addWireframe(THREE, pelvis, pelvisGeom, theme.colorHex, 0.9);
    primaryColorMaterials.push(pelvisEdge);
    lowerBodyPivot.add(pelvis);

    // Upper body torso pivot mounted on pelvis so torso counter-twists toward aim target
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.08, 0);
    rootPelvisPivot.add(torsoPivot);
    core = torsoPivot;

    // Sculpted Armored Cyber-Torso (tapered athletic chest)
    const chestGeom = new THREE.CylinderGeometry(0.32, 0.22, 0.62, 6);
    chestGeom.scale(1.15, 1.0, 0.72);
    const chest = new THREE.Mesh(chestGeom, armorMat);
    chest.position.set(0, 0.44, 0);
    const { edgesMat: chestEdge } = addWireframe(THREE, chest, chestGeom, theme.colorHex, 0.95);
    primaryColorMaterials.push(chestEdge);
    torsoPivot.add(chest);

    // Glowing Chest Reactor Core Slit
    const reactorGeom = new THREE.OctahedronGeometry(0.11, 0);
    reactorGeom.scale(1.3, 0.7, 0.6);
    const reactorMat = neonMetal(brightHex, 1.35);
    reactorMat.userData.baseEmissive = 1.35;
    primaryColorMaterials.push(reactorMat);
    primaryEmissiveMaterials.push(reactorMat);
    const reactor = new THREE.Mesh(reactorGeom, reactorMat);
    reactor.position.set(0, 0.48, 0.19);
    torsoPivot.add(reactor);

    // Angular Shoulder Pauldrons
    [-1, 1].forEach(side => {
      const pauldronGeom = new THREE.BoxGeometry(0.2, 0.16, 0.26);
      const pauldron = new THREE.Mesh(pauldronGeom, armorMat);
      pauldron.position.set(side * 0.4, 0.67, 0);
      pauldron.rotation.z = -side * 0.28;
      const { edgesMat: pEdge } = addWireframe(THREE, pauldron, pauldronGeom, theme.colorHex, 0.92);
      primaryColorMaterials.push(pEdge);
      torsoPivot.add(pauldron);
    });

    // Neck + Faceted Cyber-Helmet + Glowing Visor Slit
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.86, 0.02);
    torsoPivot.add(headPivot);

    const headGeom = new THREE.DodecahedronGeometry(0.19, 0);
    headGeom.scale(0.88, 1.08, 1.02);
    const headMesh = new THREE.Mesh(headGeom, armorMat);
    const { edgesMat: headEdge } = addWireframe(THREE, headMesh, headGeom, theme.colorHex, 0.95);
    primaryColorMaterials.push(headEdge);
    headPivot.add(headMesh);

    const visorGeom = new THREE.BoxGeometry(0.25, 0.055, 0.08);
    const visor = new THREE.Mesh(visorGeom, reactorMat);
    visor.position.set(0, 0.02, 0.155);
    headPivot.add(visor);

    if (isRonin) {
      // Swept Cyber-Ronin V-Crest / Oni Horns on helmet for instant melee silhouette recognition
      const crestGeom = new THREE.BoxGeometry(0.032, 0.22, 0.075);
      [-1, 1].forEach(side => {
        const crest = new THREE.Mesh(crestGeom, secondaryTrimMat);
        crest.position.set(side * 0.11, 0.18, 0.09);
        crest.rotation.z = -side * 0.48;
        crest.rotation.x = -0.35;
        const { edgesMat: crestEdge } = addWireframe(THREE, crest, crestGeom, brightHex, 0.95);
        primaryColorMaterials.push(crestEdge);
        headPivot.add(crest);
      });
    }

    const jetFlames = [];
    if (isJetpack) {
      // Dual-Thruster Cyber-Jetpack mounted to torso back with wide vector pods & vivid theme plasma plumes
      const packGroup = new THREE.Group();
      packGroup.position.set(0, 0.46, -0.22);
      torsoPivot.add(packGroup);

      const packCoreGeom = new THREE.BoxGeometry(0.36, 0.44, 0.18);
      const packCore = new THREE.Mesh(packCoreGeom, armorMat);
      const { edgesMat: packEdge } = addWireframe(THREE, packCore, packCoreGeom, theme.colorHexSecondary, 0.95);
      secondaryColorMaterials.push(packEdge);
      packGroup.add(packCore);

      const thrusterGeom = new THREE.CylinderGeometry(0.085, 0.115, 0.42, 8);
      const wingletGeom = new THREE.BoxGeometry(0.34, 0.055, 0.2);

      // Outer theme-colored plasma plume + inner bright core cone (both unlit so always crisp)
      const outerFlameGeom = new THREE.ConeGeometry(0.17, 1.45, 10);
      outerFlameGeom.rotateX(Math.PI);
      outerFlameGeom.translate(0, -0.725, 0);

      const innerFlameGeom = new THREE.ConeGeometry(0.09, 0.92, 8);
      innerFlameGeom.rotateX(Math.PI);
      innerFlameGeom.translate(0, -0.46, 0);

      const jetOuterMat = new THREE.MeshBasicMaterial({
        color: theme.colorHex,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      primaryColorMaterials.push(jetOuterMat);

      const jetInnerMat = new THREE.MeshBasicMaterial({
        color: theme.colorHexSecondary,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      secondaryColorMaterials.push(jetInnerMat);

      [-1, 1].forEach(side => {
        const pod = new THREE.Mesh(thrusterGeom, armorMat);
        pod.position.set(side * 0.32, -0.02, -0.03);
        pod.rotation.z = -side * 0.24;
        pod.rotation.x = 0.14;
        const { edgesMat: podEdge } = addWireframe(THREE, pod, thrusterGeom, brightHex, 0.92);
        primaryColorMaterials.push(podEdge);
        packGroup.add(pod);

        const winglet = new THREE.Mesh(wingletGeom, secondaryTrimMat);
        winglet.position.set(side * 0.38, 0.18, -0.04);
        winglet.rotation.z = side * 0.36;
        packGroup.add(winglet);

        const flameGroup = new THREE.Group();
        flameGroup.position.set(0, -0.21, 0);
        flameGroup.visible = false;

        const outerFlame = new THREE.Mesh(outerFlameGeom, jetOuterMat);
        const innerFlame = new THREE.Mesh(innerFlameGeom, jetInnerMat);
        flameGroup.add(outerFlame, innerFlame);

        pod.add(flameGroup);
        jetFlames.push(flameGroup);
      });

      // Helmet aerial antenna fin
      const finGeom = new THREE.BoxGeometry(0.03, 0.18, 0.14);
      const fin = new THREE.Mesh(finGeom, secondaryTrimMat);
      fin.position.set(0, 0.21, -0.04);
      fin.rotation.x = -0.32;
      headPivot.add(fin);
    }

    // Fully Articulated Left & Right Legs (Hip -> Thigh -> Knee -> Shin -> Ankle -> Boot)
    const makeLeg = (side) => {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.15, 0, 0);
      lowerBodyPivot.add(hipPivot);

      const thighGeom = new THREE.CylinderGeometry(0.095, 0.076, 0.45, 6);
      const thigh = new THREE.Mesh(thighGeom, armorMat);
      thigh.position.set(0, -0.225, 0);
      const { edgesMat: thighEdge } = addWireframe(THREE, thigh, thighGeom, theme.colorHex, 0.88);
      primaryColorMaterials.push(thighEdge);
      hipPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.45, 0);
      hipPivot.add(kneePivot);

      const kneeGeom = new THREE.BoxGeometry(0.13, 0.1, 0.13);
      const knee = new THREE.Mesh(kneeGeom, secondaryTrimMat);
      knee.position.set(0, 0, 0.035);
      kneePivot.add(knee);

      const shinGeom = new THREE.CylinderGeometry(0.078, 0.06, 0.45, 6);
      const shin = new THREE.Mesh(shinGeom, armorMat);
      shin.position.set(0, -0.225, 0);
      const { edgesMat: shinEdge } = addWireframe(THREE, shin, shinGeom, theme.colorHex, 0.88);
      primaryColorMaterials.push(shinEdge);
      kneePivot.add(shin);

      const anklePivot = new THREE.Group();
      anklePivot.position.set(0, -0.45, 0);
      kneePivot.add(anklePivot);

      const bootGeom = new THREE.BoxGeometry(0.13, 0.09, 0.24);
      const boot = new THREE.Mesh(bootGeom, armorMat);
      boot.position.set(0, -0.045, 0.055);
      const { edgesMat: bootEdge } = addWireframe(THREE, boot, bootGeom, theme.colorHex, 0.9);
      primaryColorMaterials.push(bootEdge);
      anklePivot.add(boot);

      return { hipPivot, kneePivot, anklePivot };
    };
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Articulated Arms (Gun grip for troopers vs agile katana guard for Cyber-Ronin)
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(-0.37, 0.61, 0.04);
    torsoPivot.add(rightArmPivot);

    const rUpperArmGeom = new THREE.CylinderGeometry(0.068, 0.058, 0.34, 6);
    rUpperArmGeom.rotateX(isRonin ? Math.PI * 0.34 : Math.PI * 0.42);
    const rUpperArm = new THREE.Mesh(rUpperArmGeom, armorMat);
    rUpperArm.position.set(isRonin ? 0.01 : 0.03, -0.08, 0.14);
    const { edgesMat: rArmEdge } = addWireframe(THREE, rUpperArm, rUpperArmGeom, theme.colorHex, 0.85);
    primaryColorMaterials.push(rArmEdge);
    rightArmPivot.add(rUpperArm);

    const rForearmGeom = new THREE.CylinderGeometry(0.056, 0.048, 0.34, 6);
    rForearmGeom.rotateX(isRonin ? Math.PI * 0.44 : Math.PI * 0.5);
    const rForearm = new THREE.Mesh(rForearmGeom, armorMat);
    rForearm.position.set(isRonin ? 0.05 : 0.12, -0.14, 0.38);
    const { edgesMat: rForeEdge } = addWireframe(THREE, rForearm, rForearmGeom, theme.colorHex, 0.85);
    primaryColorMaterials.push(rForeEdge);
    rightArmPivot.add(rForearm);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(0.37, 0.61, 0.04);
    torsoPivot.add(leftArmPivot);

    const lUpperArmGeom = new THREE.CylinderGeometry(0.068, 0.058, 0.34, 6);
    lUpperArmGeom.rotateX(isRonin ? Math.PI * 0.22 : Math.PI * 0.42);
    const lUpperArm = new THREE.Mesh(lUpperArmGeom, armorMat);
    lUpperArm.position.set(isRonin ? 0.03 : -0.08, isRonin ? -0.12 : -0.09, isRonin ? 0.08 : 0.16);
    lUpperArm.rotation.y = isRonin ? 0.15 : -0.35;
    const { edgesMat: lArmEdge } = addWireframe(THREE, lUpperArm, lUpperArmGeom, theme.colorHex, 0.85);
    primaryColorMaterials.push(lArmEdge);
    leftArmPivot.add(lUpperArm);

    const lForearmGeom = new THREE.CylinderGeometry(0.056, 0.048, 0.34, 6);
    lForearmGeom.rotateX(isRonin ? Math.PI * 0.36 : Math.PI * 0.5);
    const lForearm = new THREE.Mesh(lForearmGeom, armorMat);
    lForearm.position.set(isRonin ? 0.06 : -0.26, isRonin ? -0.22 : -0.14, isRonin ? 0.24 : 0.42);
    lForearm.rotation.y = isRonin ? 0.2 : -0.55;
    const { edgesMat: lForeEdge } = addWireframe(THREE, lForearm, lForearmGeom, theme.colorHex, 0.85);
    primaryColorMaterials.push(lForeEdge);
    leftArmPivot.add(lForearm);

    // 3D Weapon Mounted in Operative's Hands (Laser Rifle, MP/SMG, Shotgun, or Cyber-Katana)
    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(isRonin ? 0.07 : 0.16, isRonin ? -0.13 : -0.12, isRonin ? 0.5 : 0.48);
    rightArmPivot.add(weaponPivot);

    const gunBodyMat = darkMetal(theme.colorHexSecondary, 0.45);
    secondaryEmissiveMaterials.push(gunBodyMat);
    let muzzleZ = 0.55;
    let muzzleY = 0.02;

    if (variant === 'katana') {
      // High-Detail Cyber-Katana with wrapped hilt, neon tsuba guard, dark spine & glowing plasma edge
      const hiltGeom = new THREE.CylinderGeometry(0.026, 0.03, 0.32, 6);
      hiltGeom.rotateX(Math.PI * 0.2);
      const hilt = new THREE.Mesh(hiltGeom, armorMat);
      hilt.position.set(0, -0.02, 0.02);
      const { edgesMat: hiltEdge } = addWireframe(THREE, hilt, hiltGeom, theme.colorHex, 0.9);
      primaryColorMaterials.push(hiltEdge);
      weaponPivot.add(hilt);

      const tsubaGeom = new THREE.BoxGeometry(0.11, 0.024, 0.11);
      const tsuba = new THREE.Mesh(tsubaGeom, secondaryTrimMat);
      tsuba.position.set(0, 0.09, 0.11);
      tsuba.rotation.x = Math.PI * 0.2;
      weaponPivot.add(tsuba);

      const bladeGroup = new THREE.Group();
      bladeGroup.position.set(0, 0.11, 0.13);
      bladeGroup.rotation.x = Math.PI * 0.22;
      weaponPivot.add(bladeGroup);

      const spineGeom = new THREE.BoxGeometry(0.022, 1.28, 0.048);
      const spine = new THREE.Mesh(spineGeom, gunBodyMat);
      spine.position.set(0, 0.64, 0);
      const { edgesMat: spineEdge } = addWireframe(THREE, spine, spineGeom, brightHex, 0.95);
      primaryColorMaterials.push(spineEdge);
      bladeGroup.add(spine);

      const edgeGeom = new THREE.BoxGeometry(0.012, 1.32, 0.026);
      const edge = new THREE.Mesh(edgeGeom, reactorMat);
      edge.position.set(0, 0.66, 0.032);
      bladeGroup.add(edge);

      const tipGeom = new THREE.ConeGeometry(0.032, 0.22, 4);
      const tip = new THREE.Mesh(tipGeom, reactorMat);
      tip.position.set(0, 1.38, 0.012);
      bladeGroup.add(tip);

      muzzleY = 0.88;
      muzzleZ = 0.72;
    } else if (variant === 'laser') {
      // Long Precision Laser Rifle
      const recGeom = new THREE.BoxGeometry(0.085, 0.14, 0.52);
      const rec = new THREE.Mesh(recGeom, gunBodyMat);
      rec.position.set(0, 0, 0.1);
      const { edgesMat: recEdge } = addWireframe(THREE, rec, recGeom, theme.colorHex, 0.95);
      primaryColorMaterials.push(recEdge);
      weaponPivot.add(rec);

      const barrelGeom = new THREE.CylinderGeometry(0.024, 0.028, 0.72, 8);
      barrelGeom.rotateX(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeom, accentTrimMat);
      barrel.position.set(0, 0.025, 0.54);
      weaponPivot.add(barrel);

      const scopeGeom = new THREE.CylinderGeometry(0.026, 0.03, 0.24, 8);
      scopeGeom.rotateX(Math.PI / 2);
      const scope = new THREE.Mesh(scopeGeom, armorMat);
      scope.position.set(0, 0.105, 0.14);
      weaponPivot.add(scope);
      muzzleZ = 0.92;
    } else if (variant === 'smg') {
      // Compact High-ROF Laser MP / SMG
      const smgBodyGeom = new THREE.BoxGeometry(0.08, 0.13, 0.36);
      const smgBody = new THREE.Mesh(smgBodyGeom, gunBodyMat);
      smgBody.position.set(0, 0, 0.08);
      const { edgesMat: smgEdge } = addWireframe(THREE, smgBody, smgBodyGeom, theme.colorHexSecondary, 0.95);
      secondaryColorMaterials.push(smgEdge);
      weaponPivot.add(smgBody);

      const shroudGeom = new THREE.CylinderGeometry(0.026, 0.026, 0.28, 6);
      shroudGeom.rotateX(Math.PI / 2);
      const shroud = new THREE.Mesh(shroudGeom, secondaryTrimMat);
      shroud.position.set(0, 0.02, 0.34);
      weaponPivot.add(shroud);

      // Extended angled SMG plasma magazine
      const magGeom = new THREE.BoxGeometry(0.042, 0.24, 0.065);
      const mag = new THREE.Mesh(magGeom, accentTrimMat);
      mag.position.set(0, -0.14, 0.14);
      mag.rotation.x = 0.24;
      weaponPivot.add(mag);
      muzzleZ = 0.5;
    } else if (variant === 'jetpack') {
      // Compact High-Velocity Aerial Plasma Carbine
      const carbineGeom = new THREE.BoxGeometry(0.085, 0.13, 0.42);
      const carbine = new THREE.Mesh(carbineGeom, gunBodyMat);
      carbine.position.set(0, 0, 0.1);
      const { edgesMat: carbEdge } = addWireframe(THREE, carbine, carbineGeom, brightHex, 0.95);
      primaryColorMaterials.push(carbEdge);
      weaponPivot.add(carbine);

      const railBarrelGeom = new THREE.CylinderGeometry(0.024, 0.026, 0.44, 8);
      railBarrelGeom.rotateX(Math.PI / 2);
      const railBarrel = new THREE.Mesh(railBarrelGeom, secondaryTrimMat);
      railBarrel.position.set(0, 0.02, 0.44);
      weaponPivot.add(railBarrel);

      const finTopGeom = new THREE.BoxGeometry(0.03, 0.06, 0.24);
      const finTop = new THREE.Mesh(finTopGeom, accentTrimMat);
      finTop.position.set(0, 0.09, 0.16);
      weaponPivot.add(finTop);
      muzzleZ = 0.68;
    } else {
      // Heavy Twin-Tube Cyber Shotgun
      const sgBodyGeom = new THREE.BoxGeometry(0.115, 0.15, 0.44);
      const sgBody = new THREE.Mesh(sgBodyGeom, gunBodyMat);
      sgBody.position.set(0, 0, 0.1);
      const { edgesMat: sgEdge } = addWireframe(THREE, sgBody, sgBodyGeom, brightHex, 0.95);
      primaryColorMaterials.push(sgEdge);
      weaponPivot.add(sgBody);

      [0.04, -0.01].forEach(by => {
        const tubeGeom = new THREE.CylinderGeometry(0.026, 0.026, 0.46, 8);
        tubeGeom.rotateX(Math.PI / 2);
        const tube = new THREE.Mesh(tubeGeom, accentTrimMat);
        tube.position.set(0, by, 0.46);
        weaponPivot.add(tube);
      });

      const pumpGeom = new THREE.BoxGeometry(0.1, 0.07, 0.24);
      const pump = new THREE.Mesh(pumpGeom, secondaryTrimMat);
      pump.position.set(0, -0.045, 0.36);
      weaponPivot.add(pump);
      muzzleZ = 0.72;
    }

    // Muzzle / Blade-Tip Charge & Flash Core
    const muzzleGeom = new THREE.OctahedronGeometry(isRonin ? 0.07 : 0.085, 0);
    const muzzleMat = neonMetal(brightHex, 1.45);
    muzzleMat.userData.baseEmissive = 1.45;
    primaryColorMaterials.push(muzzleMat);
    primaryEmissiveMaterials.push(muzzleMat);
    const muzzleFlashMesh = new THREE.Mesh(muzzleGeom, muzzleMat);
    muzzleFlashMesh.position.set(0, muzzleY, muzzleZ);
    muzzleFlashMesh.scale.setScalar(isRonin ? 0.35 : 0.55);
    weaponPivot.add(muzzleFlashMesh);
    chargeCore = muzzleFlashMesh;

    humanoidRig = {
      rootPelvisPivot,
      lowerBodyPivot,
      torsoPivot,
      headPivot,
      leftHipPivot: leftLeg.hipPivot,
      leftKneePivot: leftLeg.kneePivot,
      leftAnklePivot: leftLeg.anklePivot,
      rightHipPivot: rightLeg.hipPivot,
      rightKneePivot: rightLeg.kneePivot,
      rightAnklePivot: rightLeg.anklePivot,
      leftArmPivot,
      rightArmPivot,
      weaponPivot,
      muzzleFlashMesh,
      jetFlames
    };
  }

  // Assign userData on every child so raycasts identify enemy id + part ('shield' vs 'core')
  const shieldSet = new Set(shieldPlates.map(s => s.mesh));
  group.userData = { type: 'enemy', id, part: 'core' };
  group.traverse(child => {
    let isShield = false;
    let cur = child;
    while (cur && cur !== group) {
      if (shieldSet.has(cur)) {
        isShield = true;
        break;
      }
      cur = cur.parent;
    }
    child.userData = {
      type: 'enemy',
      id,
      part: isShield ? 'shield' : 'core'
    };
  });

  return {
    group,
    core,
    outerRing,
    innerRing,
    symbolSprite,
    chargeCore,
    orbitNodes,
    wingPivots,
    humanoidRig,
    shieldPlates,
    primaryColorMaterials,
    primaryEmissiveMaterials,
    secondaryColorMaterials,
    secondaryEmissiveMaterials,
    char: enemyChar,
    canvas: enemyCanvas,
    texture: enemyTexture
  };
}
