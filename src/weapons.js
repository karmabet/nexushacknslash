// Procedural Edel-Neon 3D first-person weapon models (Blaster Pistol, Scatter Shotgun, Rail Accelerator, Cyber-Katana).

function createExtrudedProfile(THREE, points, depth, bevel = true, uvScale = 3.2) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel,
    bevelThickness: bevel ? 0.01 : 0,
    bevelSize: bevel ? 0.008 : 0,
    bevelSegments: bevel ? 2 : 1
  });
  // Center along Z, then rotate +90deg around Y so +shapeX points forward (-Z in camera space)
  geom.translate(0, 0, -depth / 2);
  geom.rotateY(Math.PI / 2);
  geom.computeVertexNormals();

  // Scale UVs so extruded weapon chassis & katana blades display crisp Matrix code density
  const uv = geom.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * uvScale, uv.getY(i) * uvScale);
    }
    uv.needsUpdate = true;
  }
  return geom;
}

function addNeonEdges(THREE, parentMesh, geom, colorHex, tracker) {
  const edges = new THREE.EdgesGeometry(geom, 24);
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.42
  });
  if (tracker) tracker.push(mat);
  const lines = new THREE.LineSegments(edges, mat);
  parentMesh.add(lines);
  return lines;
}

export function buildWeaponArsenal(THREE, currentTheme, weaponTexture) {
  const root = new THREE.Group();
  const primaryColorMaterials = [];
  const secondaryColorMaterials = [];
  const primaryEmissiveMaterials = [];
  const brightEmissiveMaterials = [];
  const secondaryEmissiveMaterials = [];

  const createMetalMat = (tint = 0x050812, emissiveHex = currentTheme.colorHex, emissiveInt = 0.62, trackBucket = null) => {
    const mat = new THREE.MeshLambertMaterial({
      color: tint,
      reflectivity: 0,
      emissive: emissiveHex,
      emissiveMap: weaponTexture,
      emissiveIntensity: emissiveInt
    });
    if (trackBucket) trackBucket.push(mat);
    return mat;
  };

  const createMatrixMat = (emissiveHex, intensity = 1.08, trackBucket = null) => {
    const mat = new THREE.MeshLambertMaterial({
      color: 0x050812,
      reflectivity: 0,
      map: weaponTexture,
      emissiveMap: weaponTexture,
      emissive: emissiveHex,
      emissiveIntensity: intensity,
      transparent: true,
      opacity: 0.96
    });
    if (trackBucket) trackBucket.push(mat);
    return mat;
  };

  const createGlowMat = (colorHex, intensity = 0.82, trackBucket = null, opacity = 0.92) => {
    const mat = new THREE.MeshLambertMaterial({
      color: 0x060a14,
      reflectivity: 0,
      emissive: colorHex,
      emissiveIntensity: intensity,
      transparent: opacity < 1,
      opacity
    });
    if (trackBucket) trackBucket.push(mat);
    return mat;
  };

  const themeSecondaryHex = currentTheme.colorHexSecondary || currentTheme.colorHex;
  const themeBrightHex = currentTheme.colorHexBright || currentTheme.colorHex;

  // =========================================================================
  // 1. CYBER_BLASTER: Sculpted Sleek Cyber-Pistol (non-blocky chamfered slide)
  // =========================================================================
  const blasterGroup = new THREE.Group();

  // Main upper sculpted slide profile (shapeX: -0.24 rear -> +0.34 muzzle)
  const slideGeom = createExtrudedProfile(THREE, [
    [-0.22, 0.01],
    [0.34, 0.01],
    [0.30, 0.085],
    [0.24, 0.095],
    [-0.20, 0.095],
    [-0.24, 0.06]
  ], 0.072, true);
  const slideMat = createMetalMat(0x070b18, currentTheme.colorHex, 0.64, primaryEmissiveMaterials);
  const slideMesh = new THREE.Mesh(slideGeom, slideMat);
  addNeonEdges(THREE, slideMesh, slideGeom, currentTheme.colorHex, primaryColorMaterials);
  blasterGroup.add(slideMesh);

  // Lower sculpted receiver + angled dust cover
  const frameGeom = createExtrudedProfile(THREE, [
    [-0.19, -0.055],
    [0.23, -0.055],
    [0.28, 0.012],
    [-0.21, 0.012]
  ], 0.064, true);
  const frameMat = createMetalMat(0x04060e, themeSecondaryHex, 0.56, secondaryEmissiveMaterials);
  const frameMesh = new THREE.Mesh(frameGeom, frameMat);
  blasterGroup.add(frameMesh);

  // Angled ergonomic pistol grip
  const gripGeom = createExtrudedProfile(THREE, [
    [-0.21, -0.21],
    [-0.11, -0.21],
    [-0.07, -0.04],
    [-0.17, -0.04]
  ], 0.056, true);
  const gripMat = createMetalMat(0x050711, currentTheme.colorHex, 0.52, primaryEmissiveMaterials);
  const gripMesh = new THREE.Mesh(gripGeom, gripMat);
  blasterGroup.add(gripMesh);

  // Completely non-reflective matte rear slide backplate facing the camera
  const rearCapMat = new THREE.MeshLambertMaterial({
    color: 0x04060c,
    reflectivity: 0,
    emissive: currentTheme.colorHex,
    emissiveIntensity: 0.08
  });
  primaryEmissiveMaterials.push(rearCapMat);
  const rearCap = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.078, 0.022), rearCapMat);
  rearCap.position.set(0, 0.052, 0.236);
  blasterGroup.add(rearCap);

  // Grip neon side insert strip (recessed along grip sides rather than reflecting off the backstrap)
  const gripStripGeom = new THREE.BoxGeometry(0.062, 0.105, 0.018);
  const gripStripMat = createMatrixMat(currentTheme.colorHex, 0.82, primaryEmissiveMaterials);
  const gripStrip = new THREE.Mesh(gripStripGeom, gripStripMat);
  gripStrip.position.set(0, -0.125, 0.132);
  gripStrip.rotation.x = 0.24;
  blasterGroup.add(gripStrip);

  // Sculpted trigger guard
  const guardGeom = createExtrudedProfile(THREE, [
    [-0.09, -0.05],
    [0.03, -0.05],
    [0.01, -0.105],
    [-0.08, -0.105],
    [-0.07, -0.09],
    [-0.005, -0.09],
    [0.008, -0.062],
    [-0.085, -0.062]
  ], 0.028, false);
  const guardMesh = new THREE.Mesh(guardGeom, frameMat);
  blasterGroup.add(guardMesh);

  // Exposed glowing cyber barrel & muzzle ring
  const pBarrelGeom = new THREE.CylinderGeometry(0.016, 0.018, 0.42, 10);
  pBarrelGeom.rotateX(Math.PI / 2);
  const pBarrelMat = createMatrixMat(themeBrightHex, 1.12, brightEmissiveMaterials);
  const pBarrel = new THREE.Mesh(pBarrelGeom, pBarrelMat);
  pBarrel.position.set(0, 0.048, -0.18);
  blasterGroup.add(pBarrel);

  const pMuzzleRingGeom = new THREE.TorusGeometry(0.024, 0.005, 8, 16);
  const pMuzzleMat = createGlowMat(themeBrightHex, 0.85, brightEmissiveMaterials);
  const pMuzzleRing = new THREE.Mesh(pMuzzleRingGeom, pMuzzleMat);
  pMuzzleRing.position.set(0, 0.048, -0.37);
  blasterGroup.add(pMuzzleRing);

  // Side energy rails along slide (Matrix infused)
  [-1, 1].forEach(side => {
    const railGeom = new THREE.BoxGeometry(0.008, 0.016, 0.36);
    const railMat = createMatrixMat(currentTheme.colorHex, 1.02, primaryEmissiveMaterials);
    const rail = new THREE.Mesh(railGeom, railMat);
    rail.position.set(side * 0.044, 0.052, -0.06);
    blasterGroup.add(rail);
  });

  // Underbarrel compact laser module
  const laserPodGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8);
  laserPodGeom.rotateX(Math.PI / 2);
  const laserPod = new THREE.Mesh(laserPodGeom, frameMat);
  laserPod.position.set(0, -0.045, -0.16);
  blasterGroup.add(laserPod);

  // Top Holographic Micro-Reflex Optic
  const opticBaseGeom = createExtrudedProfile(THREE, [
    [-0.14, 0.095],
    [-0.02, 0.095],
    [-0.035, 0.145],
    [-0.06, 0.145],
    [-0.055, 0.112],
    [-0.115, 0.112],
    [-0.125, 0.142],
    [-0.145, 0.142]
  ], 0.048, false);
  const opticFrame = new THREE.Mesh(opticBaseGeom, slideMat);
  blasterGroup.add(opticFrame);

  const holoGlassGeom = new THREE.PlaneGeometry(0.038, 0.028);
  const holoGlassMat = new THREE.MeshBasicMaterial({
    color: themeBrightHex,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide
  });
  brightEmissiveMaterials.push(holoGlassMat);
  const holoGlass = new THREE.Mesh(holoGlassGeom, holoGlassMat);
  holoGlass.position.set(0, 0.125, 0.075);
  blasterGroup.add(holoGlass);

  const holoDotGeom = new THREE.SphereGeometry(0.004, 8, 8);
  const holoDot = new THREE.Mesh(holoDotGeom, createGlowMat(themeBrightHex, 1.0, brightEmissiveMaterials));
  holoDot.position.set(0, 0.125, 0.074);
  blasterGroup.add(holoDot);

  // =========================================================================
  // 2. SCATTER_PULSE: Twin-Core Plasma Breacher Shotgun (Dynamic Theme + Matrix)
  // =========================================================================
  const scatterGroup = new THREE.Group();

  // Muscular beveled breacher receiver
  const sBodyGeom = createExtrudedProfile(THREE, [
    [-0.28, -0.045],
    [0.24, -0.045],
    [0.34, 0.02],
    [0.30, 0.11],
    [-0.24, 0.11],
    [-0.30, 0.04]
  ], 0.105, true);
  const sBodyMat = createMetalMat(0x060b18, currentTheme.colorHex, 0.64, primaryEmissiveMaterials);
  const sBodyMesh = new THREE.Mesh(sBodyGeom, sBodyMat);
  addNeonEdges(THREE, sBodyMesh, sBodyGeom, themeSecondaryHex, secondaryColorMaterials);
  scatterGroup.add(sBodyMesh);

  // Angled pump-action forend
  const pumpGeom = createExtrudedProfile(THREE, [
    [0.06, -0.072],
    [0.29, -0.072],
    [0.31, -0.025],
    [0.05, -0.025]
  ], 0.095, true);
  const pumpMat = createMetalMat(0x040711, themeSecondaryHex, 0.58, secondaryEmissiveMaterials);
  const pumpMesh = new THREE.Mesh(pumpGeom, pumpMat);
  addNeonEdges(THREE, pumpMesh, pumpGeom, currentTheme.colorHex, primaryColorMaterials);
  scatterGroup.add(pumpMesh);

  // Rear grip
  const sGrip = new THREE.Mesh(gripGeom, gripMat);
  sGrip.position.set(0, 0, 0.06);
  scatterGroup.add(sGrip);

  // Twin stacked glowing plasma barrels + hexagonal flared chokes (dynamic theme)
  [0.068, 0.015].forEach((by, bIdx) => {
    const bGeom = new THREE.CylinderGeometry(0.024, 0.024, 0.5, 8);
    bGeom.rotateX(Math.PI / 2);
    const bMat = createMatrixMat(bIdx === 0 ? themeBrightHex : currentTheme.colorHex, 1.08, bIdx === 0 ? brightEmissiveMaterials : primaryEmissiveMaterials);
    const bMesh = new THREE.Mesh(bGeom, bMat);
    bMesh.position.set(0, by, -0.22);
    scatterGroup.add(bMesh);

    const chokeGeom = new THREE.CylinderGeometry(0.033, 0.025, 0.08, 6);
    chokeGeom.rotateX(Math.PI / 2);
    const choke = new THREE.Mesh(chokeGeom, createMetalMat(0x091020, themeSecondaryHex, 0.62, secondaryEmissiveMaterials));
    choke.position.set(0, by, -0.46);
    scatterGroup.add(choke);
  });

  // Side plasma drum coils (dynamic secondary theme + matrix code)
  const scatterCells = [];
  [-1, 1].forEach(side => {
    const cellGeom = new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10);
    cellGeom.rotateX(Math.PI / 2);
    const cellMat = createMatrixMat(themeSecondaryHex, 1.1, secondaryEmissiveMaterials);
    const cell = new THREE.Mesh(cellGeom, cellMat);
    cell.position.set(side * 0.066, 0.028, -0.02);
    scatterGroup.add(cell);
    scatterCells.push(cell);
  });

  // Wide holographic ring sight on top
  const sSightRingGeom = new THREE.TorusGeometry(0.034, 0.006, 8, 20);
  const sSightRing = new THREE.Mesh(sSightRingGeom, createGlowMat(themeBrightHex, 0.82, brightEmissiveMaterials));
  sSightRing.position.set(0, 0.145, 0.04);
  scatterGroup.add(sSightRing);

  // =========================================================================
  // 3. RAIL_BEAM: Split-Prong Electromagnetic Accelerator Rifle (Dynamic Theme + Matrix)
  // =========================================================================
  const railGroup = new THREE.Group();

  // Rear receiver housing
  const rRearGeom = createExtrudedProfile(THREE, [
    [-0.30, -0.04],
    [0.08, -0.04],
    [0.14, 0.095],
    [-0.26, 0.095],
    [-0.32, 0.03]
  ], 0.084, true);
  const rRearMat = createMetalMat(0x080716, currentTheme.colorHex, 0.64, primaryEmissiveMaterials);
  const rRearMesh = new THREE.Mesh(rRearGeom, rRearMat);
  addNeonEdges(THREE, rRearMesh, rRearGeom, themeSecondaryHex, secondaryColorMaterials);
  railGroup.add(rRearMesh);

  // Upper & lower split electromagnetic rail prongs extending forward
  const rUpperProngGeom = createExtrudedProfile(THREE, [
    [0.06, 0.056],
    [0.54, 0.046],
    [0.58, 0.072],
    [0.06, 0.092]
  ], 0.058, true);
  const rUpperProng = new THREE.Mesh(rUpperProngGeom, rRearMat);
  addNeonEdges(THREE, rUpperProng, rUpperProngGeom, themeSecondaryHex, secondaryColorMaterials);
  railGroup.add(rUpperProng);

  const rLowerProngGeom = createExtrudedProfile(THREE, [
    [0.06, -0.032],
    [0.50, -0.022],
    [0.54, 0.002],
    [0.06, 0.002]
  ], 0.058, true);
  const rLowerProng = new THREE.Mesh(rLowerProngGeom, rRearMat);
  addNeonEdges(THREE, rLowerProng, rLowerProngGeom, themeSecondaryHex, secondaryColorMaterials);
  railGroup.add(rLowerProng);

  // Suspended glowing accelerator core rod between prongs
  const rCoreGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.62, 10);
  rCoreGeom.rotateX(Math.PI / 2);
  const rCore = new THREE.Mesh(rCoreGeom, createMatrixMat(themeBrightHex, 1.15, brightEmissiveMaterials));
  rCore.position.set(0, 0.028, -0.26);
  railGroup.add(rCore);

  // 3 rotating accelerator coils around the split rails
  const railRings = [];
  [-0.22, -0.35, -0.48].forEach((rz, idx) => {
    const ringGeom = new THREE.TorusGeometry(0.056 - idx * 0.004, 0.006, 8, 6);
    const ringMat = createGlowMat(themeSecondaryHex, 0.82, secondaryEmissiveMaterials);
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.set(0, 0.028, rz);
    railGroup.add(ring);
    railRings.push(ring);
  });

  // Precision optic tube on top
  const rScopeGeom = new THREE.CylinderGeometry(0.02, 0.024, 0.24, 10);
  rScopeGeom.rotateX(Math.PI / 2);
  const rScope = new THREE.Mesh(rScopeGeom, frameMat);
  rScope.position.set(0, 0.132, 0.03);
  railGroup.add(rScope);

  const rScopeLens = new THREE.Mesh(
    new THREE.TorusGeometry(0.021, 0.004, 8, 16),
    createGlowMat(themeBrightHex, 0.85, brightEmissiveMaterials)
  );
  rScopeLens.position.set(0, 0.132, 0.15);
  railGroup.add(rScopeLens);

  const rGrip = new THREE.Mesh(gripGeom, gripMat);
  rGrip.position.set(0, 0, 0.06);
  railGroup.add(rGrip);

  // =========================================================================
  // 4. CYBER_KATANA: Sculpted Monomolecular Plasma Blade (Slash & Parry)
  // =========================================================================
  const katanaGroup = new THREE.Group();

  // Sculpted wrapped hilt (Tsuka)
  const kHiltGeom = createExtrudedProfile(THREE, [
    [-0.02, -0.22],
    [0.02, -0.22],
    [0.018, 0.0],
    [-0.018, 0.0]
  ], 0.028, true);
  const kHiltMat = createMetalMat(0x050712, currentTheme.colorHex, 0.52, primaryEmissiveMaterials);
  const kHilt = new THREE.Mesh(kHiltGeom, kHiltMat);
  katanaGroup.add(kHilt);

  // Glowing hilt collar ring (Fuchi)
  const kCollarGeom = new THREE.BoxGeometry(0.036, 0.018, 0.044);
  const kCollar = new THREE.Mesh(kCollarGeom, createGlowMat(themeSecondaryHex, 0.78, secondaryEmissiveMaterials));
  kCollar.position.set(0, -0.015, 0);
  katanaGroup.add(kCollar);

  // Angular hexagonal Tsuba crossguard
  const kGuardGeom = new THREE.CylinderGeometry(0.052, 0.052, 0.014, 6);
  const kGuard = new THREE.Mesh(kGuardGeom, createMetalMat(0x0a1022, currentTheme.colorHex, 0.56, primaryEmissiveMaterials));
  kGuard.position.set(0, 0.008, 0);
  addNeonEdges(THREE, kGuard, kGuardGeom, currentTheme.colorHex, primaryColorMaterials);
  katanaGroup.add(kGuard);

  // Curved dark-gunmetal Katana spine (Nagasa back) with subtle flowing Matrix code
  const kSpineGeom = createExtrudedProfile(THREE, [
    [0.016, 0.015],
    [-0.012, 0.015],
    [-0.024, 0.34],
    [-0.048, 0.68],
    [-0.088, 0.94],
    [-0.062, 0.88],
    [-0.016, 0.42]
  ], 0.014, true);
  const kSpineMat = createMetalMat(0x070c1a, currentTheme.colorHex, 0.68, primaryEmissiveMaterials);
  const kSpine = new THREE.Mesh(kSpineGeom, kSpineMat);
  katanaGroup.add(kSpine);

  // Razor Monomolecular Plasma Edge (Hamon) along the curved blade front
  const kEdgeGeom = createExtrudedProfile(THREE, [
    [0.019, 0.016],
    [0.005, 0.016],
    [-0.016, 0.42],
    [-0.062, 0.88],
    [-0.088, 0.94],
    [-0.044, 0.72],
    [0.006, 0.34]
  ], 0.008, false);
  const katanaEdgeMat = createMatrixMat(themeBrightHex, 1.18, brightEmissiveMaterials);
  const kEdge = new THREE.Mesh(kEdgeGeom, katanaEdgeMat);
  katanaGroup.add(kEdge);

  // Subtle plasma spine trim
  addNeonEdges(THREE, kSpine, kSpineGeom, themeBrightHex, brightEmissiveMaterials);

  katanaGroup.visible = false;

  // Assemble into root group
  scatterGroup.visible = false;
  railGroup.visible = false;
  root.add(blasterGroup);
  root.add(scatterGroup);
  root.add(railGroup);

  const models = {
    blaster: blasterGroup,
    scatter: scatterGroup,
    rail: railGroup
  };

  return {
    root,
    models,
    katanaGroup,
    katanaEdgeMat,
    railRings,
    scatterCells,
    setActiveWeapon(weaponId) {
      Object.entries(models).forEach(([id, grp]) => {
        grp.visible = id === weaponId;
      });
    },
    paintTheme(theme) {
      const secHex = theme.colorHexSecondary || theme.colorHex;
      const brHex = theme.colorHexBright || theme.colorHex;
      primaryColorMaterials.forEach(m => m.color?.setHex(theme.colorHex));
      secondaryColorMaterials.forEach(m => m.color?.setHex(secHex));
      primaryEmissiveMaterials.forEach(m => m.emissive?.setHex(theme.colorHex));
      brightEmissiveMaterials.forEach(m => {
        if (m.isMeshBasicMaterial) m.color?.setHex(brHex);
        m.emissive?.setHex(brHex);
      });
      secondaryEmissiveMaterials.forEach(m => {
        if (m.isMeshBasicMaterial) m.color?.setHex(secHex);
        m.emissive?.setHex(secHex);
      });
    }
  };
}

