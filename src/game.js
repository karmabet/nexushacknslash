import THREE from './three-setup.js';
import { renderLucideIcons } from './icons.js';
import { flowTheme } from './themeFlow.js';
import { difficultyFor } from './difficulty.js';
import { mobileControls, movementAxes } from './input.js';
import { ENEMY_ARCHETYPES, getArchetypeConfig, pickEnemyArchetype, buildEnemyVisual } from './enemies.js';
import { WEAPON_ORDER, WEAPONS, KATANA_SPEC, GRAPPLE_SPEC, PICKUP_TYPES, CYBER_MODS, COMBO_WINDOW_SEC, computeComboMultiplier, pickRandomMods } from './arsenal.js';
import { buildWeaponArsenal } from './weapons.js';
import { SoundSynth } from './audio.js';
import { COLOR_THEMES, applyCSSThemeVariables } from './themes.js';

    function safeStorageGet(key, fallback = null) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (err) {
        return fallback;
      }
    }

    function safeStorageSet(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (err) {}
    }

    // Initialize Lucide Icons once at boot
    renderLucideIcons();

    // GAME STATE VARIABLES
    const synth = new SoundSynth();
    let score = 0;
    let highScore = parseInt(safeStorageGet("cyber_shooter_high_score", "0"), 10) || 0;
    let health = 100;
    let timeElapsed = 0;
    let difficulty = difficultyFor(0,0);
    let nextEnemyId = 7;
    let lastReinforcement = 0;
    let shotsFired = 0;
    let shotsHit = 0;
    let gameStarted = false;
    let gameOver = false;
    let isLocked = false;
    const isTouchDevice = mobileControls({ touchPoints: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches, fine: matchMedia('(any-pointer: fine)').matches, mobile: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) });
    // Default to 'free' mouse mode for 100% iframe compatibility (no pointer lock / fullscreen needed)
    let controlMode = isTouchDevice ? 'touch' : 'lock';
    let fireHeld = false;
    let mouseSensitivity = Math.max(0.5, Math.min(2, Number(safeStorageGet('nexus_shooter_sensitivity', '1')) || 1));
    let usePointerLock = false;
    
    // Joystick and touch state variables
    let joystickActive = false;
    let joystickPointerId = null;
    let joystickStartPos = { x: 0, y: 0 };
    let moveVector = { x: 0, y: 0 };
    let lookPointerId = null;
    let isDragging = false;
    let previousLookPosition = { x: 0, y: 0 };

    let timerInterval = null;

    const terminalLogs = [
      "DECK STATUS: ONLINE",
      "CYBERSPACE PORTAL INSTANTIATED",
      "GRID ENGINE v1.42 LOADED SUCCESS",
      "BREACH PROTOCOL PENDING..."
    ];

    // ThreeJS Core Variables
    let scene, camera, renderer, composer, controls;
    let matrixTexture = null;
    let undersideTexture = null;
    let wallTexture = null;
    let gridTexture = null;
    let weaponTexture = null;
    let themeDirectionalLightPrimary = null;
    let themeDirectionalLightSecondary = null;
    let towers = [];
    let neonPillars = [];
    let enemies = [];
    let rollingShapes = [];
    let projectiles = [];
    let enemyProjectiles = [];
    let particles = [];
    let nextBossScore = 25;
    let activeBossId = null;
    let bossSpawnCount = 0;
    let hitmarkerTimer = null;
    let threatBannerTimer = null;
    let lastTargetLockCheck = 0;
    let targetLockRaycaster = null;
    let activeWeaponId = 'blaster';
    let ownedMods = {};
    let comboStreak = 0;
    let comboTimer = 0;
    let overdriveTimer = 0;
    let dashCooldown = 0;
    let dashActiveTimer = 0;
    let dashDir = new THREE.Vector3();
    let pickups = [];
    let lastPickupDropTime = -99;
    let towerPlates = [];
    let launchPads = [];
    let plateLootTimer = 0;
    let lastGrappleCheck = 0;
    let jumpPadCooldown = 0;
    let slingshotAirTimer = 0;
    let railBeams = [];
    let dashStreaks = [];
    let dashStreakEmitTimer = 0;
    let dashCameraRoll = 0;
    let dashTargetRoll = 0;
    let upgradeModalOpen = false;
    let keys = {};
    let weaponGroup = null;
    let weaponArsenal = null;
    let katanaGroup = null;
    let katanaCooldown = 0;
    let katanaSwingTimer = 0;
    const katanaSwingDuration = 0.28;
    let katanaSwingDir = 1;
    let katanaParryTimer = 0;
    let postDashExecuteWindow = 0;
    let katanaParryFlashTimer = 0;
    let slashArcs = [];
    let weaponSwapDip = 0;
    let lastShotTime = 0;
    let defaultPlayerHeight = 1.8;
    let isJumping = false;
    let playerVelocityY = 0;
    let playerVelocity = new THREE.Vector3();
    let grappleCooldown = 0;
    let grappleRehookCooldown = 0;
    let grappleActive = false;
    let grappleAnchor = new THREE.Vector3();
    let grappleAnchorEnemyId = null;
    let grappleRopeLength = 0;
    let grappleLineMesh = null;
    let grappleHookMesh = null;
    let grappleAutoPull = false;
    let touchReelDir = 0;
    let showBottomHud = safeStorageGet('nexus_bottom_hud_visible', 'true') !== 'false';
    const gravity = 32;
    const jumpPower = 11.5;

    // Shared geometries, cached particle materials, raycast targets & scratch vectors (zero hot-loop GC)
    let staticWorldTargets = [];
    let towerMaterial = null;
    let towerUndersideMaterial = null;
    let sharedRaycaster = null;
    let sharedBulletGeoms = null;
    let sharedEnemyBoltGeom = null;
    let sharedDashStreakGeom = null;
    let sharedParticleGeoms = null;
    const particleMaterialCache = new Map();
    const _ndcCenter = new THREE.Vector2(0, 0);
    const _ndcShot = new THREE.Vector2(0, 0);
    const _tmpV1 = new THREE.Vector3();
    const _tmpV2 = new THREE.Vector3();
    const _tmpV3 = new THREE.Vector3();
    const _tmpV4 = new THREE.Vector3();
    const _tmpV5 = new THREE.Vector3();
    const _tmpV6 = new THREE.Vector3();
    const _animToPlayer = new THREE.Vector3();
    const _animDirToPlayer = new THREE.Vector3();
    const _animPerp = new THREE.Vector3();
    const _animMoveDir = new THREE.Vector3();
    const _animRight = new THREE.Vector3();
    const _animStep = new THREE.Vector3();
    const _animFwd = new THREE.Vector3();
    const _animAux = new THREE.Vector3();
    const _upAxis = new THREE.Vector3(0, 1, 0);
    let lastTargetLockKey = '';

    function getRaycastTargets() {
      const targets = staticWorldTargets.slice();
      for (let i = 0; i < enemies.length; i++) targets.push(enemies[i].group);
      for (let i = 0; i < rollingShapes.length; i++) targets.push(rollingShapes[i].mesh);
      return targets;
    }

    function getParticleMaterial(colorHex) {
      let mat = particleMaterialCache.get(colorHex);
      if (!mat) {
        mat = new THREE.MeshBasicMaterial({ color: colorHex });
        particleMaterialCache.set(colorHex, mat);
      }
      return mat;
    }

    function clearDisposables(list, disposeGeo = true, disposeMat = true) {
      for (let i = 0; i < list.length; i++) {
        const mesh = list[i].mesh;
        scene.remove(mesh);
        if (disposeGeo && mesh.geometry) mesh.geometry.dispose();
        if (disposeMat && mesh.material) mesh.material.dispose();
      }
      list.length = 0;
    }

    // Organic uneven cyber-terrain generator
    function getGroundHeight(x, z) {
      const distFromCenter = Math.sqrt(x * x + z * z);
      // Damp the height changes near the center area so spawning/UI works smoothly
      const scale = Math.min(1.0, distFromCenter / 25.0);
      
      // Dynamic organic wave patterns using sine/cosine combinations
      const wave1 = Math.sin(x * 0.05) * Math.cos(z * 0.05) * 4.2;
      const wave2 = Math.cos(x * 0.12) * Math.sin(z * 0.12) * 1.8;
      const wave3 = Math.sin(x * 0.02 + z * 0.025) * 2.5;
      
      return (wave1 + wave2 + wave3) * scale;
    }

    // Helper to perturb a flat PlaneGeometry into our dynamic terrain
    function applyTerrainHeights(geometry) {
      const positionAttribute = geometry.attributes.position;
      for (let i = 0; i < positionAttribute.count; i++) {
        const vx = positionAttribute.getX(i);
        const vy = positionAttribute.getY(i);
        const worldX = vx;
        const worldZ = -vy; // corresponding rotated world coordinates
        const height = getGroundHeight(worldX, worldZ);
        positionAttribute.setZ(i, height);
      }
      geometry.computeVertexNormals();
      positionAttribute.needsUpdate = true;
    }

    const savedThemeId = safeStorageGet('cyber_shooter_theme');
    let selectedThemeId = savedThemeId === 'flow' || COLOR_THEMES.some(t=>t.id===savedThemeId) ? savedThemeId : 'flow';
    let currentTheme = selectedThemeId === 'flow' ? flowTheme(COLOR_THEMES,0) : COLOR_THEMES.find(t=>t.id===selectedThemeId);
    let lastThemeUpdate = -1;
    let themeFlowTime = 0;
    let roundId = '';

    // Material references for real-time dynamic recoloring
    let wallMaterial = null;

    // Run immediately to avoid flashing on load
    applyCSSThemeVariables(currentTheme);

    // Helper to send frame communication
    function sendIframeMessage(type, payload) {
      try {
        window.parent.postMessage({ type, ...payload }, "*");
      } catch (err) {
        console.error("Iframe communication failed:", err);
      }
    }

    // Diagnostics Logs terminal output
    function addLog(msg) {
      const timestamp = new Date().toLocaleTimeString();
      terminalLogs.push(`[${timestamp}] ${msg}`);
      if (terminalLogs.length > 8) {
        terminalLogs.shift();
      }
      
      const feed = document.getElementById("terminal-feed");
      if (feed) {
        feed.innerHTML = terminalLogs.map(log => `
          <p class="truncate text-cyan-400/80 hover:text-cyan-300 transition-colors">
            ${log}
          </p>
        `).join("");
      }
    }

    // Initialize terminal feed visually at start
    addLog("BREACH PROTOCOL READY - INITIATE CONNECTION");

    // Connect Audio Sound Button Toggle
    const soundBtn = document.getElementById("sound-toggle-btn");
    soundBtn.addEventListener("click", () => {
      synth.muted = !synth.muted;
      const label = soundBtn.querySelector("span");
      const icon = soundBtn.querySelector("[data-lucide]");
      
      if (synth.muted) {
        if (label) label.innerText = "AUDIO: MUTED";
        soundBtn.classList.remove("text-cyan-400", "border-cyan-500/30", "border-glow-cyan");
        soundBtn.classList.add("text-slate-500", "border-slate-800");
        if (icon) icon.setAttribute("data-lucide", "volume-x");
      } else {
        if (label) label.innerText = "AUDIO: ON";
        soundBtn.classList.add("text-cyan-400", "border-cyan-500/30", "border-glow-cyan");
        soundBtn.classList.remove("text-slate-500", "border-slate-800");
        if (icon) icon.setAttribute("data-lucide", "volume-2");
      }
      synth.setMusicState(
        gameStarted && isLocked && !gameOver && !upgradeModalOpen,
        difficulty.tier,
        Boolean(activeBossId && enemies.some(e => e.id === activeBossId))
      );
      renderLucideIcons(soundBtn);
    });

    // START GAME / REBOOT ACTION
    const startOverlay = document.getElementById("start-overlay");
    const gameOverOverlay = document.getElementById("gameover-overlay");
    const initBtn = document.getElementById("initialize-btn");
    const rebootBtn = document.getElementById("reboot-btn");
    const hudOverlay = document.getElementById("hud-overlay");
    const crosshair = document.getElementById("crosshair");

    // Control Selector Buttons UI handling
    const freeBtn = document.getElementById("control-free-btn");
    const lockBtn = document.getElementById("control-lock-btn");
    const touchBtn = document.getElementById("control-touch-btn");

    function updateControlUI() {
      if (!freeBtn || !lockBtn || !touchBtn) return;
      touchBtn.hidden = !isTouchDevice;
      touchBtn.style.display = isTouchDevice ? "" : "none";
      document.getElementById("touch-controls")?.classList.toggle("hidden", controlMode !== "touch" || !isLocked);
      
      // Reset all buttons to unselected
      freeBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-slate-950/20 border-slate-800 text-slate-500 hover:text-slate-400 hover:border-slate-700";
      lockBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-slate-950/20 border-slate-800 text-slate-500 hover:text-slate-400 hover:border-slate-700";
      touchBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-slate-950/20 border-slate-800 text-slate-500 hover:text-slate-400 hover:border-slate-700";

      if (controlMode === 'lock') {
        lockBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-cyan-500/20 text-cyan-300 border-cyan-400 border-glow-cyan";
        usePointerLock = true;
      } else if (controlMode === 'touch') {
        touchBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-cyan-500/20 text-cyan-300 border-cyan-400 border-glow-cyan";
        usePointerLock = false;
      } else {
        freeBtn.className = "py-2.5 px-1.5 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer bg-cyan-500/20 text-cyan-300 border-cyan-400 border-glow-cyan";
        usePointerLock = false;
      }

      if (renderer && renderer.domElement) {
        renderer.domElement.style.cursor = (controlMode === 'free') ? 'crosshair' : 'default';
      }
      syncTouchHudLayout();
      updateWeaponHud();
    }

    if (freeBtn && lockBtn && touchBtn) {
      freeBtn.addEventListener("click", () => {
        controlMode = 'free';
        updateControlUI();
      });
      lockBtn.addEventListener("click", () => {
        controlMode = 'lock';
        updateControlUI();
      });
      touchBtn.addEventListener("click", () => {
        controlMode = 'touch';
        updateControlUI();
      });
    }

    // Call once initially to style according to touch auto-detection
    updateControlUI();

    // COLORWAY SETTINGS & REAL-TIME RECOLORING ENGINE
    const themeButtonsContainer = document.getElementById("theme-buttons-container");
    const settingsPanel = document.getElementById("settings-panel");
    const settingsToggleBtn = document.getElementById("settings-toggle-btn");

    function redrawGridTexture() {
      if (!gridTexture || !gridTexture.image) return;
      const canvas = gridTexture.image;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, 64, 64);
      ctx.strokeStyle = currentTheme.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(0, 0, 64, 64);
      gridTexture.needsUpdate = true;
    }

    function changeColorTheme(themeId) {
      const theme = themeId === 'flow' ? flowTheme(COLOR_THEMES, themeFlowTime) : COLOR_THEMES.find(t=>t.id===themeId);
      if (!theme) return;
      selectedThemeId = themeId;
      safeStorageSet('cyber_shooter_theme', themeId);
      paintColorTheme(theme);
      updateControlUI();renderThemeButtons();addLog(`SYSTEM_COLORWAY_UPDATED: ${theme.name}`);
    }

    function paintColorTheme(theme) {
      currentTheme = theme;
      // 1. Update CSS Custom variables
      applyCSSThemeVariables(theme);

      // Update global scene lights
      if (themeDirectionalLightPrimary) {
        themeDirectionalLightPrimary.color.setHex(theme.colorHex);
      }
      if (themeDirectionalLightSecondary) {
        themeDirectionalLightSecondary.color.setHex(theme.colorHexSecondary);
      }
      
      // 2. Refresh Ground grid
      redrawGridTexture();
      
      // 3. Update active 3D Materials in scene
      if (wallMaterial) {
        wallMaterial.emissive.setHex(theme.colorHex);
      }
      if (towerMaterial) {
        towerMaterial.emissive.setHex(theme.colorHex);
      }
      if (towerUndersideMaterial) {
        towerUndersideMaterial.emissive.setHex(theme.colorHex);
      }
      if (weaponArsenal) {
        weaponArsenal.paintTheme(theme);
      }

      // Update neon pillars & grav jump pads
      neonPillars.forEach(p => {
        const pColor = p.isSecondary ? theme.colorHexSecondary : theme.colorHex;
        if (p.mesh && p.mesh.material) {
          p.mesh.material.color.setHex(pColor);
          p.mesh.material.emissive.setHex(pColor);
        }
        if (p.light) {
          p.light.color.setHex(pColor);
        }
      });
      launchPads.forEach(lp => {
        const pCol = theme.colorHex;
        const sCol = theme.colorHexSecondary;
        const bCol = theme.colorHexBright || theme.colorHex;
        lp.primaryMats?.forEach(m => {
          m.color.setHex(pCol);
          m.emissive?.setHex(pCol);
        });
        lp.secondaryMats?.forEach(m => {
          m.color.setHex(sCol);
          m.emissive?.setHex(sCol);
        });
        lp.brightMats?.forEach(m => {
          m.color.setHex(bCol);
          m.emissive?.setHex(bCol);
        });
      });
      
      // Update active projectiles (bullets) & rail beams
      projectiles.forEach(p => {
        if (p.mesh && p.mesh.material) {
          p.mesh.material.color.setHex(theme.colorHex);
          p.mesh.material.emissive.setHex(theme.colorHex);
        }
      });
      railBeams.forEach(rb => {
        if (rb.mesh?.material?.color) {
          rb.mesh.material.color.setHex(theme.colorHex);
        }
      });
      enemyProjectiles.forEach(ep => {
        if (ep.dynamicTheme && ep.mesh?.material) {
          const epColor = theme.colorHexBright || theme.colorHex;
          ep.mesh.material.color.setHex(epColor);
          ep.mesh.material.emissive?.setHex(epColor);
        }
      });

      // Update active 3D dash warp streaks (e.g. during SPECTRUM_FLOW)
      dashStreaks.forEach(s => {
        const sColor = s.isBright ? (theme.colorHexBright || theme.colorHex) : theme.colorHex;
        if (s.mesh?.material) {
          s.mesh.material.color.setHex(sColor);
        }
      });

      // Update active Grapple tether & anchor glow
      const grappleColor = theme.colorHexBright || theme.colorHex;
      if (grappleLineMesh?.material) {
        grappleLineMesh.material.color.setHex(grappleColor);
      }
      if (grappleHookMesh?.material) {
        grappleHookMesh.material.color.setHex(grappleColor);
        grappleHookMesh.material.emissive?.setHex(grappleColor);
      }
      
      // Update existing spawned enemies
      enemies.forEach(e => {
        if (e.primaryColorMaterials) {
          e.primaryColorMaterials.forEach(mat => mat.color?.setHex(theme.colorHex));
        }
        if (e.primaryEmissiveMaterials) {
          e.primaryEmissiveMaterials.forEach(mat => mat.emissive?.setHex(theme.colorHex));
        }
        if (e.secondaryColorMaterials) {
          e.secondaryColorMaterials.forEach(mat => mat.color?.setHex(theme.colorHexSecondary));
        }
        if (e.secondaryEmissiveMaterials) {
          e.secondaryEmissiveMaterials.forEach(mat => mat.emissive?.setHex(theme.colorHexSecondary));
        }
        // Redraw glyph_drone canvas in real-time
        if (e.type === 'glyph_drone' && e.canvas && e.char && e.texture) {
          const ctx = e.canvas.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, 128, 128);
            ctx.shadowColor = theme.color;
            ctx.shadowBlur = 4;
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 88px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(e.char, 64, 64);
            e.texture.needsUpdate = true;
          }
        }
      });

      // Update rolling geometric shapes
      rollingShapes.forEach(rs => {
        const rsColor = rs.isSecondary ? theme.colorHexSecondary : theme.colorHex;
        if (rs.mesh && rs.mesh.material) {
          rs.mesh.material.emissive.setHex(rsColor);
        }
        // children: wireframe (LineSegments) and PointLight
        rs.mesh.children.forEach(child => {
          if (child instanceof THREE.LineSegments && child.material) {
            child.material.color.setHex(rsColor);
          } else if (child instanceof THREE.PointLight) {
            child.color.setHex(rsColor);
          }
        });
      });

    }

    function renderThemeButtons() {
      if (!themeButtonsContainer) return;
      themeButtonsContainer.innerHTML = "";
      [{id:'flow',name:'SPECTRUM_FLOW',color:'#b8a4fa',bgClass:'bg-violet-500/20 border-violet-300 text-violet-200'},...COLOR_THEMES].forEach(t => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.title = t.name;
        
        const isActive = t.id === selectedThemeId;
        const colorClasses = isActive 
          ? `${t.bgClass} border-2 border-glow-theme scale-105 shadow-[0_0_12px_rgba(var(--theme-color-rgb),0.3)]` 
          : "bg-slate-950/40 border border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200";
        
        btn.className = `${t.id==='flow'?'col-span-5 ':''}py-2 rounded-lg font-bold text-[8px] sm:text-[9px] transition-all text-center flex flex-col items-center justify-center gap-1 cursor-pointer ${colorClasses}`;
        
        const dot = document.createElement("span");
        dot.className = "w-3 h-3 rounded-full";
        dot.style.backgroundColor = t.color;
        dot.style.boxShadow = `0 0 8px ${t.color}`;
        
        const label = document.createElement("span");
        label.innerText = t.name.split("_")[1] || t.name;
        
        btn.appendChild(dot);
        btn.appendChild(label);
        
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          changeColorTheme(t.id);
        });
        
        themeButtonsContainer.appendChild(btn);
      });
    }

    const toggleBottomHudBtn = document.getElementById("toggle-bottom-hud-btn");

    function updateBottomHudOptionBtn() {
      if (!toggleBottomHudBtn) return;
      toggleBottomHudBtn.textContent = showBottomHud ? "ON" : "OFF";
      toggleBottomHudBtn.className = showBottomHud
        ? "px-3 py-1 rounded border border-cyan-400/50 bg-cyan-500/15 text-cyan-300 text-[10px] font-bold tracking-wider cursor-pointer transition-all"
        : "px-3 py-1 rounded border border-slate-700 bg-slate-900/60 text-slate-500 text-[10px] font-bold tracking-wider cursor-pointer transition-all";
    }

    function syncTouchHudLayout() {
      const weaponHudEl = document.getElementById('weapon-hud');
      const bossHudEl = document.getElementById('boss-hud');
      const isTouch = controlMode === 'touch';
      if (weaponHudEl) {
        weaponHudEl.classList.toggle('top-[6.35rem]', isTouch);
        weaponHudEl.classList.toggle('sm:top-auto', isTouch);
        weaponHudEl.classList.toggle('sm:bottom-4', isTouch);
        weaponHudEl.classList.toggle('bottom-6', !isTouch);
        weaponHudEl.classList.toggle('pointer-events-auto', isTouch);
        weaponHudEl.classList.toggle('pointer-events-none', !isTouch);
      }
      if (bossHudEl) {
        bossHudEl.classList.toggle('top-[9.4rem]', isTouch);
        bossHudEl.classList.toggle('top-36', !isTouch);
      }
    }

    function syncBottomHudVisibility(shouldShow = (gameStarted && !gameOver && !upgradeModalOpen && isLocked)) {
      const weaponHudEl = document.getElementById('weapon-hud');
      const controlsHintEl = document.getElementById('hud-controls-hint');
      const visible = Boolean(shouldShow && showBottomHud);
      syncTouchHudLayout();
      if (weaponHudEl) weaponHudEl.classList.toggle('hidden', !visible);
      if (controlsHintEl) controlsHintEl.classList.toggle('hidden', !(visible && controlMode !== 'touch'));
    }

    if (toggleBottomHudBtn) {
      updateBottomHudOptionBtn();
      toggleBottomHudBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        showBottomHud = !showBottomHud;
        safeStorageSet('nexus_bottom_hud_visible', String(showBottomHud));
        updateBottomHudOptionBtn();
        syncBottomHudVisibility();
        addLog(`BOTTOM_HUD_OVERLAY: ${showBottomHud ? 'ON' : 'OFF'}`);
      });
    }

    if (settingsToggleBtn && settingsPanel) {
      settingsToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (settingsPanel.classList.contains("hidden")) {
          settingsPanel.classList.remove("hidden");
          renderThemeButtons();
          updateBottomHudOptionBtn();
          addLog("SETTINGS_PANEL: ACTIVE");
        } else {
          settingsPanel.classList.add("hidden");
          addLog("SETTINGS_PANEL: DEACTIVATED");
        }
      });
    }

    renderThemeButtons();

      const sensitivity = document.getElementById('mouse-sensitivity');
    sensitivity.value = String(mouseSensitivity);
    sensitivity.addEventListener('input', () => { mouseSensitivity = Number(sensitivity.value); safeStorageSet('nexus_shooter_sensitivity', String(mouseSensitivity)); if (controls) controls.pointerSpeed = mouseSensitivity; });
    function clearInput() {
      keys = {}; fireHeld = false; isDragging = false; moveVector = {x:0,y:0}; lookPointerId = null; joystickActive = false; touchReelDir = 0;
      const knob = document.getElementById('joystick-knob'); if (knob) knob.style.transform = 'translate(0px, 0px)';
    }
    function pauseGame() {
      clearInput(); if (!gameStarted || gameOver || upgradeModalOpen) return;
      isLocked = false; controls?.unlock(); updateControlUI();
      synth.setMusicState(false, difficulty.tier, false);
      syncBottomHudVisibility(false);
      startOverlay.classList.remove('hidden');
      document.getElementById('give-up-btn').classList.remove('hidden');
      startOverlay.querySelector('h1').innerText = 'UPLINK_PAUSED'; initBtn.innerText = 'RESUME PROTOCOL';
    }
    window.addEventListener('blur', pauseGame);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
    window.addEventListener('message', e => { if(e.source === parent && e.data?.type === 'nexus-hacknslash-pause') pauseGame(); });

    document.getElementById('pause-run-btn')?.addEventListener('click',pauseGame);
    document.getElementById('give-up-btn')?.addEventListener('click',()=>triggerGameOver('surrender'));
    window.addEventListener('message',event=>{
      if(event.source!==parent || event.data?.type!=='nexus-hacknslash-reward' || event.data.roundId!==roundId || !gameOver)return;
      const {btc,remaining}=event.data;
      if(!Number.isFinite(btc)||btc<0||!Number.isFinite(remaining)||remaining<0)return;
      const result=document.getElementById('round-btc-reward');
      result.textContent=`+${btc.toFixed(8)} BTC credited to Nexus wallet · ${remaining.toFixed(8)} BTC left / 24h`;
      result.classList.remove('hidden');
    });
    initBtn.addEventListener("click", () => {
      if (controlMode === 'lock' && usePointerLock && controls) {
        try {
          controls.lock();
        } catch (err) {
          console.warn("Pointer lock failed, falling back to free mouse mode:", err);
          usePointerLock = false;
          controlMode = 'free';
          updateControlUI();
        }
      }
      isLocked = true;
      updateControlUI();
      if (!gameStarted) {
        startMainGameplay();
      } else {
        startOverlay.classList.add("hidden");
        syncBottomHudVisibility(true);
        synth.setMusicState(true, difficulty.tier, Boolean(activeBossId && enemies.some(e => e.id === activeBossId)));
      }
    });

    rebootBtn.addEventListener("click", () => {
      if (controlMode === 'lock' && usePointerLock && controls) {
        try {
          controls.lock();
        } catch (err) {
          console.warn("Pointer lock failed, falling back to free mouse mode:", err);
          usePointerLock = false;
          controlMode = 'free';
          updateControlUI();
        }
      }
      isLocked = true;
      startMainGameplay();
    });

    function startMainGameplay() {
      clearInput();
      roundId = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)),value=>value.toString(16).padStart(2,'0')).join('');
      sendIframeMessage('nexus-hacknslash-round-start',{roundId});
      document.getElementById('give-up-btn').classList.add('hidden');
      document.getElementById('round-btc-reward').classList.add('hidden');
      // Setup Initial State
      score = 0;
      health = 100;
      timeElapsed = 0;
      difficulty = difficultyFor(0,0);nextEnemyId = 5;lastReinforcement = 0;
      shotsFired = 0;
      shotsHit = 0;
      gameOver = false;
      isJumping = false;
      playerVelocityY = 0;

      document.getElementById("hud-threat").innerText = "THREAT 1 · HOSTILES 5/5";
      // Reset HUD Values
      document.getElementById("hud-score").innerText = "0";
      document.getElementById("hud-health-text").innerText = "100%";
      document.getElementById("hud-health-bar").style.width = "100%";
      document.getElementById("hud-health-bar").className = "h-full rounded-sm bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] transition-all duration-150";
      document.getElementById("hud-time").innerText = "00:00";
      document.getElementById("hud-highscore").innerText = highScore;
      document.getElementById("hud-integrity-warning").classList.add("hidden");

      const controlsHint = document.getElementById("hud-controls-hint");
      if (controlsHint) {
        controlsHint.innerHTML = "<span>WASD: MOVE | Q: GRAPPLE (E/C REEL) | F: KATANA | SHIFT: DASH | 1-3: WEAPON | SPACE: JUMP</span>";
      }
      syncBottomHudVisibility(true);

      const touchControls = document.getElementById("touch-controls");
      if (touchControls) {
        if (controlMode === 'touch') {
          touchControls.classList.remove("hidden");
        } else {
          touchControls.classList.add("hidden");
        }
      }

      // Reset Camera
      if (camera) {
        camera.position.set(0, defaultPlayerHeight, 0);
        camera.rotation.set(0, 0, 0);
        camera.fov = 70;
        camera.updateProjectionMatrix();
      }

      // Clean old entities (keep shared geometries & cached particle materials intact)
      clearDisposables(projectiles, false, true);
      clearDisposables(enemyProjectiles, false, true);
      pickups.forEach(pk => {
        scene.remove(pk.group);
        pk.group.traverse(ch => {
          if (ch.geometry) ch.geometry.dispose();
          if (ch.material) ch.material.dispose();
        });
      });
      pickups = [];
      lastPickupDropTime = -99;

      clearDisposables(railBeams, true, true);
      clearDisposables(dashStreaks, false, true);
      dashStreakEmitTimer = 0;
      dashCameraRoll = 0;
      dashTargetRoll = 0;

      clearDisposables(slashArcs, true, true);
      katanaCooldown = 0;
      katanaSwingTimer = 0;
      katanaParryTimer = 0;
      postDashExecuteWindow = 0;
      katanaParryFlashTimer = 0;
      if (katanaGroup) katanaGroup.visible = false;

      if (grappleActive) detachGrapple(false);
      grappleCooldown = 0;
      grappleRehookCooldown = 0;
      touchReelDir = 0;
      plateLootTimer = 0;
      slingshotAirTimer = 0;
      jumpPadCooldown = 0;
      playerVelocity.set(0, 0, 0);
      lastTargetLockKey = '';
      document.getElementById('crosshair-grapple-badge')?.classList.add('hidden');

      clearDisposables(particles, false, false);

      activeWeaponId = 'blaster';
      ownedMods = {};
      comboStreak = 0;
      comboTimer = 0;
      overdriveTimer = 0;
      dashCooldown = 0;
      dashActiveTimer = 0;
      upgradeModalOpen = false;
      document.getElementById('dash-overlay')?.classList.remove('dash-warp-active');
      nextBossScore = 25;
      activeBossId = null;
      bossSpawnCount = 0;
      document.getElementById('boss-hud')?.classList.add('hidden');
      document.getElementById('threat-banner')?.classList.add('hidden');
      document.getElementById('target-lock-hud')?.classList.add('hidden');
      document.getElementById('upgrade-overlay')?.classList.add('hidden');
      syncBottomHudVisibility(true);
      updateWeaponHud();
      updateComboHud();
      updateDashHud();
      updateKatanaHud();
      updateGrappleHud();
      updateModsHud();
      updateOverdriveHud();

      // Spawn fresh enemies, rolling shapes & high-altitude plate pickups
      spawnAllEnemies();
      spawnAllRollingShapes();
      maintainHighPlatePickups(true);

      // Clear Overlays
      startOverlay.classList.add("hidden");
      gameOverOverlay.classList.add("hidden");
      hudOverlay.classList.remove("hidden");
      crosshair.classList.remove("hidden");
      soundBtn.classList.remove("hidden");

      // Set flags
      gameStarted = true;

      // Sound & adaptive synthwave beat
      synth.playAccessGranted();
      synth.setMusicState(true, difficulty.tier, false);
      addLog("ACCESS GRANTED. HOSTILE CORES INJECTED.");

      // Timer Interval Setup
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        if (isLocked && !gameOver && !upgradeModalOpen) {
          timeElapsed++;
          const previousTier = difficulty.tier;
          difficulty = difficultyFor(timeElapsed, score);
          if (difficulty.tier > previousTier) {
            addLog('THREAT LEVEL ' + (difficulty.tier + 1) + ': REINFORCEMENTS INBOUND');
            synth.setMusicState(true, difficulty.tier, Boolean(activeBossId && enemies.some(e => e.id === activeBossId)));
            if (difficulty.tier === 1) {
              showThreatBanner('THREAT TIER 2 // ICE_SENTINEL & DAEMON_SPIKE ACTIVE', 'cyan');
            } else if (difficulty.tier === 2) {
              showThreatBanner('THREAT TIER 3 // FIREWALL_BASTION & VIRUS_SPLITTER', 'amber');
            } else if (difficulty.tier === 3) {
              showThreatBanner('THREAT TIER 4 // GLITCH_PHANTOM INFILTRATION', 'rose');
            }
          }

          if (score >= nextBossScore && !enemies.some(e => e.isBoss)) {
            const nextBossType = bossSpawnCount % 2 === 0 ? 'kernel_warden' : 'void_seraph';
            bossSpawnCount++;
            spawnEnemyNode(nextEnemyId++, nextBossType);
          }

          if (enemies.length < difficulty.enemies && timeElapsed - lastReinforcement >= 3) {
            spawnEnemyNode(nextEnemyId++);
            lastReinforcement = timeElapsed;
          }
          document.getElementById('hud-threat').innerText = 'THREAT ' + (difficulty.tier + 1) + ' · HOSTILES ' + enemies.length + '/' + difficulty.enemies;
          const mins = Math.floor(timeElapsed / 60).toString().padStart(2, "0");
          const secs = (timeElapsed % 60).toString().padStart(2, "0");
          document.getElementById("hud-time").innerText = `${mins}:${secs}`;
        }
      }, 1000);
    }

    // HIGH-PERFORMANCE PROCEDURAL GROUND GRID TEXTURE
    function createGridTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      
      // Clear with transparent/dark background
      ctx.clearRect(0, 0, 64, 64);
      
      // Draw grid lines
      ctx.strokeStyle = currentTheme.color;
      ctx.lineWidth = 1.5;
      
      // Draw outer boundary lines
      ctx.strokeRect(0, 0, 64, 64);
      
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(130, 130); // 130 cells across 260 width/length
      return texture;
    }

    // HIGH-PERFORMANCE OFFSCREEN MATRIX CODE RAIN TEXTURE
    function initMatrixRain() {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const fontSize = 16;
      const columns = Math.floor(canvas.width / fontSize);
      const drops = [];
      for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * -40; // staggered start offsets
      }

      // Cyber/hacker Katakana + alphanumeric character set
      const chars = "ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ1234567890ABCDEF";

      function draw() {
        // Draw trailing dark transparent layer to fade previous frames
        ctx.fillStyle = "rgba(4, 1, 10, 0.08)"; // Match theme background (#04010a)
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = "bold " + fontSize + "px monospace";

        for (let i = 0; i < columns; i++) {
          const char = chars[Math.floor(Math.random() * chars.length)];
          const x = i * fontSize;
          const y = Math.floor(drops[i]) * fontSize;

          // If the drop is on screen, render it
          if (y >= 0) {
            // Head of stream: brighter neon/white. Tail: current theme color.
            if (Math.random() > 0.96) {
              ctx.fillStyle = "#ffffff";
            } else if (Math.random() > 0.85) {
              ctx.fillStyle = currentTheme.colorBright || "#ffffff"; // Extremely light dynamic theme color
            } else {
              ctx.fillStyle = currentTheme.color; // Dynamic theme color
            }
            ctx.fillText(char, x, y);
          }

          // Move the drop down slowly
          drops[i] += 0.35;

          // Reset drop if it goes off screen with random delay
          if (y > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
          }
        }
      }
      for (let pre = 0; pre < 45; pre++) draw();

      // Create reusable textures sharing the same offscreen canvas source
      matrixTexture = new THREE.CanvasTexture(canvas);
      matrixTexture.wrapS = THREE.RepeatWrapping;
      matrixTexture.wrapT = THREE.RepeatWrapping;

      wallTexture = matrixTexture.clone();
      wallTexture.wrapS = THREE.RepeatWrapping;
      wallTexture.wrapT = THREE.RepeatWrapping;
      wallTexture.repeat.set(8, 4); // Repeat more across giant perimeter walls

      // Non-directional twinkling Matrix & cyber-panel underside texture (no sideways scroll when viewed from below)
      const undersideCanvas = document.createElement("canvas");
      undersideCanvas.width = 512;
      undersideCanvas.height = 512;
      const uCtx = undersideCanvas.getContext("2d");
      const uSize = 16;
      const uCols = Math.floor(undersideCanvas.width / uSize);

      function drawUndersideMatrix() {
        if (!uCtx) return;
        uCtx.fillStyle = "rgba(4, 1, 10, 0.11)";
        uCtx.fillRect(0, 0, undersideCanvas.width, undersideCanvas.height);

        // Subtle architectural panel grid seams
        uCtx.strokeStyle = currentTheme.color;
        uCtx.globalAlpha = 0.08;
        uCtx.lineWidth = 1;
        for (let g = 0; g < undersideCanvas.width; g += 64) {
          uCtx.beginPath();
          uCtx.moveTo(g + 0.5, 0);
          uCtx.lineTo(g + 0.5, undersideCanvas.height);
          uCtx.moveTo(0, g + 0.5);
          uCtx.lineTo(undersideCanvas.width, g + 0.5);
          uCtx.stroke();
        }
        uCtx.globalAlpha = 1.0;

        uCtx.font = "bold " + uSize + "px monospace";
        uCtx.textAlign = "center";
        uCtx.textBaseline = "middle";
        for (let k = 0; k < 14; k++) {
          const cx = Math.floor(Math.random() * uCols) * uSize + uSize * 0.5;
          const cy = Math.floor(Math.random() * uCols) * uSize + uSize * 0.5;
          const ch = chars[Math.floor(Math.random() * chars.length)];
          uCtx.fillStyle = Math.random() > 0.92
            ? "#ffffff"
            : (Math.random() > 0.7 ? (currentTheme.colorBright || "#ffffff") : currentTheme.color);
          uCtx.fillText(ch, cx, cy);
        }
      }
      for (let pre = 0; pre < 45; pre++) drawUndersideMatrix();

      undersideTexture = new THREE.CanvasTexture(undersideCanvas);
      undersideTexture.wrapS = THREE.RepeatWrapping;
      undersideTexture.wrapT = THREE.RepeatWrapping;

      // Dedicated monochrome micro-Matrix canvas so weapon emissive tints match any theme/flow cleanly
      const weaponCanvas = document.createElement("canvas");
      weaponCanvas.width = 256;
      weaponCanvas.height = 256;
      const wCtx = weaponCanvas.getContext("2d");
      const wFontSize = 12;
      const wCols = Math.floor(weaponCanvas.width / wFontSize);
      const wDrops = Array.from({ length: wCols }, () => Math.random() * 22);

      function drawWeaponMatrix() {
        if (!wCtx) return;
        wCtx.fillStyle = "rgba(0, 0, 0, 0.085)";
        wCtx.fillRect(0, 0, weaponCanvas.width, weaponCanvas.height);
        wCtx.font = "bold " + wFontSize + "px monospace";
        for (let i = 0; i < wCols; i++) {
          const ch = chars[Math.floor(Math.random() * chars.length)];
          const x = i * wFontSize;
          const y = Math.floor(wDrops[i]) * wFontSize;
          if (y >= 0) {
            wCtx.fillStyle = Math.random() > 0.7 ? "#ffffff" : "#cbd5e1";
            wCtx.fillText(ch, x, y);
          }
          wDrops[i] += 0.52;
          if (y > weaponCanvas.height && Math.random() > 0.95) {
            wDrops[i] = 0;
          }
        }
      }
      for (let pre = 0; pre < 36; pre++) drawWeaponMatrix();

      weaponTexture = new THREE.CanvasTexture(weaponCanvas);
      weaponTexture.encoding = THREE.sRGBEncoding;
      weaponTexture.wrapS = THREE.RepeatWrapping;
      weaponTexture.wrapT = THREE.RepeatWrapping;
      weaponTexture.repeat.set(2.2, 2.2);

      // Frame throttle loop (approx 24 FPS is ideal for digital rain)
      let lastTime = 0;
      const fpsInterval = 1000 / 24;

      function update(time) {
        requestAnimationFrame(update);
        const elapsed = time - lastTime;
        if (elapsed > fpsInterval) {
          lastTime = time - (elapsed % fpsInterval);
          draw();
          drawUndersideMatrix();
          drawWeaponMatrix();

          // Force Three.js to upload updated canvas texture to GPU
          if (matrixTexture) matrixTexture.needsUpdate = true;
          if (undersideTexture) undersideTexture.needsUpdate = true;
          if (wallTexture) wallTexture.needsUpdate = true;
          if (weaponTexture) weaponTexture.needsUpdate = true;
        }
      }
      requestAnimationFrame(update);
    }

    // THREE.JS INITIALIZATION
    function initEngine() {
      // Initialize matrix offscreen textures before building scene objects
      initMatrixRain();

      const container = document.getElementById("canvas-container");

      // Scene
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x04010a);
      scene.fog = new THREE.FogExp2(0x04010a, 0.0058);

      // Camera
      camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1350);
      camera.position.set(0, defaultPlayerHeight, 0);
      // Yaw around world Y first, then pitch around local X, so diagonal
      // mouse movement never introduces roll (default XYZ order does).
      camera.rotation.order = 'YXZ';

      // Renderer
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      if (renderer.capabilities) {
        const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        if (weaponTexture) weaponTexture.anisotropy = maxAniso;
        if (matrixTexture) matrixTexture.anisotropy = maxAniso;
        if (undersideTexture) undersideTexture.anisotropy = maxAniso;
        if (wallTexture) wallTexture.anisotropy = maxAniso;
      }
      container.appendChild(renderer.domElement);

      // Lights
      const ambientLight = new THREE.AmbientLight(0x0e0a25, 1.8);
      scene.add(ambientLight);

      themeDirectionalLightPrimary = new THREE.DirectionalLight(currentTheme.colorHex, 2.2);
      themeDirectionalLightPrimary.position.set(20, 40, 20);
      scene.add(themeDirectionalLightPrimary);

      themeDirectionalLightSecondary = new THREE.DirectionalLight(currentTheme.colorHexSecondary, 1.5);
      themeDirectionalLightSecondary.position.set(-20, 30, -20);
      scene.add(themeDirectionalLightSecondary);

      // Cyber Grid helper (Dynamic scrollable grid texture)
      gridTexture = createGridTexture();
      const gridGeom = new THREE.PlaneGeometry(260, 260, 100, 100);
      applyTerrainHeights(gridGeom);
      const gridMat = new THREE.MeshBasicMaterial({
        map: gridTexture,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const gridMesh = new THREE.Mesh(gridGeom, gridMat);
      gridMesh.rotation.x = -Math.PI / 2;
      gridMesh.position.y = 0.015; // slightly above ground to prevent z-fighting
      scene.add(gridMesh);

      // Ground plane
      const groundGeom = new THREE.PlaneGeometry(300, 300, 120, 120);
      applyTerrainHeights(groundGeom);
      const groundMat = new THREE.MeshStandardMaterial({
        color: 0x010004,
        roughness: 1.0,
        metalness: 0.0
      });
      const ground = new THREE.Mesh(groundGeom, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0;
      scene.add(ground);

      // Outer Arena Boundary Walls (Ultra-Tall Skyscraper Matrix Backdrop)
      const wallDist = 125;
      const wallH = 480;
      const wallW = 250; // 2 * wallDist

      const wallGeom = new THREE.PlaneGeometry(wallW, wallH);
      wallMaterial = new THREE.MeshLambertMaterial({
        color: 0x020108,
        emissive: currentTheme.colorHex,
        emissiveMap: wallTexture,
        emissiveIntensity: 0.8,
        reflectivity: 0,
        side: THREE.DoubleSide
      });

      // North Wall
      const wallN = new THREE.Mesh(wallGeom, wallMaterial);
      wallN.position.set(0, wallH / 2, -wallDist);
      scene.add(wallN);

      // South Wall
      const wallS = new THREE.Mesh(wallGeom, wallMaterial);
      wallS.position.set(0, wallH / 2, wallDist);
      wallS.rotation.y = Math.PI;
      scene.add(wallS);

      // East Wall
      const wallE = new THREE.Mesh(wallGeom, wallMaterial);
      wallE.position.set(wallDist, wallH / 2, 0);
      wallE.rotation.y = -Math.PI / 2;
      scene.add(wallE);

      // West Wall
      const wallW_mesh = new THREE.Mesh(wallGeom, wallMaterial);
      wallW_mesh.position.set(-wallDist, wallH / 2, 0);
      wallW_mesh.rotation.y = Math.PI / 2;
      scene.add(wallW_mesh);

      staticWorldTargets = [ground, wallN, wallS, wallE, wallW_mesh];

      // Shared matte tower material across all data towers & plates (zero specular reflection)
      towerMaterial = new THREE.MeshLambertMaterial({
        color: 0x05030e,
        reflectivity: 0,
        emissive: currentTheme.colorHex,
        emissiveMap: matrixTexture,
        emissiveIntensity: 1.5
      });
      // Non-directional twinkling Matrix & panel material for plate/bridge undersides
      towerUndersideMaterial = new THREE.MeshLambertMaterial({
        color: 0x05030e,
        reflectivity: 0,
        emissive: currentTheme.colorHex,
        emissiveMap: undersideTexture,
        emissiveIntensity: 1.35
      });
      const plateMaterials = [
        towerMaterial,          // +X vertical side (Matrix rain)
        towerMaterial,          // -X vertical side (Matrix rain)
        towerMaterial,          // +Y top surface (Matrix code stays on top)
        towerUndersideMaterial, // -Y underside (twinkling Matrix & cyber-grid without sideways drift)
        towerMaterial,          // +Z vertical side (Matrix rain)
        towerMaterial           // -Z vertical side (Matrix rain)
      ];

      function applyBoxSideMatrixUV(geom, boxW, boxH, boxD) {
        const uv = geom.attributes.uv;
        if (!uv) return;
        const faceScale = [
          [boxD / 14, boxH / 22],
          [boxD / 14, boxH / 22],
          [boxW / 14, boxD / 14],
          [boxW / 14, boxD / 14],
          [boxW / 14, boxH / 22],
          [boxW / 14, boxH / 22]
        ];
        for (let f = 0; f < 6; f++) {
          const [su, sv] = faceScale[f];
          for (let k = 0; k < 4; k++) {
            const idx = f * 4 + k;
            uv.setXY(idx, uv.getX(idx) * su, uv.getY(idx) * sv);
          }
        }
        uv.needsUpdate = true;
      }

      // Data towers keep the theme-colored matrix surface without decorative LEDs.
      const minDistance = 15;

      const innerTowers = [];
      towerPlates = [];
      launchPads = [];

      function createDataTower(x, z, customH = null, isPerimeter = false) {
        if (Math.sqrt(x * x + z * z) < minDistance) return;

        const w = 4.2 + Math.random() * 4.2;
        const d = 4.2 + Math.random() * 4.2;
        const h = customH || (Math.random() < 0.72
          ? (175 + Math.random() * 62)   // High summit spires ending at ~175m–237m
          : (85 + Math.random() * 72));  // Mid-altitude stepping spires (~85m–157m)

        const towerGeom = new THREE.BoxGeometry(w, h, d);
        applyBoxSideMatrixUV(towerGeom, w, h, d);
        const groundY = getGroundHeight(x, z);
        const towerMesh = new THREE.Mesh(towerGeom, towerMaterial);
        towerMesh.position.set(x, groundY + h / 2, z);
        scene.add(towerMesh);
        staticWorldTargets.push(towerMesh);

        // Save coordinates + roof topY for sliding & tower-top grapple landing / enemy climbing
        const towerEntry = {
          mesh: towerMesh,
          x,
          z,
          w,
          d,
          h,
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          bottomY: groundY,
          topY: groundY + h,
          isPlateau: false
        };
        towers.push(towerEntry);
        if (!isPerimeter) innerTowers.push(towerEntry);
      }

      // Inner Grid Towers (multi-tier towering cyberpunk spires up to ~240m)
      for (let col = -3; col <= 3; col++) {
        for (let row = -3; row <= 3; row++) {
          const x = col * 24 + (Math.random() - 0.5) * 8;
          const z = row * 24 + (Math.random() - 0.5) * 8;
          createDataTower(x, z, null, false);
        }
      }

      // Border & Perimeter Towers lining the high skyline boundaries
      const borderDistance = 110;
      const borderStep = 16;
      for (let pos = -borderDistance; pos <= borderDistance; pos += borderStep) {
        // North & South perimeter edges
        const heightN = 175 + Math.random() * 125;
        const heightS = 175 + Math.random() * 125;
        createDataTower(pos + (Math.random() - 0.5) * 4, -borderDistance + (Math.random() - 0.5) * 4, heightN, true);
        createDataTower(pos + (Math.random() - 0.5) * 4, borderDistance + (Math.random() - 0.5) * 4, heightS, true);

        // West & East perimeter edges
        const heightW = 175 + Math.random() * 125;
        const heightE = 175 + Math.random() * 125;
        createDataTower(-borderDistance + (Math.random() - 0.5) * 4, pos + (Math.random() - 0.5) * 4, heightW, true);
        createDataTower(borderDistance + (Math.random() - 0.5) * 4, pos + (Math.random() - 0.5) * 4, heightE, true);
      }

      // Elevated Tower-Centered Plates (crown decks on top & upper-shaft collars right where towers end)
      function createTowerPlate(hostTower, isCollar = false, heightRatio = 0.84, preferredSpan = null) {
        const thick = 3.2;
        const yCenter = isCollar
          ? hostTower.bottomY + hostTower.h * heightRatio
          : hostTower.topY + thick * 0.5;
        const bottomY = yCenter - thick * 0.5;
        const topY = yCenter + thick * 0.5;

        let spanBoost = preferredSpan !== null
          ? preferredSpan
          : (isCollar ? (9.5 + Math.random() * 4.5) : (10.5 + Math.random() * 5.0));

        // Trim span slightly if an existing plate sits at the exact same altitude nearby (prevents Z-fighting)
        for (const existing of towerPlates) {
          if (Math.abs(existing.topY - topY) >= 4.0) continue;
          const dx = Math.abs(existing.x - hostTower.x);
          const dz = Math.abs(existing.z - hostTower.z);
          if (dx < (existing.w + hostTower.w + spanBoost) * 0.5 + 1.2 && dz < (existing.d + hostTower.d + spanBoost) * 0.5 + 1.2) {
            const safeSpanX = (dx - existing.w * 0.5 - 1.2) * 2 - hostTower.w;
            const safeSpanZ = (dz - existing.d * 0.5 - 1.2) * 2 - hostTower.d;
            spanBoost = Math.min(spanBoost, Math.max(safeSpanX, safeSpanZ));
          }
        }
        if (spanBoost < 4.0) return false;

        const w = hostTower.w + spanBoost;
        const d = hostTower.d + spanBoost;

        const deckGeom = new THREE.BoxGeometry(w, thick, d);
        applyBoxSideMatrixUV(deckGeom, w, thick, d);
        const deckMesh = new THREE.Mesh(deckGeom, plateMaterials);
        deckMesh.position.set(hostTower.x, yCenter, hostTower.z);

        scene.add(deckMesh);
        staticWorldTargets.push(deckMesh);
        const plateEntry = {
          mesh: deckMesh,
          x: hostTower.x,
          z: hostTower.z,
          w,
          d,
          minX: hostTower.x - w / 2,
          maxX: hostTower.x + w / 2,
          minZ: hostTower.z - d / 2,
          maxZ: hostTower.z + d / 2,
          bottomY,
          topY,
          isPlateau: true,
          isCollar,
          hostTower
        };
        towers.push(plateEntry);
        towerPlates.push(plateEntry);
        if (isCollar) {
          hostTower.collarDeck = plateEntry;
        } else {
          hostTower.crownTopY = topY;
        }
        return true;
      }

      // 1. Dense Summit Plate Canopy: every tall inner tower ending in the upper skyline (>= 165m) gets a top crown plate
      for (const t of innerTowers) {
        if (t.h >= 165) {
          createTowerPlate(t, false);
        }
      }

      // 2. Extra Upper-Summit Collar Plates right in the height band where towers terminate (~170m–215m)
      let upperCollarCount = 0;
      const tallSpireCandidates = innerTowers
        .filter(t => t.h >= 195)
        .sort((a, b) => b.h - a.h);
      for (const t of tallSpireCandidates) {
        if (upperCollarCount >= 12) break;
        const ratio = 0.81 + Math.random() * 0.08;
        if (createTowerPlate(t, true, ratio, 10.0 + Math.random() * 4.0)) {
          upperCollarCount++;
        }
      }

      // 3. Stepping Plates on mid-altitude towers (85m–160m) for climbing routes up to the summit canopy
      let midPlateCount = 0;
      const midTowers = innerTowers
        .filter(t => t.h < 165)
        .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
      for (const t of midTowers) {
        if (midPlateCount >= 8) break;
        const useCollar = t.h >= 125 && midPlateCount % 2 === 1;
        if (createTowerPlate(t, useCollar, 0.72, 9.5 + Math.random() * 3.5)) {
          midPlateCount++;
        }
      }

      // 3b. Connecting Matte Sky-Bridges between nearby upper summit plates
      const summitCrowns = towerPlates.filter(p => !p.isCollar && p.topY >= 175);
      const bridgePairs = [];
      for (let i = 0; i < summitCrowns.length; i++) {
        for (let j = i + 1; j < summitCrowns.length; j++) {
          const a = summitCrowns[i];
          const b = summitCrowns[j];
          const horizDist = Math.hypot(b.x - a.x, b.z - a.z);
          const heightDiff = Math.abs(a.topY - b.topY);
          if (horizDist >= 16 && horizDist <= 34 && heightDiff <= 16) {
            bridgePairs.push({ a, b, score: horizDist + heightDiff * 0.9 });
          }
        }
      }
      bridgePairs.sort((p, q) => p.score - q.score);

      const bridgeDegree = new Map();
      let bridgesBuilt = 0;
      const bridgeHalfW = 1.6;
      const bridgeThick = 1.2;
      for (const pair of bridgePairs) {
        if (bridgesBuilt >= 14) break;
        const { a, b } = pair;
        const degA = bridgeDegree.get(a) || 0;
        const degB = bridgeDegree.get(b) || 0;
        if (degA >= 2 || degB >= 2) continue;

        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const centerDist = Math.hypot(dx, dz);
        const dirX = dx / centerDist;
        const dirZ = dz / centerDist;

        const insetA = Math.min(a.w * 0.5 / Math.max(0.15, Math.abs(dirX)), a.d * 0.5 / Math.max(0.15, Math.abs(dirZ))) - 0.65;
        const insetB = Math.min(b.w * 0.5 / Math.max(0.15, Math.abs(dirX)), b.d * 0.5 / Math.max(0.15, Math.abs(dirZ))) - 0.65;
        const ax = a.x + dirX * insetA;
        const az = a.z + dirZ * insetA;
        const bx = b.x - dirX * insetB;
        const bz = b.z - dirZ * insetB;
        const spanHoriz = Math.hypot(bx - ax, bz - az);
        if (spanHoriz < 2.2) continue;

        const ay = a.topY;
        const by = b.topY;
        const fullSpan = Math.hypot(spanHoriz, by - ay) + 1.6;

        const bridgeGeom = new THREE.BoxGeometry(bridgeHalfW * 2, bridgeThick, fullSpan);
        applyBoxSideMatrixUV(bridgeGeom, bridgeHalfW * 2, bridgeThick, fullSpan);
        const bridgeMesh = new THREE.Mesh(bridgeGeom, plateMaterials);
        bridgeMesh.position.set((ax + bx) * 0.5, (ay + by) * 0.5 - bridgeThick * 0.5, (az + bz) * 0.5);
        bridgeMesh.lookAt(bx, by - bridgeThick * 0.5, bz);
        scene.add(bridgeMesh);
        staticWorldTargets.push(bridgeMesh);

        towers.push({
          mesh: bridgeMesh,
          isBridge: true,
          isPlateau: true,
          ax,
          ay,
          az,
          bx,
          by,
          bz,
          dirX,
          dirZ,
          length: spanHoriz,
          halfW: bridgeHalfW,
          thick: bridgeThick,
          topY: Math.max(ay, by),
          bottomY: Math.min(ay, by) - bridgeThick
        });
        bridgeDegree.set(a, degA + 1);
        bridgeDegree.set(b, degB + 1);
        bridgesBuilt++;
      }

      // 4 Flush Terrain-Embedded Cyber Grav-Pads synced to active theme colors
      const padCandidates = [
        { x: 0, z: -13 },
        { x: 18, z: 12 },
        { x: -18, z: 12 },
        { x: 0, z: 24 }
      ];
      padCandidates.forEach((pc, padIdx) => {
        let px = pc.x;
        let pz = pc.z;
        for (let attempt = 0; attempt < 8; attempt++) {
          if (!isBlockedByTower(px, pz, 2.6, 0)) break;
          px += (attempt % 2 === 0 ? 1 : -1) * 3.5;
          pz += 2.5;
        }
        if (isBlockedByTower(px, pz, 2.2, 0)) return;
        const py = getGroundHeight(px, pz);

        // Compute terrain slope normal so the pad embeds flush into uneven ground
        const eps = 0.65;
        const hL = getGroundHeight(px - eps, pz);
        const hR = getGroundHeight(px + eps, pz);
        const hD = getGroundHeight(px, pz - eps);
        const hU = getGroundHeight(px, pz + eps);
        const surfNormal = new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();

        const padGroup = new THREE.Group();
        padGroup.position.set(px, py, pz);
        padGroup.quaternion.setFromUnitVectors(_upAxis, surfNormal);

        // Deeply recessed octagonal socket sharing towerMaterial (zero floating edges)
        const socketGeom = new THREE.CylinderGeometry(2.05, 2.65, 1.5, 8);
        const socketMesh = new THREE.Mesh(socketGeom, towerMaterial);
        socketMesh.position.y = -0.71;
        padGroup.add(socketMesh);

        // Recessed dark matte emitter well
        const wellGeom = new THREE.CircleGeometry(1.76, 8);
        wellGeom.rotateX(-Math.PI / 2);
        const wellMat = new THREE.MeshLambertMaterial({ color: 0x020108, reflectivity: 0 });
        const wellMesh = new THREE.Mesh(wellGeom, wellMat);
        wellMesh.position.y = 0.048;
        padGroup.add(wellMesh);

        // Flush outer theme rim & crisp octagonal bezel line
        const primaryMat = new THREE.MeshBasicMaterial({
          color: currentTheme.colorHex,
          transparent: true,
          opacity: 0.88
        });
        const outerBezelGeom = new THREE.RingGeometry(1.74, 2.02, 8);
        outerBezelGeom.rotateX(-Math.PI / 2);
        const outerBezel = new THREE.Mesh(outerBezelGeom, primaryMat);
        outerBezel.position.y = 0.055;
        padGroup.add(outerBezel);

        // Counter-rotating inner secondary-theme octagon ring
        const secondaryMat = new THREE.MeshBasicMaterial({
          color: currentTheme.colorHexSecondary,
          transparent: true,
          opacity: 0.92
        });
        const innerRingGeom = new THREE.RingGeometry(0.76, 0.96, 8);
        innerRingGeom.rotateX(-Math.PI / 2);
        const innerRing = new THREE.Mesh(innerRingGeom, secondaryMat);
        innerRing.position.y = 0.06;
        padGroup.add(innerRing);

        // Core emitter plate
        const brightColor = currentTheme.colorHexBright || currentTheme.colorHex;
        const coreMat = new THREE.MeshBasicMaterial({
          color: brightColor,
          transparent: true,
          opacity: 0.72
        });
        const corePlateGeom = new THREE.CircleGeometry(0.36, 8);
        corePlateGeom.rotateX(-Math.PI / 2);
        const corePlate = new THREE.Mesh(corePlateGeom, coreMat);
        corePlate.position.y = 0.062;
        padGroup.add(corePlate);

        // 2 Subtle rising holographic grav-field rings
        const holoRings = [];
        const brightMats = [coreMat];
        for (let hi = 0; hi < 2; hi++) {
          const holoGeom = new THREE.RingGeometry(1.12, 1.24, 8);
          holoGeom.rotateX(-Math.PI / 2);
          const holoMat = new THREE.MeshBasicMaterial({
            color: brightColor,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const holoMesh = new THREE.Mesh(holoGeom, holoMat);
          holoMesh.position.y = 0.2;
          padGroup.add(holoMesh);
          holoRings.push({ mesh: holoMesh, mat: holoMat, phaseOffset: hi * 0.5 + padIdx * 0.21 });
          brightMats.push(holoMat);
        }

        scene.add(padGroup);
        launchPads.push({
          pos: new THREE.Vector3(px, py + 0.06, pz),
          group: padGroup,
          innerRing,
          holoRings,
          isSlingshot: false,
          primaryMats: [primaryMat],
          secondaryMats: [secondaryMat],
          brightMats
        });
      });

      // 4b. High-Altitude Rooftop Slingshot Booster Pads (horizontal parabolic skyline catapults)
      const slingshotQuadrants = [
        { qx: -1, qz: -1 },
        { qx: 1, qz: -1 },
        { qx: -1, qz: 1 },
        { qx: 1, qz: 1 }
      ];
      const usedSlingshotPlates = new Set();
      slingshotQuadrants.forEach((q, sIdx) => {
        let hostPlate = null;
        let bestHostScore = -Infinity;
        for (const p of summitCrowns) {
          if (usedSlingshotPlates.has(p)) continue;
          if (Math.sign(p.x || 1) !== q.qx || Math.sign(p.z || 1) !== q.qz) continue;
          const distFromCenter = Math.hypot(p.x, p.z);
          const score = distFromCenter * 0.6 + p.topY * 0.35;
          if (score > bestHostScore) {
            bestHostScore = score;
            hostPlate = p;
          }
        }
        if (!hostPlate) return;

        // Pick a distant skyline plate across the arena as visual launch target
        let targetPlate = null;
        let bestTargetScore = -Infinity;
        for (const cand of summitCrowns) {
          if (cand === hostPlate) continue;
          const d = Math.hypot(cand.x - hostPlate.x, cand.z - hostPlate.z);
          if (d < 42 || d > 95) continue;
          const inwardAlign = ((cand.x - hostPlate.x) * (-hostPlate.x) + (cand.z - hostPlate.z) * (-hostPlate.z)) / Math.max(1, d * Math.hypot(hostPlate.x, hostPlate.z));
          const tScore = inwardAlign * 40 + (cand.topY - hostPlate.topY) * 0.3 + d * 0.25;
          if (tScore > bestTargetScore) {
            bestTargetScore = tScore;
            targetPlate = cand;
          }
        }
        const rawDirX = targetPlate ? (targetPlate.x - hostPlate.x) : -hostPlate.x;
        const rawDirZ = targetPlate ? (targetPlate.z - hostPlate.z) : -hostPlate.z;
        const rawLen = Math.max(0.01, Math.hypot(rawDirX, rawDirZ));
        const dirX = rawDirX / rawLen;
        const dirZ = rawDirZ / rawLen;

        const edgeOffset = Math.min(3.2, Math.min(hostPlate.w, hostPlate.d) * 0.24);
        const sx = hostPlate.x + dirX * edgeOffset;
        const sz = hostPlate.z + dirZ * edgeOffset;
        const sy = hostPlate.topY;

        usedSlingshotPlates.add(hostPlate);
        hostPlate.slingshotDir = { x: dirX, z: dirZ };

        const padGroup = new THREE.Group();
        padGroup.position.set(sx, sy, sz);
        padGroup.rotation.y = Math.atan2(dirX, dirZ);

        // Flush matte socket recessed directly into the plate top
        const socketGeom = new THREE.CylinderGeometry(1.9, 2.4, 1.4, 8);
        const socketMesh = new THREE.Mesh(socketGeom, towerMaterial);
        socketMesh.position.y = -0.66;
        padGroup.add(socketMesh);

        const wellGeom = new THREE.CircleGeometry(1.62, 8);
        wellGeom.rotateX(-Math.PI / 2);
        const wellMat = new THREE.MeshLambertMaterial({ color: 0x020108, reflectivity: 0 });
        const wellMesh = new THREE.Mesh(wellGeom, wellMat);
        wellMesh.position.y = 0.045;
        padGroup.add(wellMesh);

        const primaryMat = new THREE.MeshBasicMaterial({
          color: currentTheme.colorHex,
          transparent: true,
          opacity: 0.9
        });
        const outerBezelGeom = new THREE.RingGeometry(1.6, 1.88, 8);
        outerBezelGeom.rotateX(-Math.PI / 2);
        const outerBezel = new THREE.Mesh(outerBezelGeom, primaryMat);
        outerBezel.position.y = 0.052;
        padGroup.add(outerBezel);

        const secondaryMat = new THREE.MeshBasicMaterial({
          color: currentTheme.colorHexSecondary,
          transparent: true,
          opacity: 0.92
        });
        const innerRingGeom = new THREE.RingGeometry(0.68, 0.86, 8);
        innerRingGeom.rotateX(-Math.PI / 2);
        const innerRing = new THREE.Mesh(innerRingGeom, secondaryMat);
        innerRing.position.y = 0.058;
        padGroup.add(innerRing);

        // Forward launch chevrons pointing along local +Z
        const brightColor = currentTheme.colorHexBright || currentTheme.colorHex;
        const chevrons = [];
        const brightMats = [];
        for (let ci = 0; ci < 2; ci++) {
          const chevGroup = new THREE.Group();
          const chevMat = new THREE.MeshBasicMaterial({
            color: brightColor,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const armGeom = new THREE.PlaneGeometry(0.24, 1.12);
          armGeom.rotateX(-Math.PI / 2);
          const leftArm = new THREE.Mesh(armGeom, chevMat);
          leftArm.position.set(-0.34, 0, -0.18);
          leftArm.rotation.y = 0.65;
          const rightArm = new THREE.Mesh(armGeom, chevMat);
          rightArm.position.set(0.34, 0, -0.18);
          rightArm.rotation.y = -0.65;
          chevGroup.add(leftArm, rightArm);
          chevGroup.position.set(0, 0.16, 0);
          padGroup.add(chevGroup);
          chevrons.push({ mesh: chevGroup, mat: chevMat, phaseOffset: ci * 0.5 + sIdx * 0.19 });
          brightMats.push(chevMat);
        }

        scene.add(padGroup);
        launchPads.push({
          pos: new THREE.Vector3(sx, sy + 0.06, sz),
          group: padGroup,
          innerRing,
          chevrons,
          isSlingshot: true,
          boostDir: new THREE.Vector3(dirX, 0, dirZ),
          horizBoost: 45,
          upBoost: 24,
          primaryMats: [primaryMat],
          secondaryMats: [secondaryMat],
          brightMats
        });
      });

      // Add subtle elegant neon light pillars
      const proposedPillars = [
        {x: -44, z: -44}, {x: 44, z: -44},
        {x: -44, z: 44}, {x: 44, z: 44}
      ];

      proposedPillars.forEach((pos, idx) => {
        // Check distance from existing towers to avoid overlapping
        let tooClose = false;
        for (let t of towers) {
          const tx = t.mesh.position.x;
          const tz = t.mesh.position.z;
          const dist = Math.sqrt((pos.x - tx) ** 2 + (pos.z - tz) ** 2);
          if (dist < 7.0) {
            tooClose = true;
            break;
          }
        }

        // Shift position slightly if it overlaps with a tower
        let finalX = pos.x;
        let finalZ = pos.z;
        if (tooClose) {
          finalX += (Math.random() - 0.5) * 8;
          finalZ += (Math.random() - 0.5) * 8;
        }

        const isSecondary = (idx % 2 !== 0);
        const color = isSecondary ? currentTheme.colorHexSecondary : currentTheme.colorHex;
        const pillarGroup = new THREE.Group();
        const pillarY = getGroundHeight(finalX, finalZ);
        pillarGroup.position.set(finalX, pillarY, finalZ);

        // Dark matte base
        const baseGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8);
        const baseMat = new THREE.MeshLambertMaterial({ color: 0x0a0a14, reflectivity: 0 });
        const base = new THREE.Mesh(baseGeom, baseMat);
        base.position.y = 0.3;
        pillarGroup.add(base);

        // Top cap
        const capGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.4, 8);
        const cap = new THREE.Mesh(capGeom, baseMat);
        cap.position.y = 6.8;
        pillarGroup.add(cap);

        // Thin dark matte central support rod
        const rodGeom = new THREE.CylinderGeometry(0.06, 0.06, 6.0, 8);
        const rod = new THREE.Mesh(rodGeom, baseMat);
        rod.position.y = 3.5;
        pillarGroup.add(rod);

        // Glowing neon sleeves (non-reflective)
        const neonGeom = new THREE.CylinderGeometry(0.14, 0.14, 5.2, 8);
        const neonMat = new THREE.MeshLambertMaterial({
          color: color,
          emissive: color,
          emissiveIntensity: 2.2,
          transparent: true,
          opacity: 0.9,
          reflectivity: 0
        });
        const neonSleeve = new THREE.Mesh(neonGeom, neonMat);
        neonSleeve.position.y = 3.5;
        pillarGroup.add(neonSleeve);

        // Decorative structural rings around the neon sleeve
        const ringMat = new THREE.MeshLambertMaterial({ color: 0x11111e, reflectivity: 0 });
        for (let r = 0; r < 3; r++) {
          const ringGeom = new THREE.TorusGeometry(0.18, 0.04, 8, 16);
          const ring = new THREE.Mesh(ringGeom, ringMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 1.8 + r * 1.7;
          pillarGroup.add(ring);
        }

        // Localized PointLight to cast a beautiful neon glow on ground and towers
        const pointLight = new THREE.PointLight(color, 1.2, 20);
        pointLight.position.y = 3.5;
        pillarGroup.add(pointLight);

        scene.add(pillarGroup);
        staticWorldTargets.push(pillarGroup);

        neonPillars.push({
          mesh: neonSleeve,
          light: pointLight,
          isSecondary: isSecondary
        });
      });

      // Cyberpunk Weapon Arsenal (Blaster Cyber-Pistol, Scatter Breacher, Rail Accelerator, Cyber-Katana)
      weaponArsenal = buildWeaponArsenal(THREE, currentTheme, weaponTexture);
      weaponGroup = weaponArsenal.root;
      katanaGroup = weaponArsenal.katanaGroup;
      weaponArsenal.setActiveWeapon(activeWeaponId);

      // Align gun & katana to camera viewport space
      weaponGroup.position.set(0.32, -0.28, -0.75);
      camera.add(weaponGroup);
      if (katanaGroup) {
        katanaGroup.visible = false;
        camera.add(katanaGroup);
      }
      scene.add(camera);

      // POST-PROCESSING PIPELINE FOR NEON GLOW BLOOM
      try {
        const renderPass = new THREE.RenderPass(scene, camera);
        const bloomPass = new THREE.UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          2.2,  // neon glow strength
          0.42, // glow radius
          0.08  // threshold limit (low makes almost everything neon)
        );

        composer = new THREE.EffectComposer(renderer);
        composer.addPass(renderPass);
        composer.addPass(bloomPass);
      } catch (err) {
        console.warn("Bloom composer unavailable, using direct renderer:", err);
        composer = null;
      }

      // POINTER LOCK CONTROLS
      controls = new THREE.PointerLockControls(camera, renderer.domElement);
      controls.pointerSpeed = mouseSensitivity;

      controls.addEventListener("lock", () => {
        isLocked = true;
        startOverlay.classList.add("hidden");
        if (!gameStarted || gameOver) {
          startMainGameplay();
        } else if (!upgradeModalOpen) {
          syncBottomHudVisibility(true);
          synth.setMusicState(true, difficulty.tier, Boolean(activeBossId && enemies.some(e => e.id === activeBossId)));
        }
      });

      controls.addEventListener("unlock", () => {
        isLocked = false;
        // Pause view or show resumption prompt if game is active
        if (usePointerLock && gameStarted && !gameOver && !upgradeModalOpen) {
          synth.setMusicState(false, difficulty.tier, false);
          syncBottomHudVisibility(false);
          startOverlay.classList.remove("hidden");
          const title = startOverlay.querySelector("h1");
          const btn = initBtn;
          if (title) title.innerText = "UPLINK_PAUSED";
          if (btn) btn.innerText = "RESUME PROTOCOL";
        }
      });

      // Handle iframe pointer lock rejection automatically
      document.addEventListener("pointerlockerror", () => {
        console.warn("Pointer lock error/restriction (e.g. iframe context). Switching to Free Mouse mode.");
        usePointerLock = false;
        controlMode = 'free';
        updateControlUI();
        isLocked = true;
        startOverlay.classList.add("hidden");
        if (!gameStarted || gameOver) {
          startMainGameplay();
        }
      });

      // Canvas / Overlay click handler to easily start or resume
      window.addEventListener("click", (e) => {
        if (settingsPanel && settingsPanel.contains(e.target)) return;
        if (settingsToggleBtn && settingsToggleBtn.contains(e.target)) return;
        if (upgradeModalOpen) return;

        if (e.target !== renderer.domElement) return;
        if (usePointerLock && gameStarted && !gameOver && !isLocked) {
          if (controls) {
            try { controls.lock(); } catch (err) {}
          }
        } else if (!usePointerLock && gameStarted && !gameOver && !isLocked) {
          if (e.target === renderer.domElement) {
            isLocked = true;
            startOverlay.classList.add("hidden");
            syncBottomHudVisibility(true);
            synth.setMusicState(true, difficulty.tier, Boolean(activeBossId && enemies.some(e => e.id === activeBossId)));
          }
        }
      });

      // DRAG-TO-LOOK & TOUCH CONTROLS SETUP
      const joystickZone = document.getElementById("joystick-zone");
      const joystickKnob = document.getElementById("joystick-knob");
      const touchShootBtn = document.getElementById("touch-shoot-btn");
      const touchJumpBtn = document.getElementById("touch-jump-btn");
      const touchDashBtn = document.getElementById("touch-dash-btn");
      const touchSlashBtn = document.getElementById("touch-slash-btn");
      const touchGrappleBtn = document.getElementById("touch-grapple-btn");
      const touchReelUpBtn = document.getElementById("touch-reel-up-btn");
      const touchRappelDownBtn = document.getElementById("touch-rappel-down-btn");
      const touchWeaponBtn = document.getElementById("touch-weapon-btn");

      // 1. Joystick movement tracking
      if (joystickZone && joystickKnob) {
        joystickZone.addEventListener("pointerdown", (e) => {
          if (controlMode !== 'touch' || !isLocked || gameOver || upgradeModalOpen || joystickActive) return;
          joystickActive = true;
          joystickPointerId = e.pointerId;
          const rect = joystickZone.getBoundingClientRect();
          joystickStartPos = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
          };
          joystickZone.setPointerCapture(e.pointerId);
          e.stopPropagation();
        });

        joystickZone.addEventListener("pointermove", (e) => {
          if (!joystickActive || e.pointerId !== joystickPointerId) return;
          
          const deltaX = e.clientX - joystickStartPos.x;
          const deltaY = e.clientY - joystickStartPos.y;
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
          const maxRadius = 40; // comfortable pull range

          let clampedX = deltaX;
          let clampedY = deltaY;

          if (distance > maxRadius) {
            clampedX = (deltaX / distance) * maxRadius;
            clampedY = (deltaY / distance) * maxRadius;
          }

          joystickKnob.style.transform = `translate(${clampedX}px, ${clampedY}px)`;

          // Normalize values to -1 ... 1
          moveVector.x = clampedX / maxRadius;
          moveVector.y = clampedY / maxRadius; // positive = backward, negative = forward
          e.stopPropagation();
        });

        const resetJoystick = (e) => {
          if (!joystickActive || (e?.pointerId !== undefined && e.pointerId !== joystickPointerId)) return;
          joystickActive = false;
          joystickPointerId = null;
          joystickKnob.style.transform = `translate(0px, 0px)`;
          moveVector = { x: 0, y: 0 };
          if (e && e.pointerId !== undefined) {
            try { joystickZone.releasePointerCapture(e.pointerId); } catch(err) {}
          }
        };

        joystickZone.addEventListener("pointerup", resetJoystick);
        joystickZone.addEventListener("pointercancel", resetJoystick);
        joystickZone.addEventListener("lostpointercapture", resetJoystick);
      }

      // 2. Touch Shoot, Jump, Dash, Slash, Grapple & Weapon Swap buttons
      if (touchShootBtn) {
        touchShootBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (controlMode === "touch" && isLocked && !gameOver && !upgradeModalOpen) {
            fireHeld = true;touchShootBtn.setPointerCapture(e.pointerId);fireLaserBlaster();
          }
        });
      }

      for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) touchShootBtn?.addEventListener(event, () => { fireHeld = false; });

      if (touchJumpBtn) {
        touchJumpBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isLocked || gameOver || upgradeModalOpen) return;
          if (grappleActive) {
            detachGrapple(true);
          } else if (!isJumping) {
            isJumping = true;
            playerVelocityY = jumpPower;
            addLog("AUXILIARY JET THRUST: JUMPED");
          }
        });
      }

      if (touchDashBtn) {
        touchDashBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (controlMode === 'touch' && isLocked && !gameOver && !upgradeModalOpen) {
            triggerDash();
          }
        });
      }

      if (touchSlashBtn) {
        touchSlashBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (controlMode === 'touch' && isLocked && !gameOver && !upgradeModalOpen) {
            triggerKatanaSlash();
          }
        });
      }

      if (touchGrappleBtn) {
        touchGrappleBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (controlMode === 'touch' && isLocked && !gameOver && !upgradeModalOpen) {
            toggleGrapple();
          }
        });
      }

      if (touchReelUpBtn) {
        touchReelUpBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault(); e.stopPropagation();
          touchReelDir = 1;
          try { touchReelUpBtn.setPointerCapture(e.pointerId); } catch (err) {}
        });
        for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) {
          touchReelUpBtn.addEventListener(ev, () => { if (touchReelDir === 1) touchReelDir = 0; });
        }
      }

      if (touchRappelDownBtn) {
        touchRappelDownBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault(); e.stopPropagation();
          touchReelDir = -1;
          try { touchRappelDownBtn.setPointerCapture(e.pointerId); } catch (err) {}
        });
        for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) {
          touchRappelDownBtn.addEventListener(ev, () => { if (touchReelDir === -1) touchReelDir = 0; });
        }
      }

      if (touchWeaponBtn) {
        touchWeaponBtn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (controlMode === 'touch' && isLocked && !gameOver && !upgradeModalOpen) {
            cycleWeapon(1);
          }
        });
      }

      // Direct tappable weapon slots inside #weapon-hud in Touch Mode
      WEAPON_ORDER.forEach(wId => {
        const slotBtn = document.getElementById(`weapon-slot-${wId}`);
        if (!slotBtn) return;
        slotBtn.addEventListener("pointerdown", (e) => {
          if (controlMode !== 'touch') return;
          e.preventDefault();
          e.stopPropagation();
          if (isLocked && !gameOver && !upgradeModalOpen) {
            selectWeapon(wId);
          }
        });
      });

      // 3. Look dragging for both Free Mouse and Touch Mode
      let previousPointerPosition = { x: 0, y: 0 };

      window.addEventListener("pointerdown", (e) => {
        if (!gameStarted || gameOver || !isLocked || upgradeModalOpen) return;
        if (usePointerLock || e.target?.closest?.('button, input, #settings-panel, #upgrade-overlay')) return;

        if (controlMode === 'touch') {
          // Protect only the lower-left joystick thumb zone so the entire upper viewport can pan smoothly
          if (e.clientX < window.innerWidth * 0.42 && e.clientY > window.innerHeight * 0.5) return;
          // Ignore action buttons and joystick clicks
          if (joystickZone && joystickZone.contains(e.target)) return;
          if (touchShootBtn && touchShootBtn.contains(e.target)) return;
          if (touchJumpBtn && touchJumpBtn.contains(e.target)) return;
          if (touchDashBtn && touchDashBtn.contains(e.target)) return;
          if (touchSlashBtn && touchSlashBtn.contains(e.target)) return;
          if (touchGrappleBtn && touchGrappleBtn.contains(e.target)) return;
          if (touchReelUpBtn && touchReelUpBtn.contains(e.target)) return;
          if (touchRappelDownBtn && touchRappelDownBtn.contains(e.target)) return;
          if (touchWeaponBtn && touchWeaponBtn.contains(e.target)) return;
        } else {
          // Standard FREE MOUSE mode: must click on the canvas to begin drag
          if (e.target !== renderer.domElement || e.button !== 2) return;
          e.preventDefault();
          renderer.domElement.setPointerCapture(e.pointerId);
        }

        lookPointerId = e.pointerId;
        previousLookPosition = { x: e.clientX, y: e.clientY };
        isDragging = true;
        previousPointerPosition = { x: e.clientX, y: e.clientY };
      });

      window.addEventListener("pointermove", (e) => {
        if (!gameStarted || gameOver || !isLocked || upgradeModalOpen) return;
        if (usePointerLock) return;

        if (controlMode === 'touch') {
          if (lookPointerId === null || e.pointerId !== lookPointerId) return;
          const deltaX = e.clientX - previousLookPosition.x;
          const deltaY = e.clientY - previousLookPosition.y;

          camera.rotation.y -= deltaX * 0.005; // mobile looking sensitivity
          camera.rotation.x -= deltaY * 0.005;
          camera.rotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, camera.rotation.x));

          previousLookPosition = { x: e.clientX, y: e.clientY };
        } else {
          // Free Mouse / Iframe Mode: rotate camera when dragging OR when moving over canvas
          const isOverCanvas = (e.target === renderer.domElement);
          if (!isDragging) return;

          let deltaX = 0;
          let deltaY = 0;

          if (e.movementX !== undefined && e.movementY !== undefined && (e.movementX !== 0 || e.movementY !== 0)) {
            deltaX = e.movementX;
            deltaY = e.movementY;
          } else {
            deltaX = e.clientX - previousPointerPosition.x;
            deltaY = e.clientY - previousPointerPosition.y;
          }

          camera.rotation.y -= deltaX * 0.002 * mouseSensitivity;
          camera.rotation.x -= deltaY * 0.002 * mouseSensitivity;
          camera.rotation.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, camera.rotation.x));

          previousPointerPosition = { x: e.clientX, y: e.clientY };
        }
      });

      const stopLooking = (e) => {
        if (lookPointerId !== null && e.pointerId === lookPointerId) {
          lookPointerId = null;
        }
        isDragging = false;
      };

      window.addEventListener("pointerup", stopLooking);
      window.addEventListener("pointercancel", stopLooking);

      // Input belongs to gameplay, never to settings or inactive windows.
      const editable = target => target?.closest?.('input, textarea, select, [contenteditable="true"]');
      window.addEventListener('keydown', e => {
        if (editable(e.target)) return;
        if (e.code === 'Escape' && gameStarted && !gameOver && !upgradeModalOpen) { e.preventDefault(); pauseGame(); return; }
        if (!isLocked || gameOver || upgradeModalOpen) return;
        if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
        keys[e.code.toLowerCase()] = true;
        if (e.code === 'Space' && !e.repeat) {
          if (grappleActive) {
            detachGrapple(true);
          } else if (!isJumping) {
            isJumping = true;
            playerVelocityY = jumpPower;
          }
        }
        if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) { triggerDash(); }
        if (e.code === 'KeyF' && !e.repeat) { triggerKatanaSlash(); }
        if (e.code === 'KeyQ' && !e.repeat) { toggleGrapple(); }
        if (e.code === 'Digit1') selectWeapon('blaster');
        if (e.code === 'Digit2') selectWeapon('scatter');
        if (e.code === 'Digit3') selectWeapon('rail');
      });
      window.addEventListener('keyup', e => { keys[e.code.toLowerCase()] = false; });
      window.addEventListener('wheel', e => {
        if (!isLocked || gameOver || upgradeModalOpen) return;
        if (Math.abs(e.deltaY) < 4) return;
        cycleWeapon(e.deltaY > 0 ? 1 : -1);
      }, { passive: true });
      renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
      renderer.domElement.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch' && isLocked && !gameOver && !upgradeModalOpen) {
          if (e.button === 0) {
            fireHeld = true;
            fireLaserBlaster();
          } else if (e.button === 2 && usePointerLock) {
            triggerKatanaSlash();
          }
        }
      });
      window.addEventListener('pointerup', e => { if (e.button === 0) fireHeld = false; });
      window.addEventListener('pointercancel', () => { fireHeld = false; });

      // WINDOW RESIZING
      window.addEventListener("resize", () => {
        const w = window.innerWidth;
        const h = window.innerHeight;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        renderer.setSize(w, h);
        composer.setSize(w, h);
      });

      // START FRAME LOOP
      animate();
    }

    // HUD FEEDBACK HELPERS (HITMARKER, BOSS BAR, THREAT BANNER, TARGET LOCK)
    function showHitmarker(kind = 'core') {
      const hm = document.getElementById('crosshair-hitmarker');
      if (!hm) return;
      const colorClass = kind === 'kill'
        ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
        : kind === 'shield'
          ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
          : 'bg-cyan-300 shadow-[0_0_8px_#22d3ee]';
      hm.querySelectorAll('.hit-tick').forEach(tick => {
        tick.className = tick.className.replace(/bg-\S+|shadow-\[[^\]]+\]/g, '').trim() + ' ' + colorClass;
      });
      hm.style.opacity = '1';
      hm.style.transform = kind === 'kill' ? 'scale(1.25)' : 'scale(1)';
      if (hitmarkerTimer) clearTimeout(hitmarkerTimer);
      hitmarkerTimer = setTimeout(() => {
        hm.style.opacity = '0';
        hm.style.transform = 'scale(1)';
      }, kind === 'kill' ? 170 : 110);
    }

    function showThreatBanner(text, tone = 'cyan') {
      const banner = document.getElementById('threat-banner');
      const box = document.getElementById('threat-banner-box');
      if (!banner || !box) return;
      const toneMap = {
        cyan: 'border-cyan-400/50 text-cyan-300 shadow-[0_0_16px_rgba(6,182,212,0.3)]',
        emerald: 'border-emerald-400/60 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.35)]',
        amber: 'border-amber-400/60 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.3)]',
        rose: 'border-rose-500/70 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.4)]'
      };
      box.className = `bg-slate-950/85 backdrop-blur-md border px-4 py-1.5 rounded-lg font-mono text-[11px] tracking-widest uppercase ${toneMap[tone] || toneMap.cyan}`;
      box.textContent = text;
      banner.classList.remove('hidden');
      if (threatBannerTimer) clearTimeout(threatBannerTimer);
      threatBannerTimer = setTimeout(() => {
        banner.classList.add('hidden');
      }, 2800);
    }

    function updateBossHud(boss) {
      const hud = document.getElementById('boss-hud');
      if (!hud) return;
      if (!boss || boss.hp <= 0) {
        hud.classList.add('hidden');
        return;
      }
      hud.classList.remove('hidden');
      const nameEl = document.getElementById('boss-hud-name');
      const hpTextEl = document.getElementById('boss-hud-hp-text');
      const barEl = document.getElementById('boss-hud-bar');
      if (nameEl) {
        const phaseTag = boss.phase2Triggered
          ? (boss.type === 'void_seraph' ? ' // SINGULARITY' : ' // OVERCLOCKED')
          : '';
        nameEl.textContent = `${boss.label}${phaseTag}`;
      }
      if (hpTextEl) hpTextEl.textContent = `${boss.hp}/${boss.maxHp}`;
      if (barEl) {
        barEl.style.width = `${Math.max(0, Math.round((boss.hp / boss.maxHp) * 100))}%`;
        barEl.className = boss.type === 'void_seraph'
          ? 'h-full bg-gradient-to-r from-fuchsia-600 via-violet-500 to-cyan-400 transition-all duration-150'
          : 'h-full bg-gradient-to-r from-rose-600 via-pink-500 to-amber-400 transition-all duration-150';
      }
    }

    function isObjectVisible(obj) {
      let cur = obj;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    }

    function updateTargetLockHud() {
      const lockHud = document.getElementById('target-lock-hud');
      if (!lockHud || !camera || !scene || !isLocked || gameOver) {
        if (lockHud) lockHud.classList.add('hidden');
        lastTargetLockKey = '';
        return;
      }
      if (!targetLockRaycaster) targetLockRaycaster = new THREE.Raycaster();
      targetLockRaycaster.setFromCamera(_ndcCenter, camera);
      const targetGroups = enemies.map(e => e.group);
      const hits = targetLockRaycaster.intersectObjects(targetGroups, true).filter(h => isObjectVisible(h.object));
      if (hits.length === 0) {
        lockHud.classList.add('hidden');
        lastTargetLockKey = '';
        return;
      }
      const hitObj = hits[0].object;
      const hitId = hitObj.userData?.id;
      const enemy = enemies.find(e => e.id === hitId);
      if (!enemy) {
        lockHud.classList.add('hidden');
        lastTargetLockKey = '';
        return;
      }

      const activeShields = enemy.shieldPlates ? enemy.shieldPlates.filter(p => p.alive).length : 0;
      const lockKey = `${enemy.id}:${enemy.hp}:${enemy.maxHp}:${enemy.state}:${activeShields}`;
      lockHud.classList.remove('hidden');
      if (lockKey === lastTargetLockKey) return;
      lastTargetLockKey = lockKey;

      const nameEl = document.getElementById('target-lock-name');
      const hpEl = document.getElementById('target-lock-hp');
      if (!nameEl || !hpEl) return;

      const statusTag = enemy.state === 'charge'
        ? ' [CHARGING]'
        : activeShields > 0
          ? ` [SHIELD x${activeShields}]`
          : '';
      nameEl.textContent = `${enemy.label}${statusTag}`;
      nameEl.className = `text-[9px] tracking-widest px-1.5 py-0.5 rounded bg-slate-950/75 border ${
        enemy.state === 'charge' || enemy.isBoss
          ? 'border-rose-500/50 text-rose-300'
          : activeShields > 0
            ? 'border-amber-400/50 text-amber-300'
            : 'border-cyan-500/30 text-cyan-300'
      }`;

      hpEl.innerHTML = '';
      const pips = Math.min(enemy.maxHp, 10);
      const filled = Math.ceil((enemy.hp / enemy.maxHp) * pips);
      for (let i = 0; i < pips; i++) {
        const pip = document.createElement('span');
        pip.className = `w-2 h-1 rounded-xs ${i < filled ? 'bg-cyan-300 shadow-[0_0_4px_#22d3ee]' : 'bg-slate-800'}`;
        hpEl.appendChild(pip);
      }
    }

    // SPY CORES (ENEMIES) GENERATOR
    function spawnAllEnemies() {
      enemies.forEach(e => cleanupEnemyGroup(e));
      enemies = [];
      activeBossId = null;
      updateBossHud(null);

      // Spawning calmer opening wave (5 enemies: drones + laser trooper + Cyber-Ronin + Sky-Raider jetpack gunner)
      spawnEnemyNode(0, 'glyph_drone');
      spawnEnemyNode(1, 'hex_crystal');
      spawnEnemyNode(2, 'cyber_trooper', null, 'laser');
      spawnEnemyNode(3, 'cyber_ronin');
      spawnEnemyNode(4, 'jetpack_trooper');
    }

    function spawnEnemyNode(id, forcedType = null, customPos = null, forcedVariant = null) {
      const type = forcedType || pickEnemyArchetype(difficulty.tier);
      const cfg = getArchetypeConfig(type);
      const trooperVariant = type === 'cyber_trooper'
        ? (forcedVariant || ['laser', 'smg', 'shotgun'][Math.floor(Math.random() * 3)])
        : (cfg.variant || null);

      let rx = 0, rz = 0, valid = false;
      if (customPos) {
        rx = Math.max(-110, Math.min(110, customPos.x));
        rz = Math.max(-110, Math.min(110, customPos.z));
        valid = !isBlockedByTower(rx, rz, 1.2);
      }
      if (!valid) {
        const minSpawnDist = cfg.isBoss ? 34 : type === 'micro_wisp' ? 8 : (timeElapsed < 10 ? 30 : 22);
        for (let attempt = 0; attempt < 64; attempt++) {
          if (customPos) {
            const ang = Math.random() * Math.PI * 2;
            const rad = 2.5 + Math.random() * 4.5;
            rx = Math.max(-110, Math.min(110, customPos.x + Math.cos(ang) * rad));
            rz = Math.max(-110, Math.min(110, customPos.z + Math.sin(ang) * rad));
          } else {
            rx = (Math.random() - 0.5) * 190;
            rz = (Math.random() - 0.5) * 190;
          }
          if (Math.hypot(rx - camera.position.x, rz - camera.position.z) >= minSpawnDist && !verifyMovementCollision(new THREE.Vector3(rx, 0, rz))) {
            valid = true;
            break;
          }
        }
      }
      if (!valid) return null;

      const visual = buildEnemyVisual(THREE, type, currentTheme, id, { variant: trooperVariant });
      const ry = cfg.baseYMin + Math.random() * (cfg.baseYMax - cfg.baseYMin);
      visual.group.position.set(rx, getGroundHeight(rx, rz) + ry, rz);
      scene.add(visual.group);

      const maxHp = cfg.isBoss ? cfg.hp + difficulty.tier * 3 : cfg.hp;
      const speed = cfg.speedMin + Math.random() * (cfg.speedMax - cfg.speedMin);
      const label = trooperVariant && cfg.variants?.[trooperVariant]
        ? `${cfg.label} [${cfg.variants[trooperVariant].tag}]`
        : cfg.label;

      const enemyObj = {
        id,
        type,
        variant: trooperVariant,
        label,
        role: cfg.role,
        isBoss: Boolean(cfg.isBoss),
        hp: maxHp,
        maxHp,
        points: cfg.points,
        contactDamage: cfg.contactDamage,
        healOnKill: cfg.healOnKill || 0,
        isRare: type !== 'glyph_drone',
        speed,
        baseY: ry,
        altitudeBoost: 0,
        climbY: getGroundHeight(rx, rz),
        velY: 0,
        isClimbing: false,
        climbTower: null,
        jetpackActive: false,
        floatOffset: Math.random() * Math.PI * 2,
        walkPhase: Math.random() * Math.PI * 2,
        isMovingStep: false,
        animMoveBlend: 0,
        lowerBodyYaw: 0,
        targetLowerYaw: 0,
        strideSign: 1,
        recoilKick: 0,
        slashSwingTimer: 0,
        slashDir: 1,
        burstRemaining: 0,
        burstTimer: 0,
        muzzleFlashTimer: 0,
        state: 'patrol',
        stateTimer: 0,
        actionCooldown: (timeElapsed < 10 ? 2.4 : 1.2) + Math.random() * 1.8,
        auxCooldown: cfg.novaCooldown || 6.5,
        blinkCooldown: cfg.blinkCooldown || 5.0,
        strafeDir: Math.random() > 0.5 ? 1 : -1,
        dashDir: new THREE.Vector3(),
        hitFlashTimer: 0,
        phase2Triggered: false,
        ...visual
      };

      enemies.push(enemyObj);

      if (cfg.isBoss) {
        activeBossId = id;
        updateBossHud(enemyObj);
        showThreatBanner(`BOSS DETECTED // ${cfg.label} ONLINE`, type === 'void_seraph' ? 'cyan' : 'rose');
        addLog(`ALERT: ${cfg.label} ENTERED SECTOR [HP ${maxHp}]`);
        synth.playBossSpawn();
        synth.setMusicState(gameStarted && isLocked && !gameOver && !upgradeModalOpen, difficulty.tier, true);
      }
      return enemyObj;
    }

    // ARSENAL, DASH, COMBO, PICKUPS & CYBER-MOD HELPERS
    function updateWeaponHud() {
      const isTouch = controlMode === 'touch';
      WEAPON_ORDER.forEach(wId => {
        const el = document.getElementById(`weapon-slot-${wId}`);
        if (!el) return;
        const spec = WEAPONS[wId];
        el.textContent = isTouch ? spec.shortName : `${spec.key} · ${spec.shortName}`;
        const active = wId === activeWeaponId;
        el.className = active
          ? 'py-2 sm:py-1 text-center rounded text-[9px] font-semibold tracking-wider border border-cyan-400/55 bg-cyan-500/20 text-cyan-200 transition-colors whitespace-nowrap'
          : 'py-2 sm:py-1 text-center rounded text-[9px] font-semibold tracking-wider border border-transparent text-slate-400/85 hover:text-slate-200 transition-colors whitespace-nowrap';
      });
      const touchSwapLabel = document.getElementById('touch-weapon-label') || document.getElementById('touch-weapon-btn');
      if (touchSwapLabel) {
        touchSwapLabel.textContent = WEAPONS[activeWeaponId].shortName.slice(0, 4);
      }
      if (weaponArsenal) {
        weaponArsenal.setActiveWeapon(activeWeaponId);
      }
    }

    function selectWeapon(id) {
      if (!WEAPONS[id] || activeWeaponId === id) return;
      activeWeaponId = id;
      weaponSwapDip = 1.0;
      updateWeaponHud();
      addLog(`DECK ARMED: ${WEAPONS[id].name}`);
    }

    function cycleWeapon(dir = 1) {
      const idx = WEAPON_ORDER.indexOf(activeWeaponId);
      const nextIdx = (idx + dir + WEAPON_ORDER.length) % WEAPON_ORDER.length;
      selectWeapon(WEAPON_ORDER[nextIdx]);
    }

    function updateDashHud() {
      const textEl = document.getElementById('dash-status-text');
      const barEl = document.getElementById('dash-cooldown-bar');
      const touchDashBtn = document.getElementById('touch-dash-btn');
      const maxCd = 2.4 * Math.pow(0.65, ownedMods.phase_capacitor || 0);
      const isActive = dashActiveTimer > 0;
      const ready = dashCooldown <= 0.01;
      if (textEl) textEl.textContent = isActive ? 'SURGE' : ready ? 'READY' : `${dashCooldown.toFixed(1)}S`;
      if (barEl) {
        barEl.style.width = `${ready ? 100 : Math.max(0, Math.round((1 - dashCooldown / maxCd) * 100))}%`;
        barEl.style.backgroundColor = isActive ? '#ffffff' : 'var(--theme-color)';
        barEl.style.boxShadow = isActive ? '0 0 8px var(--theme-color)' : 'none';
      }
      if (touchDashBtn) touchDashBtn.style.opacity = ready ? '1' : '0.45';
    }

    function updateKatanaHud() {
      const textEl = document.getElementById('katana-status-text');
      const barEl = document.getElementById('katana-cooldown-bar');
      const touchSlashBtn = document.getElementById('touch-slash-btn');
      const overclockMult = (overdriveTimer > 0 ? 1.45 : 1.0) * (1 + 0.18 * (ownedMods.overclock_barrel || 0));
      const maxCd = KATANA_SPEC.cooldownSec / overclockMult;
      const isParry = katanaParryFlashTimer > 0;
      const ready = katanaCooldown <= 0.01;
      if (textEl) {
        textEl.textContent = isParry ? 'PARRY!' : ready ? 'READY' : `${katanaCooldown.toFixed(1)}S`;
        textEl.className = isParry ? 'text-white font-bold' : '';
      }
      if (barEl) {
        barEl.style.width = `${ready || isParry ? 100 : Math.max(0, Math.round((1 - katanaCooldown / maxCd) * 100))}%`;
        barEl.style.backgroundColor = isParry ? '#ffffff' : 'var(--theme-color)';
        barEl.style.boxShadow = isParry ? '0 0 8px var(--theme-color)' : 'none';
      }
      if (touchSlashBtn) touchSlashBtn.style.opacity = ready ? '1' : '0.48';
    }

    function spawnSlashArc(isDashSlash = false, isParry = false) {
      if (!scene || !camera) return;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      const radius = isDashSlash ? 1.7 : 1.25;
      const geom = new THREE.TorusGeometry(radius, isDashSlash ? 0.055 : 0.036, 8, 28, Math.PI * 0.88);
      const color = isParry ? 0x22ffaa : (currentTheme.colorHexBright || currentTheme.colorHex);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(camera.position).addScaledVector(forward, 1.55);
      mesh.quaternion.copy(camera.quaternion);
      mesh.rotateZ(katanaSwingDir > 0 ? -0.35 : 0.35);
      mesh.rotateX(Math.PI * 0.42);
      scene.add(mesh);

      slashArcs.push({
        mesh,
        isRing: false,
        life: 0,
        maxLife: isDashSlash ? 0.28 : 0.22,
        baseScale: 1.0,
        targetScale: isDashSlash ? 1.95 : 1.55
      });
    }

    function spawnParryRing(pos) {
      if (!scene) return;
      const geom = new THREE.TorusGeometry(0.45, 0.05, 8, 24);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 1.0
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(pos);
      mesh.lookAt(camera.position);
      scene.add(mesh);
      slashArcs.push({
        mesh,
        isRing: true,
        life: 0,
        maxLife: 0.28,
        baseScale: 0.8,
        targetScale: 5.2
      });
    }

    function spawnEnemySlashArc(enemy, dirToPlayer) {
      if (!scene || !enemy) return;
      const geom = new THREE.TorusGeometry(1.15, 0.042, 8, 24, Math.PI * 0.9);
      const color = currentTheme.colorHexBright || currentTheme.colorHex;
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(enemy.group.position);
      mesh.position.y += 1.32;
      mesh.position.addScaledVector(dirToPlayer, 1.05);
      mesh.lookAt(mesh.position.x + dirToPlayer.x, mesh.position.y, mesh.position.z + dirToPlayer.z);
      mesh.rotateZ(enemy.slashDir > 0 ? -0.45 : 0.45);
      mesh.rotateX(Math.PI * 0.45);
      scene.add(mesh);
      slashArcs.push({
        mesh,
        isRing: false,
        life: 0,
        maxLife: 0.22,
        baseScale: 0.85,
        targetScale: 1.65
      });
    }

    function parryEnemyBolt(bolt) {
      if (!bolt || bolt.isReflected) return;
      bolt.isReflected = true;
      bolt.life = 0;
      bolt.maxLife = 3.2;

      const edgeStacks = ownedMods.monomolecular_edge || 0;
      bolt.damage = KATANA_SPEC.parryDamage + edgeStacks * 2;
      bolt.mesh.scale.setScalar(1.75);
      if (bolt.mesh.material) {
        bolt.mesh.material.color.setHex(0x34d399);
        bolt.mesh.material.emissive.setHex(0x34d399);
        bolt.mesh.material.emissiveIntensity = 3.8;
      }

      // Auto-aim reflected bolt toward the enemy closest to player's aim vector (or nearest enemy)
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      let bestTarget = null;
      let bestScore = -Infinity;
      for (const e of enemies) {
        const toE = new THREE.Vector3().subVectors(e.group.position, bolt.mesh.position);
        const d = toE.length();
        if (d < 0.1) continue;
        const align = camDir.dot(toE.normalize());
        const targetScore = align * 2.2 - d * 0.015 + (e.isBoss ? 0.5 : 0);
        if (targetScore > bestScore) {
          bestScore = targetScore;
          bestTarget = e;
        }
      }

      const reflectDir = bestTarget
        ? new THREE.Vector3().subVectors(bestTarget.group.position, bolt.mesh.position).normalize()
        : camDir.clone();
      bolt.velocity.copy(reflectDir.multiplyScalar(68));

      spawnParryRing(bolt.mesh.position.clone());
      createExplosionEffect(bolt.mesh.position.clone(), true);
      synth.playKatanaParry();

      const healAmt = KATANA_SPEC.parryHeal + edgeStacks * 10;
      healPlayer(healAmt);
      comboStreak++;
      comboTimer = COMBO_WINDOW_SEC;
      updateComboHud();
      katanaParryFlashTimer = 0.55;
      updateKatanaHud();
      showHitmarker('kill');
      showThreatBanner(`PARRY DEFLECT // +${healAmt}% SHIELD & x2 DMG`, 'cyan');
      addLog(`KATANA PARRY DEFLECTED BOLT (+${healAmt}% SHIELD)`);
    }

    function triggerKatanaSlash() {
      if (!isLocked || gameOver || upgradeModalOpen || katanaCooldown > 0) return;

      const overclockMult = (overdriveTimer > 0 ? 1.45 : 1.0) * (1 + 0.18 * (ownedMods.overclock_barrel || 0));
      const edgeStacks = ownedMods.monomolecular_edge || 0;
      const isDashSlash = dashActiveTimer > 0 || postDashExecuteWindow > 0;

      katanaCooldown = KATANA_SPEC.cooldownSec / overclockMult;
      katanaSwingTimer = katanaSwingDuration;
      katanaSwingDir *= -1;
      katanaParryTimer = KATANA_SPEC.parryWindowSec * (1 + 0.25 * edgeStacks);
      weaponSwapDip = Math.max(weaponSwapDip, 0.9);
      updateKatanaHud();

      synth.playKatanaSlash(isDashSlash);
      spawnSlashArc(isDashSlash, false);

      // 1. Immediate Projectile Parry sweep in front cone
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      const parryReach = isDashSlash ? 7.4 : 6.0;
      for (let ep = enemyProjectiles.length - 1; ep >= 0; ep--) {
        const bolt = enemyProjectiles[ep];
        if (bolt.isReflected) continue;
        const toBolt = new THREE.Vector3().subVectors(bolt.mesh.position, camera.position);
        const dist = toBolt.length();
        if (dist <= parryReach) {
          const dot = dist > 0.01 ? forward.dot(toBolt.normalize()) : 1;
          if (dot >= -0.15 || dist < 2.8) {
            parryEnemyBolt(bolt);
          }
        }
      }

      // 2. Melee Cleave & Dash-Execute on Enemies + Rolling Shapes
      const reach = isDashSlash ? KATANA_SPEC.dashRange : KATANA_SPEC.baseRange;
      const slashDamage = KATANA_SPEC.baseDamage + (isDashSlash ? KATANA_SPEC.dashBonusDamage : 0) + edgeStacks * 2;
      let anyHit = false;
      let didExecute = false;

      for (let ei = enemies.length - 1; ei >= 0; ei--) {
        const enemy = enemies[ei];
        const toEnemy = new THREE.Vector3().subVectors(enemy.group.position, camera.position);
        const dist = toEnemy.length();
        if (dist > reach) continue;
        const dot = dist > 0.01 ? forward.dot(toEnemy.clone().normalize()) : 1;
        if (dot < 0.2 && dist > 3.2) continue;

        anyHit = true;
        createExplosionEffect(enemy.group.position.clone(), true);

        // Interrupt charging/dashing DAEMON_SPIKE or mid-swing CYBER_RONIN cleanly
        if (enemy.role === 'charger' && (enemy.state === 'charge' || enemy.state === 'dash')) {
          enemy.state = 'cooldown';
          enemy.stateTimer = 1.25;
          enemy.actionCooldown = 2.0;
          steerEnemyPosition(enemy.group.position, forward, 5.0);
        } else if (enemy.role === 'trooper_melee' && (enemy.state === 'charge' || enemy.slashSwingTimer > 0)) {
          enemy.state = 'patrol';
          enemy.slashSwingTimer = 0;
          enemy.actionCooldown = 1.35;
          steerEnemyPosition(enemy.group.position, forward, 4.2);
        }

        const willExecute = isDashSlash && !enemy.isBoss && enemy.hp <= slashDamage;
        applyEnemyHit(enemy, slashDamage, 'core', enemy.core, enemy.group.position.clone(), true);

        if (willExecute && !didExecute) {
          didExecute = true;
          healPlayer(KATANA_SPEC.executeHeal);
          dashCooldown *= 0.5;
          updateDashHud();
          comboStreak++;
          comboTimer = COMBO_WINDOW_SEC;
          updateComboHud();
          synth.playExecute();
          showThreatBanner(`DASH EXECUTE // +${KATANA_SPEC.executeHeal}% SHIELD & DASH REFUND`, 'cyan');
          addLog(`DASH_EXECUTE PURGE (+${KATANA_SPEC.executeHeal}% SHIELD)`);
        }
      }

      for (let ri = rollingShapes.length - 1; ri >= 0; ri--) {
        const shape = rollingShapes[ri];
        const toShape = new THREE.Vector3().subVectors(shape.mesh.position, camera.position);
        const dist = toShape.length();
        if (dist > reach + shape.radius * 0.5) continue;
        const dot = dist > 0.01 ? forward.dot(toShape.normalize()) : 1;
        if (dot >= 0.2 || dist < 3.4) {
          anyHit = true;
          createExplosionEffect(shape.mesh.position.clone(), true);
          resolveRollingShapeKill(shape.id);
        }
      }

      if (anyHit && !didExecute && katanaParryFlashTimer <= 0) {
        showHitmarker('core');
      }
    }

    function updateGrappleHud() {
      const textEl = document.getElementById('grapple-status-text');
      const barEl = document.getElementById('grapple-cooldown-bar');
      const touchGrappleBtn = document.getElementById('touch-grapple-btn');
      const touchGrappleLabel = document.getElementById('touch-grapple-label') || touchGrappleBtn;
      const touchReelControls = document.getElementById('touch-reel-controls');
      const maxCd = GRAPPLE_SPEC.cooldownSec * Math.pow(0.75, ownedMods.phase_capacitor || 0);
      const ready = grappleCooldown <= 0.01;
      const rehookReady = grappleRehookCooldown <= 0.05;
      if (textEl) {
        if (grappleActive) {
          textEl.textContent = rehookReady
            ? `${Math.round(grappleRopeLength)}M · RE-HOOK`
            : `${Math.round(grappleRopeLength)}M · ${grappleRehookCooldown.toFixed(1)}S`;
          textEl.className = 'text-white font-bold';
        } else {
          textEl.textContent = ready ? 'READY' : `${grappleCooldown.toFixed(1)}S`;
          textEl.className = '';
        }
      }
      if (barEl) {
        const rehookDenom = Math.max(0.05, GRAPPLE_SPEC.rehookCooldownSec);
        const rehookPct = Math.max(0, Math.min(100, Math.round((1 - grappleRehookCooldown / rehookDenom) * 100)));
        const cdPct = maxCd > 0 ? Math.max(0, Math.round((1 - grappleCooldown / maxCd) * 100)) : 100;
        barEl.style.width = `${grappleActive ? (rehookReady ? 100 : rehookPct) : (ready ? 100 : cdPct)}%`;
        barEl.style.backgroundColor = grappleActive ? (rehookReady ? '#ffffff' : '#fbbf24') : 'var(--theme-color)';
        barEl.style.boxShadow = grappleActive && rehookReady ? '0 0 8px var(--theme-color)' : 'none';
      }
      if (touchGrappleLabel) {
        touchGrappleLabel.textContent = grappleActive ? (rehookReady ? 'REHOOK' : 'DROP') : 'HOOK';
      }
      if (touchGrappleBtn) {
        touchGrappleBtn.style.opacity = grappleActive || ready ? '1' : '0.48';
        touchGrappleBtn.style.borderColor = grappleActive
          ? (rehookReady ? '#ffffff' : '#fbbf24')
          : '';
      }
      if (touchReelControls) {
        touchReelControls.classList.toggle('hidden', !grappleActive);
      }
    }

    function findGrappleHit() {
      if (!sharedRaycaster) sharedRaycaster = new THREE.Raycaster();
      sharedRaycaster.setFromCamera(_ndcCenter, camera);
      sharedRaycaster.far = GRAPPLE_SPEC.maxRange;

      const hits = sharedRaycaster.intersectObjects(getRaycastTargets(), true).filter(item =>
        item.distance >= 1.5 && isObjectVisible(item.object)
      );
      return hits.length > 0 ? hits[0] : null;
    }

    function extractHookedEnemyId(obj) {
      let cur = obj;
      while (cur) {
        if (cur.userData?.type === 'enemy') {
          return cur.userData.id;
        }
        cur = cur.parent;
      }
      return null;
    }

    function detachGrapple(jumpBoost = false) {
      if (grappleLineMesh) {
        scene.remove(grappleLineMesh);
        grappleLineMesh.geometry.dispose();
        grappleLineMesh.material.dispose();
        grappleLineMesh = null;
      }
      if (grappleHookMesh) {
        scene.remove(grappleHookMesh);
        grappleHookMesh.geometry.dispose();
        grappleHookMesh.material.dispose();
        grappleHookMesh = null;
      }
      grappleAutoPull = false;
      grappleRehookCooldown = 0;
      if (!grappleActive) {
        updateGrappleHud();
        return;
      }

      grappleActive = false;
      grappleAnchorEnemyId = null;
      touchReelDir = 0;
      grappleCooldown = GRAPPLE_SPEC.cooldownSec * Math.pow(0.75, ownedMods.phase_capacitor || 0);

      if (jumpBoost) {
        playerVelocity.y = Math.max(playerVelocity.y + 7.5, 13.5);
      }
      isJumping = true;
      playerVelocityY = playerVelocity.y;
      synth.playGrappleDetach();
      updateGrappleHud();
    }

    function toggleGrapple() {
      if (!isLocked || gameOver || upgradeModalOpen || !camera || !scene) return;
      if (grappleActive) {
        // Within 2s safety window, Q detaches immediately to prevent accidental re-hooks
        if (grappleRehookCooldown > 0) {
          detachGrapple(false);
          return;
        }

        const rehookHit = findGrappleHit();
        if (!rehookHit || rehookHit.point.distanceTo(grappleAnchor) < 1.8) {
          detachGrapple(false);
          return;
        }

        // Chain-grapple directly to the newly aimed target
        grappleAnchor.copy(rehookHit.point);
        grappleAnchorEnemyId = extractHookedEnemyId(rehookHit.object);
        grappleAutoPull = true;
        grappleRehookCooldown = GRAPPLE_SPEC.rehookCooldownSec;
        grappleRopeLength = Math.max(GRAPPLE_SPEC.minRopeLength, Math.min(GRAPPLE_SPEC.maxRopeLength, rehookHit.distance));

        const toNewAnchor = new THREE.Vector3().subVectors(grappleAnchor, camera.position).normalize();
        playerVelocity.multiplyScalar(0.45);
        playerVelocity.y = Math.max(playerVelocity.y, 7.5);
        playerVelocity.addScaledVector(toNewAnchor, 19.5);

        if (grappleHookMesh) {
          grappleHookMesh.position.copy(grappleAnchor);
        }
        createExplosionEffect(grappleAnchor, true);
        synth.playGrappleFire();
        updateGrappleHud();
        addLog(`CYBER_GRAPPLE RE-ANCHORED [${Math.round(rehookHit.distance)}M]`);
        return;
      }
      if (grappleCooldown > 0) return;

      const hit = findGrappleHit();
      if (!hit) {
        showThreatBanner('GRAPPLE // NO ANCHOR IN RANGE', 'amber');
        return;
      }

      grappleAnchor.copy(hit.point);
      grappleAnchorEnemyId = extractHookedEnemyId(hit.object);

      grappleActive = true;
      grappleAutoPull = true;
      grappleRehookCooldown = GRAPPLE_SPEC.rehookCooldownSec;
      grappleRopeLength = Math.max(GRAPPLE_SPEC.minRopeLength, Math.min(GRAPPLE_SPEC.maxRopeLength, hit.distance));

      const toAnchor = new THREE.Vector3().subVectors(grappleAnchor, camera.position).normalize();
      if (!isJumping) {
        isJumping = true;
        playerVelocity.set(0, 7.5, 0);
      } else {
        playerVelocity.y = Math.max(playerVelocity.y, playerVelocityY, 5.5);
      }
      playerVelocity.addScaledVector(toAnchor, 16.5);

      const tetherColor = currentTheme.colorHexBright || currentTheme.colorHex;
      const lineGeom = new THREE.CylinderGeometry(0.032, 0.032, 1, 8);
      lineGeom.rotateX(Math.PI / 2);
      const lineMat = new THREE.MeshBasicMaterial({
        color: tetherColor,
        transparent: true,
        opacity: 0.92
      });
      grappleLineMesh = new THREE.Mesh(lineGeom, lineMat);
      grappleLineMesh.userData = { ignoreRaycast: true };
      scene.add(grappleLineMesh);

      const hookGeom = new THREE.OctahedronGeometry(0.42, 0);
      const hookMat = new THREE.MeshStandardMaterial({
        color: tetherColor,
        emissive: tetherColor,
        emissiveIntensity: 1.6,
        metalness: 0.85,
        roughness: 0.15
      });
      grappleHookMesh = new THREE.Mesh(hookGeom, hookMat);
      grappleHookMesh.position.copy(grappleAnchor);
      grappleHookMesh.userData = { ignoreRaycast: true };
      scene.add(grappleHookMesh);

      createExplosionEffect(grappleAnchor, true);
      synth.playGrappleFire();
      updateGrappleHud();
      addLog(`CYBER_GRAPPLE LOCKED [${Math.round(hit.distance)}M]`);
    }

    function updateComboHud() {
      const box = document.getElementById('hud-combo');
      const label = document.getElementById('hud-combo-label');
      const bar = document.getElementById('hud-combo-bar');
      if (!box) return;
      const mult = computeComboMultiplier(comboStreak);
      if (comboStreak < 2 || comboTimer <= 0) {
        box.classList.add('hidden');
        return;
      }
      box.classList.remove('hidden');
      if (label) label.textContent = `COMBO x${mult} (${comboStreak})`;
      if (bar) bar.style.width = `${Math.max(0, Math.min(100, (comboTimer / COMBO_WINDOW_SEC) * 100))}%`;
    }

    function updateModsHud() {
      const el = document.getElementById('hud-mods');
      if (!el) return;
      const total = Object.values(ownedMods).reduce((a, b) => a + b, 0);
      if (total <= 0) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
        el.textContent = `CYBER_MODS: ${total}`;
      }
    }

    function updateOverdriveHud() {
      const el = document.getElementById('hud-overdrive');
      if (!el) return;
      if (overdriveTimer > 0) {
        el.classList.remove('hidden');
        el.textContent = `OVERDRIVE: ${overdriveTimer.toFixed(1)}S`;
      } else {
        el.classList.add('hidden');
      }
    }

    function spawnDashStreakBatch(count = 6) {
      if (!scene || !camera) return;
      if (!sharedDashStreakGeom) {
        sharedDashStreakGeom = new THREE.BoxGeometry(0.032, 0.032, 1.0);
      }
      camera.getWorldDirection(_tmpV1);
      _tmpV2.crossVectors(_tmpV1, camera.up).normalize();
      _tmpV3.crossVectors(_tmpV2, _tmpV1).normalize();
      _tmpV4.copy(dashDir).negate();

      for (let i = 0; i < count; i++) {
        const isBright = i % 3 === 0;
        const color = isBright ? (currentTheme.colorHexBright || currentTheme.colorHex) : currentTheme.colorHex;
        const baseZScale = 1.8 + Math.random() * 1.4;
        const mat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.92
        });
        const mesh = new THREE.Mesh(sharedDashStreakGeom, mat);

        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const radius = 1.4 + Math.random() * 1.85;
        const depth = 3.2 + Math.random() * 4.2;
        _tmpV5.copy(camera.position)
          .addScaledVector(_tmpV1, depth)
          .addScaledVector(_tmpV2, Math.cos(angle) * radius)
          .addScaledVector(_tmpV3, Math.sin(angle) * radius);

        mesh.position.copy(_tmpV5);
        _tmpV6.copy(_tmpV5).add(dashDir);
        mesh.lookAt(_tmpV6);
        mesh.scale.set(1, 1, baseZScale);
        scene.add(mesh);

        dashStreaks.push({
          mesh,
          baseZScale,
          velocity: _tmpV4.clone().multiplyScalar(48 + Math.random() * 20),
          isBright,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.14
        });
      }
    }

    function spawnDashEffects(sideRatio) {
      // 1. Dynamic CSS theme / flow colored radial speed-lines + edge flash
      const dashOverlay = document.getElementById('dash-overlay');
      if (dashOverlay) {
        dashOverlay.classList.remove('dash-warp-active');
        void dashOverlay.offsetWidth;
        dashOverlay.classList.add('dash-warp-active');
      }

      // 2. Initial 3D kinetic neon warp streaks + continuous stream timer
      spawnDashStreakBatch(10);
      dashStreakEmitTimer = 0.045;

      // 3. Directional camera roll + weapon lunge
      dashTargetRoll = -sideRatio * 0.05;
      dashCameraRoll = dashTargetRoll;
      if (weaponGroup) {
        weaponGroup.position.z = -0.94;
      }
    }

    function triggerDash() {
      if (!isLocked || gameOver || upgradeModalOpen || dashCooldown > 0) return;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

      const moveVec = new THREE.Vector3();
      const axes = movementAxes(keys);
      moveVec.addScaledVector(forward, axes.y);
      moveVec.addScaledVector(right, axes.x);
      if (controlMode === 'touch') {
        moveVec.addScaledVector(forward, -moveVector.y);
        moveVec.addScaledVector(right, moveVector.x);
      }
      if (moveVec.lengthSq() < 0.01) {
        moveVec.copy(forward);
      } else {
        moveVec.normalize();
      }

      const phaseStacks = ownedMods.phase_capacitor || 0;
      dashDir.copy(moveVec);
      dashActiveTimer = 0.38 * (1 + 0.2 * phaseStacks);
      postDashExecuteWindow = dashActiveTimer + 0.22;
      dashCooldown = 2.4 * Math.pow(0.65, phaseStacks);
      synth.playDash();
      updateDashHud();
      spawnDashEffects(dashDir.dot(right));
      if (camera) {
        camera.fov = 82;
        camera.updateProjectionMatrix();
      }
    }

    function spawnPickup(pos, forcedType = null, options = {}) {
      const isPlateLoot = Boolean(options.isPlateLoot);
      const currentPool = pickups.filter(p => Boolean(p.isPlateLoot) === isPlateLoot);
      if (currentPool.length >= (isPlateLoot ? 3 : 4)) return;
      const typeKeys = Object.keys(PICKUP_TYPES);
      const typeId = forcedType || typeKeys[Math.floor(Math.random() * typeKeys.length)];
      const cfg = PICKUP_TYPES[typeId];
      if (!cfg) return;

      const group = new THREE.Group();
      const surfaceY = typeof options.surfaceY === 'number' ? options.surfaceY : getGroundHeight(pos.x, pos.z);
      group.position.set(pos.x, surfaceY + 1.45, pos.z);

      const coreMat = new THREE.MeshStandardMaterial({
        color: typeId === 'shield' ? 0x064e3b : 0x050814,
        emissive: cfg.colorHex,
        emissiveIntensity: typeId === 'shield' ? 2.1 : 1.8,
        roughness: 0.15,
        metalness: 0.85
      });

      let core;
      if (typeId === 'shield') {
        // Unmistakable glowing emerald 3D Repair Cross (+ Med-Cell)
        core = new THREE.Group();
        const barV = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), coreMat);
        const barH = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.24), coreMat);
        core.add(barV, barH);
      } else {
        const coreGeom = typeId === 'overdrive'
          ? new THREE.OctahedronGeometry(0.45, 0)
          : new THREE.TorusGeometry(0.45, 0.12, 8, 18);
        core = new THREE.Mesh(coreGeom, coreMat);
      }
      group.add(core);

      const shellGeom = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.78, 0));
      const shellMat = new THREE.LineBasicMaterial({ color: cfg.colorHex });
      const shell = new THREE.LineSegments(shellGeom, shellMat);
      group.add(shell);

      if (isPlateLoot) {
        // Vertical skyline beacon so high-plate Heal/Power-Ups are easy to spot from below
        const beaconGeom = new THREE.CylinderGeometry(0.05, 0.05, 16, 6);
        const beaconMat = new THREE.MeshBasicMaterial({
          color: cfg.colorHex,
          transparent: true,
          opacity: 0.36
        });
        const beacon = new THREE.Mesh(beaconGeom, beaconMat);
        beacon.position.y = 7.5;
        group.add(beacon);
      }

      scene.add(group);
      pickups.push({
        typeId,
        group,
        core,
        shell,
        baseY: surfaceY + 1.45,
        isPlateLoot,
        plateRef: options.plateRef || null,
        life: 0,
        maxLife: isPlateLoot ? 48 : 22
      });
    }

    function maintainHighPlatePickups(initial = false) {
      const summitPlates = towerPlates.filter(p => p.topY >= 165);
      const highPlates = summitPlates.length > 0 ? summitPlates : towerPlates.filter(p => p.topY >= 80);
      if (highPlates.length === 0) return;

      const activePlatePickups = pickups.filter(p => p.isPlateLoot);
      const targetCount = Math.min(6, highPlates.length);
      if (activePlatePickups.length >= targetCount) return;

      const occupied = new Set(activePlatePickups.map(p => p.plateRef));
      const freePlates = highPlates.filter(p => !occupied.has(p)).sort(() => Math.random() - 0.5);
      const lootCycle = ['shield', 'overdrive', 'emp'];

      const needed = targetCount - activePlatePickups.length;
      for (let i = 0; i < Math.min(needed, freePlates.length); i++) {
        const plate = freePlates[i];
        let lx = plate.x;
        let lz = plate.z;
        if (plate.isCollar && plate.hostTower) {
          const ang = Math.random() * Math.PI * 2;
          const ringDist = Math.max(plate.hostTower.w, plate.hostTower.d) * 0.5 + 2.6;
          lx += Math.cos(ang) * ringDist;
          lz += Math.sin(ang) * ringDist;
        } else if (plate.slingshotDir) {
          lx -= plate.slingshotDir.x * 2.8;
          lz -= plate.slingshotDir.z * 2.8;
        }
        const typeId = initial
          ? lootCycle[i % lootCycle.length]
          : (health < 75 && Math.random() < 0.6)
            ? 'shield'
            : lootCycle[Math.floor(Math.random() * lootCycle.length)];
        spawnPickup({ x: lx, y: plate.topY, z: lz }, typeId, {
          surfaceY: plate.topY,
          isPlateLoot: true,
          plateRef: plate
        });
      }
    }

    function triggerEmpPulse(origin) {
      synth.playEmp();
      createExplosionEffect(origin, true);
      for (let ep = enemyProjectiles.length - 1; ep >= 0; ep--) {
        const bolt = enemyProjectiles[ep];
        if (bolt.mesh.position.distanceTo(origin) <= 28) {
          createExplosionEffect(bolt.mesh.position, false);
          scene.remove(bolt.mesh);
          bolt.mesh.geometry.dispose();
          bolt.mesh.material.dispose();
          enemyProjectiles.splice(ep, 1);
        }
      }
      for (let ei = enemies.length - 1; ei >= 0; ei--) {
        const enemy = enemies[ei];
        const dist = enemy.group.position.distanceTo(origin);
        if (dist <= 22) {
          const pushDir = new THREE.Vector3().subVectors(enemy.group.position, origin).setY(0).normalize();
          steerEnemyPosition(enemy.group.position, pushDir, 4.5);
          applyEnemyHit(enemy, 2, 'core', enemy.core, enemy.group.position.clone());
        }
      }
    }

    function collectPickup(pickup) {
      const cfg = PICKUP_TYPES[pickup.typeId];
      if (!cfg) return;
      if (pickup.typeId === 'shield') {
        healPlayer(25);
        synth.playPickup();
      } else if (pickup.typeId === 'overdrive') {
        overdriveTimer = cfg.duration;
        updateOverdriveHud();
        synth.playPickup();
      } else if (pickup.typeId === 'emp') {
        triggerEmpPulse(camera.position.clone());
      }
      const bannerTone = pickup.typeId === 'overdrive' ? 'amber' : pickup.typeId === 'shield' ? 'emerald' : 'cyan';
      showThreatBanner(`${cfg.label} // ${cfg.shortLabel}`, bannerTone);
      addLog(`MODULE ABSORBED: ${cfg.label} (${cfg.shortLabel})`);
    }

    function spawnRailBeam(startPos, endPos) {
      const dist = startPos.distanceTo(endPos);
      if (dist < 0.2) return;
      const geom = new THREE.CylinderGeometry(0.06, 0.06, dist, 8);
      geom.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: currentTheme.colorHex,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(startPos).lerp(endPos, 0.5);
      mesh.lookAt(endPos);
      scene.add(mesh);
      railBeams.push({ mesh, life: 0, maxLife: 0.22 });
    }

    function openUpgradeModal() {
      const overlay = document.getElementById('upgrade-overlay');
      const container = document.getElementById('upgrade-cards-container');
      if (!overlay || !container) return;

      upgradeModalOpen = true;
      clearInput();
      controls?.unlock();
      synth.setMusicState(false, difficulty.tier, false);

      const choices = pickRandomMods(ownedMods, 3);
      container.innerHTML = '';

      choices.forEach(mod => {
        const stacks = ownedMods[mod.id] || 0;
        const accentCls = mod.accent === 'emerald'
          ? 'border-emerald-400/50 hover:border-emerald-300 text-emerald-300'
          : mod.accent === 'rose'
            ? 'border-rose-400/50 hover:border-rose-300 text-rose-300'
            : mod.accent === 'amber'
              ? 'border-amber-400/50 hover:border-amber-300 text-amber-300'
              : 'border-cyan-400/50 hover:border-cyan-300 text-cyan-300';

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `text-left p-4 rounded-xl bg-slate-900/90 border ${accentCls} hover:bg-slate-800/95 transition-all cursor-pointer flex flex-col justify-between gap-2`;
        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between text-[9px] tracking-widest opacity-80 mb-1.5">
              <span>${mod.tag}</span>
              <span>${stacks > 0 ? `LVL ${stacks + 1}` : 'NEW'}</span>
            </div>
            <div class="text-sm font-black tracking-wide text-white mb-1.5">${mod.name}</div>
            <p class="text-[11px] text-slate-300 leading-relaxed font-sans">${mod.desc}</p>
          </div>
          <span class="text-[10px] tracking-widest uppercase mt-2">INSTALL MOD &rarr;</span>
        `;

        card.addEventListener('click', () => {
          ownedMods[mod.id] = (ownedMods[mod.id] || 0) + 1;
          if (mod.id === 'aegis_plating') healPlayer(35);
          synth.playModSelect();
          updateModsHud();
          updateDashHud();
          overlay.classList.add('hidden');
          upgradeModalOpen = false;
          isLocked = true;
          if (controlMode === 'lock' && usePointerLock && controls) {
            try { controls.lock(); } catch (err) {}
          }
          synth.setMusicState(true, difficulty.tier, false);
          showThreatBanner(`CYBER_MOD INSTALLED // ${mod.name}`, 'cyan');
          addLog(`HARDWARE UPGRADE: ${mod.name} (LVL ${ownedMods[mod.id]})`);
        });
        container.appendChild(card);
      });

      overlay.classList.remove('hidden');
    }

    function cleanupEnemyGroup(enemy) {
      if (!enemy || !enemy.group) return;
      scene.remove(enemy.group);
      enemy.group.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (child.material.map) child.material.map.dispose();
          if (child.material.emissiveMap) child.material.emissiveMap.dispose();
          child.material.dispose();
        }
      });
    }
    function spawnAllRollingShapes() {
      // Clear old rolling shapes
      rollingShapes.forEach(rs => {
        scene.remove(rs.mesh);
        if (rs.mesh.geometry) rs.mesh.geometry.dispose();
        rs.mesh.children.forEach(child => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        });
        if (rs.mesh.material) rs.mesh.material.dispose();
      });
      rollingShapes = [];

      // Spawn 4 fresh rolling shapes (2 cubes and 2 triangles) for cleaner opening lanes
      for (let i = 0; i < 4; i++) {
        const shapeType = (i % 2 === 0) ? "cube" : "triangle";
        spawnSingleRollingShape(1000 + i, shapeType);
      }
    }

    function spawnSingleRollingShape(id = null, forcedType = null) {
      if (id === null) {
        id = Math.floor(Math.random() * 100000);
      }
      
      const type = forcedType || (Math.random() > 0.5 ? "cube" : "triangle");
      const isCube = (type === "cube");
      const radius = isCube ? 1.5 : 1.8;
      
      // Spawn at a safe distance from player (which is around x=0, z=0)
      let rx = 0, rz = 0;
      let safe = false;
      while (!safe) {
        rx = (Math.random() - 0.5) * 200; // arena is 250 wide (-125 to 125)
        rz = (Math.random() - 0.5) * 200;
        const dist = Math.sqrt(rx * rx + rz * rz);
        if (dist > 35) { // Safe from center player spawn
          safe = true;
        }
      }
      
      const geometry = isCube 
        ? new THREE.BoxGeometry(3, 3, 3) 
        : new THREE.CylinderGeometry(1.8, 1.8, 3.2, 3);
        
      const isSecondary = Math.random() > 0.5;
      const color = isSecondary ? currentTheme.colorHexSecondary : currentTheme.colorHex;
      
      // Custom solid edel-neon material
      const material = new THREE.MeshStandardMaterial({
        color: 0x060912,
        emissive: color,
        emissiveIntensity: 1.1,
        roughness: 0.1,
        metalness: 0.95,
        flatShading: true
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      const groundY = getGroundHeight(rx, rz);
      mesh.position.set(rx, groundY + radius, rz);
      
      // If it's a triangle prism, orient it to look like a rolling cylinder-wheel
      if (!isCube) {
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.z = Math.PI / 2;
      }
      
      // Attach metadata for raycast targeting
      mesh.userData = {
        type: "rollingShape",
        id: id
      };
      
      // Wireframe overlay to emphasize geometry and show physical rotation clearly
      const wireframeGeom = new THREE.EdgesGeometry(geometry);
      const wireframeMat = new THREE.LineBasicMaterial({ color: color, linewidth: 2 });
      const wireframe = new THREE.LineSegments(wireframeGeom, wireframeMat);
      mesh.add(wireframe);
      
      // Subtle point light to cast neon glow on terrain
      const pointLight = new THREE.PointLight(color, 1.2, 10);
      pointLight.position.set(0, 0, 0);
      mesh.add(pointLight);
      
      scene.add(mesh);
      
      // Random speed and direction
      const speed = 6 + Math.random() * 8; // decent speed
      const angleDir = Math.random() * Math.PI * 2;
      const vx = Math.cos(angleDir) * speed;
      const vz = Math.sin(angleDir) * speed;
      
      rollingShapes.push({
        id: id,
        mesh: mesh,
        shapeType: type,
        radius: radius,
        vx: vx,
        vz: vz,
        isSecondary: isSecondary,
        lastDamageTime: 0
      });
    }

    // DISCHARGE SHIELDS OVERLAY RED ALERT
    function damagePlayer(amount) {
      if (gameOver) return;
      const aegisStacks = ownedMods.aegis_plating || 0;
      const finalDamage = aegisStacks > 0 ? Math.max(1, Math.round(amount * Math.pow(0.8, aegisStacks))) : amount;

      comboStreak = 0;
      comboTimer = 0;
      updateComboHud();

      health = Math.max(0, health - finalDamage);
      
      // HUD updates
      document.getElementById("hud-health-text").innerText = `${health}%`;
      const bar = document.getElementById("hud-health-bar");
      bar.style.width = `${health}%`;

      if (health > 60) {
        bar.className = "h-full rounded-sm bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] transition-all duration-150";
      } else if (health > 30) {
        bar.className = "h-full rounded-sm bg-gradient-to-r from-amber-500 to-yellow-400 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-150";
      } else {
        bar.className = "h-full rounded-sm bg-gradient-to-r from-red-600 to-rose-500 shadow-[0_0_8px_rgba(220,38,38,0.7)] transition-all duration-150";
        document.getElementById("hud-integrity-warning").classList.remove("hidden");
      }

      // Red overlay flash
      const flash = document.getElementById("damage-overlay");
      flash.className = "absolute inset-0 pointer-events-none z-20 bg-red-600/35 transition-none";
      setTimeout(() => {
        flash.className = "absolute inset-0 pointer-events-none z-20 bg-red-600/0 transition-all duration-150";
      }, 150);

      // Sound
      synth.playDamage();
      addLog(`ALARM: VIRUS PENETRATION IDENTIFIED! -${finalDamage}%`);

      if (health <= 0) {
        triggerGameOver();
      }
    }

    function healPlayer(amount) {
      if (gameOver) return;
      health = Math.min(100, health + amount);
      document.getElementById("hud-health-text").innerText = `${health}%`;
      const bar = document.getElementById("hud-health-bar");
      bar.style.width = `${health}%`;
      if (health > 60) {
        bar.className = "h-full rounded-sm bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] transition-all duration-150";
        document.getElementById("hud-integrity-warning").classList.add("hidden");
      } else if (health > 30) {
        bar.className = "h-full rounded-sm bg-gradient-to-r from-amber-500 to-yellow-400 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-150";
        document.getElementById("hud-integrity-warning").classList.add("hidden");
      }
      addLog(`SHIELD RESTORED: +${amount}%`);
    }

    // ACCESS CRASH TRIGGER
    function triggerGameOver(reason = 'defeat') {
      if (!gameStarted || gameOver) return;
      if (grappleActive) detachGrapple(false);
      clearInput();
      upgradeModalOpen = false;
      startOverlay.classList.add('hidden');
      document.getElementById('give-up-btn').classList.add('hidden');
      document.getElementById('upgrade-overlay')?.classList.add('hidden');
      syncBottomHudVisibility(false);
      document.getElementById('weapon-hud')?.classList.add('hidden');
      synth.setMusicState(false, difficulty.tier, false);
      gameOver = true;
      isLocked = false;
      controls.unlock();

      // UI Displays
      gameOverOverlay.classList.remove("hidden");
      hudOverlay.classList.add("hidden");
      crosshair.classList.add("hidden");
      soundBtn.classList.add("hidden");
      document.getElementById('boss-hud')?.classList.add('hidden');
      document.getElementById('threat-banner')?.classList.add('hidden');
      document.getElementById('target-lock-hud')?.classList.add('hidden');

      const touchControls = document.getElementById("touch-controls");
      if (touchControls) {
        touchControls.classList.add("hidden");
      }

      document.getElementById("final-score").innerText = score;
      const mins = Math.floor(timeElapsed / 60).toString().padStart(2, "0");
      const secs = (timeElapsed % 60).toString().padStart(2, "0");
      document.getElementById("final-time").innerText = `${mins}:${secs}`;
      document.getElementById("final-accuracy").innerText = `${shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 100}%`;

      if (score > highScore) {
        highScore = score;
        safeStorageSet("cyber_shooter_high_score", score.toString());
        addLog(`NEW RECORD INJECTED: ${highScore} CORES!`);
      }
      document.getElementById("final-highscore").innerText = highScore;

      synth.playGameOver();
      addLog("FIREWALL COLLAPSED. SIGNAL BROKEN.");

      // Sende Game Over Event an das Parent Window
      sendIframeMessage('SHOOTER_GAME_OVER', { finalScore: score, roundId, reason });
    }

    // SPARK / EXPLOSION VISUAL FX
    function createExplosionEffect(pos, isHostileKill) {
      const count = isHostileKill ? 20 : 7;
      const color = isHostileKill ? currentTheme.colorHex : currentTheme.colorHexSecondary;
      if (!sharedParticleGeoms) {
        sharedParticleGeoms = {
          kill: new THREE.BoxGeometry(0.18, 0.18, 0.18),
          spark: new THREE.BoxGeometry(0.08, 0.08, 0.08)
        };
      }
      const geom = isHostileKill ? sharedParticleGeoms.kill : sharedParticleGeoms.spark;
      const mat = getParticleMaterial(color);

      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.copy(pos);

        // Compute outward velocity vector
        const velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.2) * 9 + 2, // burst slightly upwards
          (Math.random() - 0.5) * 9
        );

        scene.add(mesh);

        particles.push({
          mesh,
          velocity,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.4
        });
      }
    }

    function resolveRollingShapeKill(hitId) {
      const idx = rollingShapes.findIndex(rs => rs.id === hitId);
      if (idx === -1) return;
      const shape = rollingShapes[idx];
      scene.remove(shape.mesh);
      if (shape.mesh.geometry) shape.mesh.geometry.dispose();
      shape.mesh.children.forEach(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      if (shape.mesh.material) shape.mesh.material.dispose();

      rollingShapes.splice(idx, 1);

      comboStreak++;
      comboTimer = COMBO_WINDOW_SEC;
      updateComboHud();
      const gained = 2 * computeComboMultiplier(comboStreak);
      score += gained;
      document.getElementById("hud-score").innerText = score;

      synth.playExplosion();
      addLog(`GEOMETRIC CORE DESTRUCTED [${shape.shapeType.toUpperCase()}] +${gained} PTS`);
      sendIframeMessage('SHOOTER_SCORE_UPDATE', { score, roundId });

      spawnSingleRollingShape(hitId, shape.shapeType);
    }

    function applyEnemyHit(enemy, damage = 1, hitPart = 'core', hitMesh = null, hitPoint = null, bypassShield = false) {
      const idx = enemies.indexOf(enemy);
      if (idx === -1) return;

      const hitShieldPlate = (!bypassShield && hitPart === 'shield' && enemy.shieldPlates)
        ? enemy.shieldPlates.find(p => p.alive && (p.mesh === hitMesh || p.mesh === hitMesh?.parent))
        : null;

      if (hitShieldPlate) {
        hitShieldPlate.hp -= damage;
        showHitmarker('shield');
        synth.playHitArmor();
        if (hitShieldPlate.hp <= 0) {
          hitShieldPlate.alive = false;
          hitShieldPlate.mesh.visible = false;
          if (hitPoint) createExplosionEffect(hitPoint, true);
          addLog(`${enemy.label} SHIELD PLATE SHATTERED`);
        } else {
          hitShieldPlate.mesh.material.emissiveIntensity = 2.6;
          setTimeout(() => {
            if (hitShieldPlate.alive && hitShieldPlate.mesh?.material) {
              hitShieldPlate.mesh.material.emissiveIntensity = 0.75;
            }
          }, 90);
        }
        return;
      }

      enemy.hp -= damage;
      enemy.hitFlashTimer = 0.11;

      if (enemy.hp > 0) {
        showHitmarker('core');
        synth.playHitCore();
        if (enemy.isBoss) {
          updateBossHud(enemy);
          if (!enemy.phase2Triggered && enemy.hp <= Math.ceil(enemy.maxHp / 2)) {
            enemy.phase2Triggered = true;
            if (enemy.type === 'kernel_warden') {
              enemy.speed *= 1.25;
              if (enemy.shieldPlates) {
                enemy.shieldPlates.forEach(p => {
                  p.alive = true;
                  p.hp = p.maxHp;
                  p.mesh.visible = true;
                });
              }
              showThreatBanner('KERNEL_WARDEN // PHASE 2 OVERCLOCKED', 'rose');
              addLog('KERNEL_WARDEN OVERCLOCKED: SHIELDS RESTORED!');
              spawnEnemyNode(nextEnemyId++, 'micro_wisp', enemy.group.position);
              spawnEnemyNode(nextEnemyId++, 'micro_wisp', enemy.group.position);
            } else if (enemy.type === 'void_seraph') {
              enemy.speed *= 1.3;
              enemy.actionCooldown = Math.min(enemy.actionCooldown, 0.7);
              enemy.auxCooldown = 2.5;
              showThreatBanner('VOID_SERAPH // PHASE 2 SINGULARITY', 'rose');
              addLog('VOID_SERAPH SINGULARITY: NOVA SURGE & PHASE-BLINK!');
              triggerSeraphNova(enemy, 10);
              teleportPhantom(enemy);
            }
          }
        } else if (enemy.type === 'glitch_phantom') {
          teleportPhantom(enemy);
        }
        return;
      }

      showHitmarker('kill');
      const deathPos = enemy.group.position.clone();
      if (enemy.role === 'trooper' || enemy.role === 'trooper_melee' || enemy.role === 'trooper_jetpack') deathPos.y += 1.25;
      const hitId = enemy.id;
      cleanupEnemyGroup(enemy);
      enemies.splice(idx, 1);

      comboStreak++;
      comboTimer = COMBO_WINDOW_SEC;
      updateComboHud();
      const mult = computeComboMultiplier(comboStreak);
      const pts = enemy.points * mult;

      score += pts;
      document.getElementById("hud-score").innerText = score;
      synth.playExplosion();
      addLog(`${enemy.label} PURGED [0x${hitId.toString(16).toUpperCase()}] +${pts} PTS${mult > 1 ? ` (x${mult})` : ''}`);
      sendIframeMessage('SHOOTER_SCORE_UPDATE', { score, roundId });

      if (ownedMods.vampiric_siphon) {
        healPlayer(4 * ownedMods.vampiric_siphon);
      }

      const highDropTypes = ['cyber_trooper', 'cyber_ronin', 'jetpack_trooper', 'ice_sentinel', 'daemon_spike', 'firewall_bastion', 'glitch_phantom'];
      const dropSurfaceY = getSupportHeight(deathPos.x, deathPos.z, enemy.climbY ?? deathPos.y);
      if (enemy.isBoss) {
        const dropChance = enemy.type === 'void_seraph' ? 0.85 : 0.7;
        if (Math.random() < dropChance) {
          spawnPickup(deathPos, Math.random() > 0.45 ? 'overdrive' : 'emp', { surfaceY: dropSurfaceY });
          lastPickupDropTime = timeElapsed;
        }
        if (health < 85) {
          const healDropPos = deathPos.clone();
          healDropPos.x += 1.6;
          spawnPickup(healDropPos, 'shield', { surfaceY: dropSurfaceY });
        }
      } else if (enemy.type !== 'micro_wisp' && timeElapsed - lastPickupDropTime >= 6) {
        const isHighDrop = highDropTypes.includes(enemy.type);
        const lowHealth = health < 75;
        const dropChance = lowHealth ? (isHighDrop ? 0.3 : 0.18) : (isHighDrop ? 0.16 : 0.1);
        if (Math.random() < dropChance) {
          const forcedType = (lowHealth && Math.random() < 0.78) ? 'shield' : null;
          spawnPickup(deathPos, forcedType, { surfaceY: dropSurfaceY });
          lastPickupDropTime = timeElapsed;
        }
      }

      if (enemy.type === 'virus_splitter') {
        const splitCount = ENEMY_ARCHETYPES.virus_splitter.splitCount || 3;
        for (let s = 0; s < splitCount; s++) {
          spawnEnemyNode(nextEnemyId++, 'micro_wisp', deathPos);
        }
        addLog('SWARM SPLIT: MICRO_WISPS DEPLOYED!');
      } else if (enemy.isBoss) {
        activeBossId = null;
        updateBossHud(null);
        nextBossScore = score + 30;
        if (enemy.healOnKill) healPlayer(enemy.healOnKill);
        showThreatBanner(`${enemy.label} PURGED // +${pts} PTS & CYBER_MOD READY`, 'cyan');
        openUpgradeModal();
      }

      if (enemy.type !== 'micro_wisp' && !enemy.isBoss && enemies.length < difficulty.enemies) {
        spawnEnemyNode(nextEnemyId++);
      }
    }

    // LASER PROJECTILE EMITTER (BLASTER / SCATTER / RAIL)
    function fireLaserBlaster() {
      if (upgradeModalOpen || !isLocked || gameOver) return;
      const weapon = WEAPONS[activeWeaponId] || WEAPONS.blaster;
      const overclockMult = (overdriveTimer > 0 ? 2.0 : 1.0) * (1 + 0.22 * (ownedMods.overclock_barrel || 0));
      const cooldown = weapon.cooldownMs / overclockMult;

      const now = performance.now();
      if (now - lastShotTime < cooldown) return;
      lastShotTime = now;

      shotsFired++;
      if (weapon.id === 'scatter') {
        synth.playScatter();
      } else if (weapon.id === 'rail') {
        synth.playRail();
      } else {
        synth.playLaser();
      }

      if (weaponGroup) {
        weaponGroup.position.z = weapon.id === 'rail' ? -0.44 : weapon.id === 'scatter' ? -0.48 : -0.52;
      }

      _tmpV1.set(0.32, -0.28, -0.75).applyMatrix4(camera.matrixWorld);
      const bulletOrigin = _tmpV1.clone();
      const pierceBonus = ownedMods.pierce_amp || 0;
      if (!sharedRaycaster) sharedRaycaster = new THREE.Raycaster();
      sharedRaycaster.far = 260;
      const rayTargets = getRaycastTargets();

      const resolveNodeFromObject = (obj) => {
        let temp = obj;
        while (temp) {
          if (temp.userData && (temp.userData.type === "enemy" || temp.userData.type === "rollingShape")) {
            return temp;
          }
          temp = temp.parent;
        }
        return null;
      };

      if (weapon.pierce) {
        sharedRaycaster.setFromCamera(_ndcCenter, camera);
        const validIntersects = sharedRaycaster.intersectObjects(rayTargets, true).filter(item => isObjectVisible(item.object));

        let wallDist = 140;
        const endPoint = _tmpV2;
        camera.getWorldDirection(_tmpV3);

        for (const item of validIntersects) {
          if (!resolveNodeFromObject(item.object)) {
            wallDist = item.distance;
            endPoint.copy(item.point);
            break;
          }
        }
        if (wallDist === 140) {
          endPoint.copy(camera.position).addScaledVector(_tmpV3, 140);
        }

        spawnRailBeam(bulletOrigin, endPoint);

        const hitIds = new Set();
        let anyHit = false;
        const railDamage = weapon.damage + pierceBonus;
        for (const item of validIntersects) {
          if (item.distance > wallDist) break;
          const node = resolveNodeFromObject(item.object);
          if (!node) continue;
          const key = `${node.userData.type}:${node.userData.id}`;
          if (hitIds.has(key)) continue;
          hitIds.add(key);
          anyHit = true;
          createExplosionEffect(item.point, true);
          if (node.userData.type === 'rollingShape') {
            resolveRollingShapeKill(node.userData.id);
          } else {
            const enemy = enemies.find(e => e.id === node.userData.id);
            if (enemy) applyEnemyHit(enemy, railDamage, 'core', item.object, item.point, true);
          }
        }
        if (anyHit) shotsHit++;
      } else {
        const pellets = weapon.id === 'scatter'
          ? weapon.pellets + 2 * (ownedMods.scatter_choke || 0)
          : weapon.pellets;
        const spread = weapon.id === 'scatter'
          ? weapon.spreadRad * Math.pow(0.7, ownedMods.scatter_choke || 0)
          : weapon.spreadRad;
        const shotDamage = weapon.id === 'blaster' ? weapon.damage + pierceBonus : weapon.damage;
        const projColor = weapon.colorHex || currentTheme.colorHex;
        if (!sharedBulletGeoms) {
          sharedBulletGeoms = {
            blaster: new THREE.SphereGeometry(0.12, 6, 6),
            scatter: new THREE.SphereGeometry(0.09, 6, 6)
          };
        }
        const bulletGeom = weapon.id === 'scatter' ? sharedBulletGeoms.scatter : sharedBulletGeoms.blaster;
        let pelletLanded = false;

        for (let p = 0; p < pellets; p++) {
          const sx = p === 0 && pellets === 1 ? 0 : (Math.random() - 0.5) * 2 * spread;
          const sy = p === 0 && pellets === 1 ? 0 : (Math.random() - 0.5) * 2 * spread;

          _ndcShot.set(sx, sy);
          sharedRaycaster.setFromCamera(_ndcShot, camera);
          const validIntersects = sharedRaycaster.intersectObjects(rayTargets, true).filter(item => isObjectVisible(item.object));

          const targetPoint = new THREE.Vector3();
          let hitObject = null;
          let hitMesh = null;
          let hitPart = 'core';
          let isEnemyHit = false;

          if (validIntersects.length > 0) {
            const close = validIntersects[0];
            targetPoint.copy(close.point);
            hitMesh = close.object;
            hitPart = close.object.userData?.part || 'core';
            const node = resolveNodeFromObject(close.object);
            if (node) {
              isEnemyHit = true;
              hitObject = node;
              pelletLanded = true;
            }
          } else {
            targetPoint.copy(camera.position).addScaledVector(sharedRaycaster.ray.direction, 120);
          }

          const bulletMat = new THREE.MeshStandardMaterial({
            color: projColor,
            emissive: projColor,
            emissiveIntensity: 4.0,
            roughness: 0.1,
            metalness: 0.9
          });
          const bulletMesh = new THREE.Mesh(bulletGeom, bulletMat);
          bulletMesh.position.copy(bulletOrigin);
          bulletMesh.userData = { type: "bullet" };
          scene.add(bulletMesh);

          const dist = bulletOrigin.distanceTo(targetPoint);
          const duration = Math.max(0.015, dist / weapon.bulletSpeed);

          projectiles.push({
            mesh: bulletMesh,
            origin: bulletOrigin.clone(),
            target: targetPoint,
            progress: 0,
            duration,
            damage: shotDamage,
            armorDamage: weapon.id === 'scatter' ? 2 : shotDamage,
            objectHit: isEnemyHit ? hitObject : null,
            hitMesh: isEnemyHit ? hitMesh : null,
            hitPart: isEnemyHit ? hitPart : 'core'
          });
        }
        if (pelletLanded) shotsHit++;
      }
    }

    function getSupportHeight(x, z, playerFeetY = 0) {
      let support = getGroundHeight(x, z);
      for (const t of towers) {
        if (t.isBridge) {
          const vx = x - t.ax;
          const vz = z - t.az;
          const s = vx * t.dirX + vz * t.dirZ;
          const perp = Math.abs(-vx * t.dirZ + vz * t.dirX);
          if (s >= -0.9 && s <= t.length + 0.9 && perp <= t.halfW + 0.72) {
            const ratio = Math.max(0, Math.min(1, s / Math.max(0.01, t.length)));
            const bridgeTopY = t.ay + (t.by - t.ay) * ratio;
            if (playerFeetY >= bridgeTopY - 1.35 && bridgeTopY > support) {
              support = bridgeTopY;
            }
          }
          continue;
        }
        if (
          x + 0.92 > t.minX &&
          x - 0.92 < t.maxX &&
          z + 0.92 > t.minZ &&
          z - 0.92 < t.maxZ &&
          playerFeetY >= t.topY - 0.95
        ) {
          if (t.topY > support) support = t.topY;
        }
      }
      return support;
    }

    function isBlockedByTower(x, z, margin = 0.95, playerFeetY = null) {
      for (const t of towers) {
        if (t.isBridge) {
          const vx = x - t.ax;
          const vz = z - t.az;
          const s = vx * t.dirX + vz * t.dirZ;
          const perp = Math.abs(-vx * t.dirZ + vz * t.dirX);
          if (s >= -margin && s <= t.length + margin && perp <= t.halfW + margin) {
            if (playerFeetY === null) return true;
            const ratio = Math.max(0, Math.min(1, s / Math.max(0.01, t.length)));
            const bridgeTopY = t.ay + (t.by - t.ay) * ratio;
            const bridgeBottomY = bridgeTopY - t.thick;
            if (playerFeetY < bridgeTopY - 0.85 && playerFeetY + 2.0 > bridgeBottomY) {
              return true;
            }
          }
          continue;
        }
        if (playerFeetY !== null) {
          if (playerFeetY >= t.topY - 0.5) continue;
          if (t.isPlateau && playerFeetY + 2.0 <= t.bottomY) continue;
        }
        if (
          x + margin > t.minX &&
          x - margin < t.maxX &&
          z + margin > t.minZ &&
          z - margin < t.maxZ
        ) {
          return true;
        }
      }
      return false;
    }

    function findClimbableTower(x, z, moveDir, currentY) {
      let best = null;
      let bestScore = Infinity;
      const probeX = x + moveDir.x * 2.1;
      const probeZ = z + moveDir.z * 2.1;
      for (const t of towers) {
        if (t.isPlateau) continue;
        if (currentY >= t.topY - 0.7) continue;
        const clampedX = Math.max(t.minX, Math.min(t.maxX, x));
        const clampedZ = Math.max(t.minZ, Math.min(t.maxZ, z));
        const distToWall = Math.hypot(x - clampedX, z - clampedZ);
        const hitsProbe =
          probeX + 1.4 > t.minX && probeX - 1.4 < t.maxX &&
          probeZ + 1.4 > t.minZ && probeZ - 1.4 < t.maxZ;
        if (hitsProbe || distToWall < 2.75) {
          const cx = (t.minX + t.maxX) * 0.5;
          const cz = (t.minZ + t.maxZ) * 0.5;
          const score = distToWall + Math.hypot(camera.position.x - cx, camera.position.z - cz) * 0.15;
          if (score < bestScore) {
            bestScore = score;
            best = t;
          }
        }
      }
      return best;
    }

    function computeTowerWallPosition(t, x, z, clearance = 1.05) {
      const clampedX = Math.max(t.minX, Math.min(t.maxX, x));
      const clampedZ = Math.max(t.minZ, Math.min(t.maxZ, z));
      const dx = x - clampedX;
      const dz = z - clampedZ;
      const len = Math.hypot(dx, dz);
      if (len > 0.001) {
        return {
          wx: clampedX + (dx / len) * clearance,
          wz: clampedZ + (dz / len) * clearance,
          lookX: clampedX,
          lookZ: clampedZ
        };
      }
      // Inside tower footprint: project to nearest exterior face
      const dLeft = Math.abs(x - t.minX);
      const dRight = Math.abs(t.maxX - x);
      const dBack = Math.abs(z - t.minZ);
      const dFront = Math.abs(t.maxZ - z);
      const m = Math.min(dLeft, dRight, dBack, dFront);
      if (m === dLeft) return { wx: t.minX - clearance, wz: clampedZ, lookX: t.minX, lookZ: clampedZ };
      if (m === dRight) return { wx: t.maxX + clearance, wz: clampedZ, lookX: t.maxX, lookZ: clampedZ };
      if (m === dBack) return { wx: clampedX, wz: t.minZ - clearance, lookX: clampedX, lookZ: t.minZ };
      return { wx: clampedX, wz: t.maxZ + clearance, lookX: clampedX, lookZ: t.maxZ };
    }

    // SLIDING ARENA COLLISION CALCULATIONS
    function verifyMovementCollision(pos, checkFeetY = null) {
      const margin = 0.95;
      const border = 115;

      // Outer arena boundary check
      if (Math.abs(pos.x) > border || Math.abs(pos.z) > border) {
        return true;
      }

      // Interactive Server Tower blocks check
      return isBlockedByTower(pos.x, pos.z, margin, checkFeetY);
    }

    function steerEnemyPosition(enemyPos, moveDir, moveDist, feetY = null) {
      const nx = enemyPos.x + moveDir.x * moveDist;
      const nz = enemyPos.z + moveDir.z * moveDist;
      if (Math.abs(nx) < 114 && Math.abs(nz) < 114 && !isBlockedByTower(nx, nz, 1.35, feetY)) {
        enemyPos.x = nx;
        enemyPos.z = nz;
        return true;
      }
      // Try perpendicular sidestep around tower (scalar math, zero allocation)
      const px = -moveDir.z;
      const pz = moveDir.x;
      const ax = enemyPos.x + px * moveDist;
      const az = enemyPos.z + pz * moveDist;
      if (Math.abs(ax) < 114 && Math.abs(az) < 114 && !isBlockedByTower(ax, az, 1.35, feetY)) {
        enemyPos.x = ax;
        enemyPos.z = az;
        return true;
      }
      const bx = enemyPos.x - px * moveDist;
      const bz = enemyPos.z - pz * moveDist;
      if (Math.abs(bx) < 114 && Math.abs(bz) < 114 && !isBlockedByTower(bx, bz, 1.35, feetY)) {
        enemyPos.x = bx;
        enemyPos.z = bz;
        return true;
      }
      return false;
    }

    function spawnEnemyProjectile(origin, targetPos, speed, damage, colorHex = 0xff2a6d, dynamicTheme = false) {
      const dir = new THREE.Vector3().subVectors(targetPos, origin).normalize();
      if (!sharedEnemyBoltGeom) {
        sharedEnemyBoltGeom = new THREE.OctahedronGeometry(0.28, 0);
      }
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 3.4,
        roughness: 0.1,
        metalness: 0.7
      });
      const mesh = new THREE.Mesh(sharedEnemyBoltGeom, mat);
      mesh.position.copy(origin);
      mesh.userData = { type: 'enemyProjectile' };
      scene.add(mesh);

      enemyProjectiles.push({
        mesh,
        velocity: dir.multiplyScalar(speed),
        damage,
        dynamicTheme,
        life: 0,
        maxLife: 4.5
      });
    }

    function triggerSeraphNova(enemy, boltCount = 8) {
      const cfg = ENEMY_ARCHETYPES.void_seraph;
      const origin = enemy.group.position;
      const targetPlayerY = camera.position.y - 0.25;
      const flatDist = Math.max(8, Math.hypot(camera.position.x - origin.x, camera.position.z - origin.z));
      const ySlope = (targetPlayerY - origin.y) / flatDist;
      const ringColor = currentTheme.colorHexSecondary || 0x38bdf8;

      for (let i = 0; i < boltCount; i++) {
        const ang = (i / boltCount) * Math.PI * 2;
        _tmpV1.set(origin.x + Math.cos(ang) * 24, origin.y + ySlope * 24, origin.z + Math.sin(ang) * 24);
        spawnEnemyProjectile(origin, _tmpV1, cfg.projectileSpeed * 0.72, cfg.projectileDamage, ringColor);
      }
      synth.playRail();
    }

    function fireTrooperShot(enemy, vCfg, dist) {
      if (!enemy || !camera) return;
      const muzzleOrigin = _tmpV1;
      if (enemy.humanoidRig?.muzzleFlashMesh) {
        enemy.humanoidRig.muzzleFlashMesh.getWorldPosition(muzzleOrigin);
      } else {
        muzzleOrigin.copy(enemy.group.position);
        muzzleOrigin.y += 1.5;
      }
      const aimCenter = _tmpV2.copy(camera.position);
      aimCenter.y -= 0.14;
      const toCam = _tmpV3.subVectors(aimCenter, muzzleOrigin).normalize();
      const boltColor = currentTheme.colorHexBright || currentTheme.colorHex;

      if (vCfg.pellets > 1) {
        const yawOffsets = [-0.13, -0.065, 0, 0.065, 0.13];
        for (let i = 0; i < yawOffsets.length; i++) {
          _tmpV4.copy(toCam).applyAxisAngle(_upAxis, yawOffsets[i]);
          _tmpV4.y += (Math.random() - 0.5) * 0.06;
          _tmpV5.copy(muzzleOrigin).addScaledVector(_tmpV4.normalize(), 32);
          spawnEnemyProjectile(muzzleOrigin, _tmpV5, vCfg.projectileSpeed, vCfg.projectileDamage, boltColor, true);
        }
      } else {
        const yawJitter = (Math.random() - 0.5) * vCfg.spread;
        _tmpV4.copy(toCam).applyAxisAngle(_upAxis, yawJitter);
        _tmpV4.y += (Math.random() - 0.5) * vCfg.spread * 0.7;
        _tmpV5.copy(muzzleOrigin).addScaledVector(_tmpV4.normalize(), 36);
        spawnEnemyProjectile(muzzleOrigin, _tmpV5, vCfg.projectileSpeed, vCfg.projectileDamage, boltColor, true);
      }

      enemy.muzzleFlashTimer = 0.11;
      enemy.recoilKick = vCfg.pellets > 1 ? 1.0 : enemy.variant === 'laser' ? 0.85 : 0.45;
      if (dist < 46) synth.playTrooperShot(enemy.variant);
    }

    function teleportPhantom(enemy) {
      const px = camera.position.x;
      const pz = camera.position.z;
      const toEnemy = new THREE.Vector3(enemy.group.position.x - px, 0, enemy.group.position.z - pz);
      const curDist = Math.max(10, Math.min(26, toEnemy.length()));
      const baseAngle = Math.atan2(toEnemy.z, toEnemy.x);

      for (let attempt = 0; attempt < 16; attempt++) {
        const offsetAngle = baseAngle + (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.9);
        const targetDist = Math.max(11, curDist + (Math.random() - 0.5) * 6);
        const tx = px + Math.cos(offsetAngle) * targetDist;
        const tz = pz + Math.sin(offsetAngle) * targetDist;
        if (Math.abs(tx) < 110 && Math.abs(tz) < 110 && !isBlockedByTower(tx, tz, 1.5)) {
          createExplosionEffect(enemy.group.position.clone(), false);
          enemy.group.position.x = tx;
          enemy.group.position.z = tz;
          enemy.group.position.y = getGroundHeight(tx, tz) + enemy.baseY;
          createExplosionEffect(enemy.group.position.clone(), false);
          synth.playGlitch();
          return;
        }
      }
    }

    // MAIN ANIMATE TICK LOOP (60FPS)
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.1); // Prevent teleport glitches on background sleep
      const totalTime = clock.getElapsedTime();
      themeFlowTime = totalTime;
      if(selectedThemeId==='flow' && totalTime-lastThemeUpdate>=.15){
        lastThemeUpdate=totalTime;paintColorTheme(flowTheme(COLOR_THEMES,totalTime));
      }

      // Scroll the cyber grid pattern on the ground
      if (gridTexture) {
        gridTexture.offset.x += delta * 0.08;
        gridTexture.offset.y += delta * 0.08;
      }

      // Flow the matrix code across all weapons
      if (weaponTexture) {
        weaponTexture.offset.y -= delta * 0.58;
      }

      // Timers for Dash, Katana, Grapple, Combo, Overdrive & Rail Beam decay
      if (isLocked && !gameOver && !upgradeModalOpen) {
        if (dashCooldown > 0) {
          dashCooldown = Math.max(0, dashCooldown - delta);
          updateDashHud();
        }
        if (jumpPadCooldown > 0) {
          jumpPadCooldown = Math.max(0, jumpPadCooldown - delta);
        }
        if (slingshotAirTimer > 0) {
          slingshotAirTimer = Math.max(0, slingshotAirTimer - delta);
        }
        if (grappleCooldown > 0 || (grappleActive && grappleRehookCooldown > 0)) {
          grappleCooldown = Math.max(0, grappleCooldown - delta);
          grappleRehookCooldown = Math.max(0, grappleRehookCooldown - delta);
          updateGrappleHud();
        }
        plateLootTimer += delta;
        if (plateLootTimer >= 6.5) {
          plateLootTimer = 0;
          maintainHighPlatePickups(false);
        }
        if (katanaCooldown > 0 || katanaParryFlashTimer > 0) {
          katanaCooldown = Math.max(0, katanaCooldown - delta);
          katanaParryFlashTimer = Math.max(0, katanaParryFlashTimer - delta);
          updateKatanaHud();
        }
        if (katanaSwingTimer > 0) {
          katanaSwingTimer = Math.max(0, katanaSwingTimer - delta);
        }
        if (katanaParryTimer > 0) {
          katanaParryTimer = Math.max(0, katanaParryTimer - delta);
        }
        if (postDashExecuteWindow > 0) {
          postDashExecuteWindow = Math.max(0, postDashExecuteWindow - delta);
        }
        if (dashActiveTimer > 0) {
          dashActiveTimer = Math.max(0, dashActiveTimer - delta);
          dashStreakEmitTimer -= delta;
          if (dashStreakEmitTimer <= 0) {
            dashStreakEmitTimer = 0.045;
            spawnDashStreakBatch(5);
          }
          if (dashActiveTimer === 0) {
            dashTargetRoll = 0;
          }
        }
        if (overdriveTimer > 0) {
          overdriveTimer = Math.max(0, overdriveTimer - delta);
          updateOverdriveHud();
        }
        if (comboStreak > 0) {
          comboTimer -= delta;
          if (comboTimer <= 0) {
            comboStreak = 0;
            comboTimer = 0;
          }
          updateComboHud();
        }
      }

      if (camera) {
        const targetFov = dashActiveTimer > 0 ? 85 : 70;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, (dashActiveTimer > 0 ? 14 : 6.5) * delta);
          camera.updateProjectionMatrix();
        }
        const targetRoll = dashActiveTimer > 0 ? dashTargetRoll : 0;
        dashCameraRoll = THREE.MathUtils.lerp(dashCameraRoll, targetRoll, (dashActiveTimer > 0 ? 14 : 8) * delta);
        camera.rotation.z = Math.abs(dashCameraRoll) > 0.0005 ? dashCameraRoll : 0;
      }

      // 3D Katana Slash Arcs & Parry Rings update
      for (let sa = slashArcs.length - 1; sa >= 0; sa--) {
        const arc = slashArcs[sa];
        arc.life += delta;
        if (arc.life >= arc.maxLife) {
          scene.remove(arc.mesh);
          arc.mesh.geometry.dispose();
          arc.mesh.material.dispose();
          slashArcs.splice(sa, 1);
        } else {
          const t = arc.life / arc.maxLife;
          const ease = 1 - Math.pow(1 - t, 3);
          const sc = THREE.MathUtils.lerp(arc.baseScale, arc.targetScale, ease);
          arc.mesh.scale.setScalar(sc);
          arc.mesh.material.opacity = (1 - t) * 0.92;
        }
      }

      // 3D Dash warp streaks update (keep shared geometry)
      for (let ds = dashStreaks.length - 1; ds >= 0; ds--) {
        const streak = dashStreaks[ds];
        streak.life += delta;
        if (streak.life >= streak.maxLife) {
          scene.remove(streak.mesh);
          streak.mesh.material.dispose();
          dashStreaks.splice(ds, 1);
        } else {
          streak.mesh.position.addScaledVector(streak.velocity, delta);
          const t = streak.life / streak.maxLife;
          streak.mesh.material.opacity = (1 - t) * 0.9;
          streak.mesh.scale.set(1 - t * 0.5, 1 - t * 0.5, (streak.baseZScale || 1) * (1 + t * 0.9));
        }
      }

      // Rail beam fade out
      for (let rb = railBeams.length - 1; rb >= 0; rb--) {
        const beam = railBeams[rb];
        beam.life += delta;
        if (beam.life >= beam.maxLife) {
          scene.remove(beam.mesh);
          beam.mesh.geometry.dispose();
          beam.mesh.material.dispose();
          railBeams.splice(rb, 1);
        } else {
          beam.mesh.material.opacity = 1 - beam.life / beam.maxLife;
        }
      }

      // Arena pickups float & magnet/collect
      for (let pk = pickups.length - 1; pk >= 0; pk--) {
        const item = pickups[pk];
        item.life += delta;
        item.core.rotation.y += delta * 2.2;
        item.shell.rotation.y -= delta * 1.4;
        item.shell.rotation.x += delta * 0.9;

        const dist = camera ? camera.position.distanceTo(item.group.position) : 99;
        if (isLocked && !gameOver && !upgradeModalOpen && dist < 7.5 && dist >= 3.6) {
          // Gentle magnetic pull toward player when nearby
          item.group.position.x += (camera.position.x - item.group.position.x) * Math.min(1, delta * 3.8);
          item.group.position.z += (camera.position.z - item.group.position.z) * Math.min(1, delta * 3.8);
        }
        item.group.position.y = item.baseY + Math.sin(totalTime * 3 + pk) * 0.28;

        if (isLocked && !gameOver && !upgradeModalOpen && dist < 3.6) {
          collectPickup(item);
          scene.remove(item.group);
          item.group.traverse(ch => {
            if (ch.geometry) ch.geometry.dispose();
            if (ch.material) ch.material.dispose();
          });
          pickups.splice(pk, 1);
        } else if (item.life >= item.maxLife) {
          scene.remove(item.group);
          item.group.traverse(ch => {
            if (ch.geometry) ch.geometry.dispose();
            if (ch.material) ch.material.dispose();
          });
          pickups.splice(pk, 1);
        }
      }

      // Flying laser bullets update
      for (let b = projectiles.length - 1; b >= 0; b--) {
        const proj = projectiles[b];
        proj.progress += delta / proj.duration;

        if (proj.progress >= 1.0) {
          // Arrived at target vector
          createExplosionEffect(proj.target, proj.objectHit !== null);

          if (proj.objectHit) {
            const hitType = proj.objectHit.userData ? proj.objectHit.userData.type : null;
            const hitId = proj.objectHit.userData ? proj.objectHit.userData.id : null;

            if (hitType === "rollingShape") {
              resolveRollingShapeKill(hitId);
            } else {
              const enemy = enemies.find(e => e.id === hitId);
              if (enemy) {
                const dmg = proj.hitPart === 'shield' ? (proj.armorDamage || proj.damage || 1) : (proj.damage || 1);
                applyEnemyHit(enemy, dmg, proj.hitPart, proj.hitMesh, proj.target, false);
              }
            }
          }

          scene.remove(proj.mesh);
          proj.mesh.material.dispose();
          projectiles.splice(b, 1);
        } else {
          // Slide trajectory
          proj.mesh.position.lerpVectors(proj.origin, proj.target, proj.progress);
        }
      }

      // Hostile & Reflected Enemy Projectiles Update
      for (let ep = enemyProjectiles.length - 1; ep >= 0; ep--) {
        const bolt = enemyProjectiles[ep];
        bolt.life += delta;
        bolt.mesh.position.addScaledVector(bolt.velocity, delta);
        bolt.mesh.rotation.x += delta * (bolt.isReflected ? 18 : 9);
        bolt.mesh.rotation.y += delta * (bolt.isReflected ? 22 : 11);

        const bx = bolt.mesh.position.x;
        const by = bolt.mesh.position.y;
        const bz = bolt.mesh.position.z;
        const hitTower = isBlockedByTower(bx, bz, 0.25);
        const hitGround = by <= getGroundHeight(bx, bz) + 0.15;
        const outOfBounds = Math.abs(bx) > 125 || Math.abs(bz) > 125;

        // Active Katana Parry Window catches approaching hostile bolts
        if (!bolt.isReflected && katanaParryTimer > 0 && isLocked && !gameOver && !upgradeModalOpen) {
          if (bolt.mesh.position.distanceTo(camera.position) < 5.6) {
            parryEnemyBolt(bolt);
            continue;
          }
        }

        let hitResolved = false;
        if (bolt.isReflected) {
          for (let ei = enemies.length - 1; ei >= 0; ei--) {
            const e = enemies[ei];
            const hitRad = e.isBoss ? 3.5 : 2.35;
            if (bolt.mesh.position.distanceTo(e.group.position) < hitRad) {
              createExplosionEffect(bolt.mesh.position, true);
              applyEnemyHit(e, bolt.damage, 'core', e.core, bolt.mesh.position.clone(), true);
              hitResolved = true;
              break;
            }
          }
          if (!hitResolved) {
            for (let ri = rollingShapes.length - 1; ri >= 0; ri--) {
              const rs = rollingShapes[ri];
              if (bolt.mesh.position.distanceTo(rs.mesh.position) < rs.radius + 1.0) {
                createExplosionEffect(bolt.mesh.position, true);
                resolveRollingShapeKill(rs.id);
                hitResolved = true;
                break;
              }
            }
          }
        } else {
          const hitPlayer = isLocked && !gameOver && !upgradeModalOpen && bolt.mesh.position.distanceTo(camera.position) < 1.35;
          if (hitPlayer) {
            damagePlayer(bolt.damage);
            createExplosionEffect(bolt.mesh.position, false);
            hitResolved = true;
          }
        }

        if (!hitResolved && (hitTower || hitGround)) {
          createExplosionEffect(bolt.mesh.position, false);
        }

        if (hitResolved || hitTower || hitGround || outOfBounds || bolt.life >= bolt.maxLife) {
          scene.remove(bolt.mesh);
          bolt.mesh.material.dispose();
          enemyProjectiles.splice(ep, 1);
        }
      }

      // Explosion sparks decay update (shared geometries + cached materials)
      for (let p = particles.length - 1; p >= 0; p--) {
        const part = particles[p];
        part.life += delta;

        if (part.life >= part.maxLife) {
          scene.remove(part.mesh);
          particles.splice(p, 1);
        } else {
          part.mesh.position.addScaledVector(part.velocity, delta);
          part.velocity.y -= 25 * delta; // Gravity pull

          const scale = 1.0 - (part.life / part.maxLife);
          part.mesh.scale.setScalar(scale);
        }
      }

      // Throttled Target-Lock Crosshair Readout (~15Hz)
      if (totalTime - lastTargetLockCheck >= 0.065) {
        lastTargetLockCheck = totalTime;
        updateTargetLockHud();
      }

      // Throttled Crosshair Grapple Anchor-in-Range Indicator (~12Hz)
      if (totalTime - lastGrappleCheck >= 0.085) {
        lastGrappleCheck = totalTime;
        const badgeEl = document.getElementById('crosshair-grapple-badge');
        const dotEl = document.getElementById('crosshair-dot');
        const canAnchorCheck = isLocked && !gameOver && !upgradeModalOpen && (
          (!grappleActive && grappleCooldown <= 0) ||
          (grappleActive && grappleRehookCooldown <= 0)
        );
        const anchorHit = canAnchorCheck ? findGrappleHit() : null;
        const validAnchor = anchorHit && (!grappleActive || anchorHit.point.distanceTo(grappleAnchor) >= 1.8);
        if (badgeEl) {
          if (validAnchor) {
            const hookHint = grappleActive ? 'RE-HOOK' : (controlMode === 'touch' ? 'HOOK' : 'Q');
            badgeEl.textContent = `${hookHint} · ${Math.round(anchorHit.distance)}M`;
            badgeEl.classList.remove('hidden');
          } else {
            badgeEl.classList.add('hidden');
          }
        }
        if (dotEl) {
          dotEl.style.transform = validAnchor ? 'scale(1.55)' : 'scale(1)';
          dotEl.style.backgroundColor = validAnchor ? '#ffffff' : '';
        }
        const touchGrappleBtnEl = document.getElementById('touch-grapple-btn');
        if (touchGrappleBtnEl && controlMode === 'touch') {
          touchGrappleBtnEl.style.boxShadow = validAnchor
            ? '0 0 16px rgba(var(--theme-color-rgb), 0.65)'
            : '';
        }
      }

      // Enemies movement tracking, tactical roles, and chasing calculations
      const playerGroundY = getGroundHeight(camera.position.x, camera.position.z);
      const playerAltitude = (camera.position.y - defaultPlayerHeight) - playerGroundY;
      for (let ei = enemies.length - 1; ei >= 0; ei--) {
        const enemy = enemies[ei];

        // Hit flash decay
        if (enemy.hitFlashTimer > 0) {
          enemy.hitFlashTimer -= delta;
          if (enemy.core?.material) {
            enemy.core.material.emissiveIntensity = enemy.hitFlashTimer > 0 ? 3.2 : 0.45;
          }
          if (enemy.chargeCore?.material && enemy.chargeCore !== enemy.core) {
            enemy.chargeCore.material.emissiveIntensity = enemy.hitFlashTimer > 0 ? 3.4 : 1.5;
          }
          if ((enemy.role === 'trooper' || enemy.role === 'trooper_melee' || enemy.role === 'trooper_jetpack') && enemy.primaryEmissiveMaterials) {
            enemy.primaryEmissiveMaterials.forEach(mat => {
              if (mat.emissiveIntensity !== undefined) {
                const base = mat.userData?.baseEmissive ?? 0.34;
                mat.emissiveIntensity = enemy.hitFlashTimer > 0 ? Math.max(base, 2.2) : base;
              }
            });
          }
        }

        // Visual animations per archetype
        if (enemy.role === 'charger') {
          if (enemy.outerRing) enemy.outerRing.rotation.z += delta * 2.8;
          if (enemy.innerRing) enemy.innerRing.rotation.z -= delta * 3.5;
        } else if (enemy.role === 'trooper' || enemy.role === 'trooper_melee' || enemy.role === 'trooper_jetpack') {
          const isMeleeHumanoid = enemy.role === 'trooper_melee';
          const isJetpackHumanoid = enemy.role === 'trooper_jetpack';
          if (!enemy.isClimbing) {
            enemy.group.lookAt(camera.position.x, enemy.group.position.y, camera.position.z);
          }
          const rig = enemy.humanoidRig;
          if (rig) {
            enemy.animMoveBlend += ((enemy.isMovingStep ? 1 : 0) - enemy.animMoveBlend) * Math.min(1, delta * 10);
            enemy.lowerBodyYaw += ((enemy.targetLowerYaw || 0) - enemy.lowerBodyYaw) * Math.min(1, delta * 9);
            enemy.recoilKick = Math.max(0, (enemy.recoilKick || 0) - delta * 6.5);
            if (enemy.slashSwingTimer > 0) {
              enemy.slashSwingTimer = Math.max(0, enemy.slashSwingTimer - delta);
            }

            const blend = enemy.animMoveBlend;
            const strideSign = enemy.strideSign || 1;
            const u = enemy.walkPhase * strideSign;
            const legSmooth = Math.min(1, delta * 18);

            if (rig.jetFlames && rig.jetFlames.length > 0) {
              const supportFloor = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
              const flyingNow = enemy.jetpackActive || enemy.climbY > supportFloor + 0.35;
              const flicker = Math.sin(totalTime * 46 + enemy.floatOffset) * 0.24;
              const climbBoost = enemy.velY > 2 ? Math.min(0.45, enemy.velY * 0.02) : 0;
              rig.jetFlames.forEach(fl => {
                fl.visible = flyingNow;
                if (flyingNow) {
                  fl.scale.set(1.0 + flicker * 0.22, 1.15 + climbBoost + flicker * 0.35, 1.0 + flicker * 0.22);
                }
              });
            }

            if (enemy.isClimbing) {
              // Dedicated wall-climbing scramble animation (alternating high knees + overhead arm reach)
              const climbLegPose = (hip, knee, ankle, phase) => {
                const s = Math.sin(phase);
                const c = Math.cos(phase);
                const hipX = -0.62 + s * 0.56;
                const kneeX = 0.72 + Math.max(0, -s) * 0.65 + Math.max(0, c) * 0.25;
                const ankleX = -0.22 + c * 0.24;
                hip.rotation.x += (hipX - hip.rotation.x) * legSmooth;
                knee.rotation.x += (kneeX - knee.rotation.x) * legSmooth;
                ankle.rotation.x += (ankleX - ankle.rotation.x) * legSmooth;
              };
              climbLegPose(rig.leftHipPivot, rig.leftKneePivot, rig.leftAnklePivot, enemy.walkPhase);
              climbLegPose(rig.rightHipPivot, rig.rightKneePivot, rig.rightAnklePivot, enemy.walkPhase + Math.PI);

              rig.rootPelvisPivot.position.y = 0.96 + Math.sin(enemy.walkPhase * 2) * 0.04;
              rig.rootPelvisPivot.position.x = Math.sin(enemy.walkPhase) * 0.035;
              rig.lowerBodyPivot.rotation.y = 0;
              rig.lowerBodyPivot.rotation.z = Math.sin(enemy.walkPhase) * 0.06;

              rig.torsoPivot.rotation.x = 0.16;
              rig.torsoPivot.rotation.y = Math.sin(enemy.walkPhase) * 0.14;
              rig.torsoPivot.rotation.z = 0;
              rig.headPivot.rotation.y = 0;
              rig.headPivot.rotation.x = -0.45;

              rig.leftArmPivot.rotation.x = -1.75 + Math.sin(enemy.walkPhase) * 0.72;
              rig.leftArmPivot.rotation.z = 0.18;
              rig.rightArmPivot.rotation.x = -1.75 - Math.sin(enemy.walkPhase) * 0.72;
              rig.rightArmPivot.rotation.y = 0;
              rig.rightArmPivot.rotation.z = -0.18;
              rig.weaponPivot.rotation.x = -0.5;
              rig.weaponPivot.rotation.z = 0.2;
            } else if (isJetpackHumanoid && enemy.jetpackActive && enemy.climbY > getGroundHeight(enemy.group.position.x, enemy.group.position.z) + 0.5) {
              // Dynamic Aerial Jetpack Hover & Strafing Flight Pose
              const hoverBob = Math.sin(totalTime * 5.2 + enemy.floatOffset);
              rig.leftHipPivot.rotation.x += (-0.28 + hoverBob * 0.08 - rig.leftHipPivot.rotation.x) * legSmooth;
              rig.leftKneePivot.rotation.x += (0.58 - rig.leftKneePivot.rotation.x) * legSmooth;
              rig.leftAnklePivot.rotation.x += (0.35 - rig.leftAnklePivot.rotation.x) * legSmooth;

              rig.rightHipPivot.rotation.x += (-0.08 - hoverBob * 0.08 - rig.rightHipPivot.rotation.x) * legSmooth;
              rig.rightKneePivot.rotation.x += (0.32 - rig.rightKneePivot.rotation.x) * legSmooth;
              rig.rightAnklePivot.rotation.x += (0.42 - rig.rightAnklePivot.rotation.x) * legSmooth;

              rig.rootPelvisPivot.position.y = 1.0 + hoverBob * 0.04;
              rig.rootPelvisPivot.position.x = 0;
              rig.lowerBodyPivot.rotation.y = enemy.lowerBodyYaw * 0.45;
              rig.lowerBodyPivot.rotation.z = -enemy.strafeDir * 0.12;

              rig.torsoPivot.rotation.x = 0.22 - enemy.recoilKick * 0.08;
              rig.torsoPivot.rotation.y = 0;
              rig.torsoPivot.rotation.z = -enemy.strafeDir * 0.14;
              rig.headPivot.rotation.y = 0;
              rig.headPivot.rotation.x = -0.18;

              const aimPitch = Math.max(-0.55, Math.min(0.45, -(camera.position.y - (enemy.climbY + 1.4)) / Math.max(10, Math.hypot(camera.position.x - enemy.group.position.x, camera.position.z - enemy.group.position.z))));
              rig.rightArmPivot.rotation.x = aimPitch - enemy.recoilKick * 0.16;
              rig.rightArmPivot.rotation.y = 0;
              rig.rightArmPivot.rotation.z = 0;
              rig.leftArmPivot.rotation.x = aimPitch - enemy.recoilKick * 0.1;
              rig.leftArmPivot.rotation.z = 0;
              rig.weaponPivot.position.z = 0.48 - enemy.recoilKick * 0.12;
              rig.weaponPivot.rotation.x = -enemy.recoilKick * 0.16;
              rig.weaponPivot.rotation.z = 0;

              if (rig.muzzleFlashMesh) {
                if (enemy.muzzleFlashTimer > 0) {
                  rig.muzzleFlashMesh.scale.setScalar(1.9);
                } else if (enemy.state === 'charge') {
                  rig.muzzleFlashMesh.scale.setScalar(0.95 + Math.sin(totalTime * 30) * 0.35);
                } else {
                  rig.muzzleFlashMesh.scale.setScalar(0.5);
                }
              }
            } else {
              const applyTrooperLegPose = (hip, knee, ankle, phase) => {
                const pu = phase * strideSign;
                const swing = Math.sin(pu);
                const hipX = -swing * (isMeleeHumanoid ? 0.78 : 0.68) * blend;
                const kneeX = (0.14 + (isMeleeHumanoid ? 1.02 : 0.92) * Math.pow(Math.max(0, Math.cos(pu - 0.35)), 1.35) + 0.42 * Math.max(0, -swing)) * blend;
                const ankleX = (-0.28 * Math.max(0, swing) + 0.38 * Math.max(0, -swing)) * blend;
                hip.rotation.x += (hipX - hip.rotation.x) * legSmooth;
                knee.rotation.x += (kneeX - knee.rotation.x) * legSmooth;
                ankle.rotation.x += (ankleX - ankle.rotation.x) * legSmooth;
              };

              applyTrooperLegPose(rig.leftHipPivot, rig.leftKneePivot, rig.leftAnklePivot, enemy.walkPhase);
              applyTrooperLegPose(rig.rightHipPivot, rig.rightKneePivot, rig.rightAnklePivot, enemy.walkPhase + Math.PI);

              const runBounce = (-0.075 * Math.abs(Math.sin(u)) + 0.032 * Math.cos(2 * u)) * blend;
              const idleBreath = Math.sin(totalTime * 2.4 + enemy.floatOffset) * 0.015 * (1 - blend);
              rig.rootPelvisPivot.position.y = 0.99 + runBounce + idleBreath;
              rig.rootPelvisPivot.position.x = Math.sin(u) * 0.032 * blend;

              rig.lowerBodyPivot.rotation.y = enemy.lowerBodyYaw * blend;
              rig.lowerBodyPivot.rotation.z = Math.sin(u) * 0.055 * blend;

              if (isMeleeHumanoid) {
                const swingDur = ENEMY_ARCHETYPES.cyber_ronin.swingDuration;
                const swingP = enemy.slashSwingTimer > 0 ? 1 - (enemy.slashSwingTimer / swingDur) : 0;
                const swingArc = enemy.slashSwingTimer > 0 ? Math.sin(swingP * Math.PI) : 0;
                const forwardLean = (enemy.state === 'charge' ? 0.14 : 0.27) * blend + 0.08 * (1 - blend) + swingArc * 0.18;
                const torsoTwist = enemy.state === 'charge'
                  ? -0.45 * (enemy.slashDir || 1)
                  : enemy.slashSwingTimer > 0
                    ? (-0.45 + swingP * 1.15) * (enemy.slashDir || 1)
                    : -Math.sin(u) * 0.11 * blend;

                rig.torsoPivot.rotation.x = forwardLean;
                rig.torsoPivot.rotation.y = enemy.lowerBodyYaw * 0.12 * blend + torsoTwist;
                rig.torsoPivot.rotation.z = -Math.sin(u) * 0.045 * blend;

                rig.headPivot.rotation.y = -rig.torsoPivot.rotation.y * 0.85;
                rig.headPivot.rotation.x = -forwardLean * 0.65 + Math.cos(2 * u) * 0.03 * blend;

                // Left arm pumps dynamically as sprint counter-balance
                rig.leftArmPivot.rotation.x = (0.38 + Math.sin(u) * 0.62) * blend + 0.18 * (1 - blend);
                rig.leftArmPivot.rotation.z = 0.22;

                // Right katana arm & blade sweep through sprint guard -> overhead windup -> diagonal slash
                if (enemy.state === 'charge') {
                  rig.rightArmPivot.rotation.x = -1.25;
                  rig.rightArmPivot.rotation.y = -0.52 * (enemy.slashDir || 1);
                  rig.rightArmPivot.rotation.z = -0.25 * (enemy.slashDir || 1);
                  rig.weaponPivot.rotation.x = -0.25;
                  rig.weaponPivot.rotation.z = 0.15;
                } else if (enemy.slashSwingTimer > 0) {
                  rig.rightArmPivot.rotation.x = -1.25 + swingP * 1.95;
                  rig.rightArmPivot.rotation.y = (-0.52 + swingP * 1.35) * (enemy.slashDir || 1);
                  rig.rightArmPivot.rotation.z = (-0.25 + swingP * 0.72) * (enemy.slashDir || 1);
                  rig.weaponPivot.rotation.x = -0.25 + swingP * 1.05;
                  rig.weaponPivot.rotation.z = 0.45 * (enemy.slashDir || 1);
                } else {
                  rig.rightArmPivot.rotation.x = 0.22 + Math.sin(u + Math.PI) * 0.34 * blend;
                  rig.rightArmPivot.rotation.y = -0.32;
                  rig.rightArmPivot.rotation.z = -0.18;
                  rig.weaponPivot.rotation.x = -0.42;
                  rig.weaponPivot.rotation.z = 0.24;
                }

                if (rig.muzzleFlashMesh) {
                  if (enemy.slashSwingTimer > 0) {
                    rig.muzzleFlashMesh.scale.setScalar(1.5);
                  } else if (enemy.state === 'charge') {
                    rig.muzzleFlashMesh.scale.setScalar(1.15 + Math.sin(totalTime * 34) * 0.4);
                  } else {
                    rig.muzzleFlashMesh.scale.setScalar(0.35);
                  }
                }
              } else {
                const forwardLean = (enemy.state === 'charge' ? 0.16 : 0.13) * blend + 0.03 * (1 - blend);
                rig.torsoPivot.rotation.x = forwardLean - enemy.recoilKick * 0.07;
                rig.torsoPivot.rotation.y = enemy.lowerBodyYaw * 0.12 * blend - Math.sin(u) * 0.075 * blend;
                rig.torsoPivot.rotation.z = -Math.sin(u) * 0.04 * blend;

                rig.headPivot.rotation.y = -rig.torsoPivot.rotation.y * 0.85;
                rig.headPivot.rotation.x = -forwardLean * 0.65 + Math.cos(2 * u) * 0.03 * blend;

                const armBob = Math.sin(2 * u) * 0.035 * blend;
                const aimChargeLift = enemy.state === 'charge' ? -0.06 : 0;
                rig.rightArmPivot.rotation.x = armBob + aimChargeLift - enemy.recoilKick * 0.14;
                rig.rightArmPivot.rotation.y = 0;
                rig.rightArmPivot.rotation.z = 0;
                rig.leftArmPivot.rotation.x = armBob + aimChargeLift - enemy.recoilKick * 0.1;
                rig.leftArmPivot.rotation.z = 0;
                rig.weaponPivot.position.z = 0.48 - enemy.recoilKick * 0.12;
                rig.weaponPivot.rotation.x = -enemy.recoilKick * 0.16;
                rig.weaponPivot.rotation.z = 0;

                if (rig.muzzleFlashMesh) {
                  if (enemy.muzzleFlashTimer > 0) {
                    rig.muzzleFlashMesh.scale.setScalar(1.9);
                  } else if (enemy.state === 'charge') {
                    rig.muzzleFlashMesh.scale.setScalar(0.95 + Math.sin(totalTime * 30) * 0.35);
                  } else {
                    rig.muzzleFlashMesh.scale.setScalar(0.5);
                  }
                }
              }
            }
          }
        } else if (enemy.role === 'boss_seraph') {
          enemy.group.lookAt(camera.position.x, enemy.group.position.y, camera.position.z);
          if (enemy.core) {
            enemy.core.rotation.z = Math.sin(totalTime * 1.8) * 0.08;
          }
          if (enemy.chargeCore) {
            enemy.chargeCore.rotation.y += delta * 2.4;
            enemy.chargeCore.rotation.x += delta * 1.4;
          }
          if (enemy.outerRing) {
            enemy.outerRing.rotation.z += delta * 1.9;
            enemy.outerRing.rotation.y -= delta * 1.1;
          }
          if (enemy.innerRing) {
            enemy.innerRing.rotation.x -= delta * 1.5;
            enemy.innerRing.rotation.z += delta * 1.4;
          }
          if (enemy.wingPivots && enemy.wingPivots.length > 0) {
            const flapSpeed = enemy.state === 'charge' ? 11 : enemy.phase2Triggered ? 5.2 : 3.4;
            const spread = enemy.state === 'charge' ? 0.55 : 0.25;
            enemy.wingPivots.forEach(wp => {
              wp.mesh.rotation.y = wp.side * (spread + Math.sin(totalTime * flapSpeed) * 0.18);
            });
          }
        } else {
          if (enemy.core) {
            enemy.core.rotation.x += delta * 1.2;
            enemy.core.rotation.y += delta * 1.5;
          }
          if (enemy.outerRing) {
            enemy.outerRing.rotation.y -= delta * 0.9;
            enemy.outerRing.rotation.z += delta * 1.1;
          }
          if (enemy.innerRing) {
            if (enemy.role === 'bastion') {
              enemy.innerRing.rotation.y += delta * 1.55;
            } else {
              enemy.innerRing.rotation.x += delta * 1.1;
              enemy.innerRing.rotation.y -= delta * 1.3;
            }
          }
        }

        if (enemy.symbolSprite) {
          enemy.symbolSprite.rotation.y += delta * 0.8;
        }

        if (enemy.orbitNodes && enemy.orbitNodes.length > 0) {
          enemy.orbitNodes.forEach(node => {
            if (node.isPivot) {
              node.mesh.rotation.y += delta * 1.25;
            } else {
              const ang = totalTime * 2.6 + node.angleOffset;
              node.mesh.position.set(
                Math.cos(ang) * node.radius,
                Math.sin(ang * 1.5) * 0.45,
                Math.sin(ang) * node.radius
              );
              node.mesh.rotation.x += delta * 2.2;
              node.mesh.rotation.y += delta * 2.0;
            }
          });
        }

        // Grounding / Roof Support / Jetpack Launch & Aerial Pursuit Altitude
        const enemyGroundY = getGroundHeight(enemy.group.position.x, enemy.group.position.z);
        const horizDistToCam = Math.hypot(camera.position.x - enemy.group.position.x, camera.position.z - enemy.group.position.z);
        if (enemy.role === 'trooper_jetpack') {
          const supportY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
          const wantsJetpackLaunch = enemy.jetpackActive
            ? (playerAltitude >= 6.0 && (camera.position.y - enemy.climbY > 3.5 || enemy.climbY > supportY + 1.2))
            : (playerAltitude >= 10.0 && camera.position.y - enemy.climbY > 5.0);
          if (wantsJetpackLaunch && horizDistToCam < difficulty.chaseRange + 95) {
            if (!enemy.jetpackActive) {
              enemy.jetpackActive = true;
              enemy.velY = Math.max(enemy.velY, 17.5);
              createExplosionEffect(enemy.group.position.clone(), true);
            }
            const targetFlightY = Math.max(supportY + 1.8, camera.position.y - 0.8 + Math.sin(totalTime * 2.4 + enemy.floatOffset) * 2.2);
            const climbDiff = targetFlightY - enemy.climbY;
            const targetVelY = climbDiff > 0 ? Math.min(34, 11.0 + climbDiff * 1.25) : -Math.min(18, -climbDiff * 0.9);
            enemy.velY += (targetVelY - enemy.velY) * Math.min(1, delta * 3.8);
            enemy.climbY = Math.max(supportY, Math.min(420, enemy.climbY + enemy.velY * delta));
          } else {
            if (playerAltitude < 6.0) {
              enemy.jetpackActive = false;
            }
            if (enemy.climbY > supportY + 0.08 || enemy.velY > 0) {
              enemy.velY -= 24 * delta;
              enemy.climbY += enemy.velY * delta;
              if (enemy.climbY <= supportY) {
                enemy.climbY = supportY;
                enemy.velY = 0;
              }
            } else {
              enemy.climbY = supportY;
              enemy.velY = 0;
            }
          }
          enemy.group.position.y = enemy.climbY;
        } else if (enemy.role === 'trooper' || enemy.role === 'trooper_melee') {
          if (enemy.isClimbing && enemy.climbTower) {
            const t = enemy.climbTower;
            const climbRate = (enemy.role === 'trooper_melee' ? 8.2 : 6.6) * Math.min(1.45, difficulty.speed);
            enemy.climbY += climbRate * delta;
            enemy.walkPhase += delta * climbRate * 2.4;
            enemy.isMovingStep = true;

            const snap = computeTowerWallPosition(t, enemy.group.position.x, enemy.group.position.z, 1.05);
            enemy.group.position.x = snap.wx;
            enemy.group.position.z = snap.wz;
            enemy.group.position.y = enemy.climbY;
            enemy.group.lookAt(snap.lookX, enemy.climbY, snap.lookZ);

            // Drop off if player descended far below, step onto mid-tower collar deck, or vault cleanly onto the rooftop!
            const targetTopY = t.crownTopY || t.topY;
            if (camera.position.y < enemy.climbY - 5.5 && enemy.climbY > enemyGroundY + 4.5) {
              enemy.isClimbing = false;
              enemy.climbTower = null;
              enemy.velY = 0;
            } else if (
              t.collarDeck &&
              enemy.climbY >= t.collarDeck.topY &&
              enemy.climbY < t.collarDeck.topY + 2.5 &&
              camera.position.y < t.topY - 3.0 &&
              camera.position.y >= t.collarDeck.bottomY - 3.5
            ) {
              enemy.climbY = t.collarDeck.topY;
              enemy.velY = 0;
              enemy.isClimbing = false;
              enemy.group.position.y = t.collarDeck.topY;
              const outDx = snap.wx - snap.lookX;
              const outDz = snap.wz - snap.lookZ;
              const outLen = Math.max(0.01, Math.hypot(outDx, outDz));
              enemy.group.position.x = snap.wx + (outDx / outLen) * 2.2;
              enemy.group.position.z = snap.wz + (outDz / outLen) * 2.2;
              enemy.climbTower = null;
            } else if (enemy.climbY >= targetTopY) {
              enemy.climbY = targetTopY;
              enemy.velY = 0;
              enemy.isClimbing = false;
              enemy.group.position.y = targetTopY;
              const cx = (t.minX + t.maxX) * 0.5;
              const cz = (t.minZ + t.maxZ) * 0.5;
              const toCx = cx - enemy.group.position.x;
              const toCz = cz - enemy.group.position.z;
              const toCLen = Math.max(0.01, Math.hypot(toCx, toCz));
              enemy.group.position.x += (toCx / toCLen) * Math.min(2.1, toCLen);
              enemy.group.position.z += (toCz / toCLen) * Math.min(2.1, toCLen);
              enemy.climbTower = null;
            }
          } else {
            const supportY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
            if (enemy.climbY > supportY + 0.08 || enemy.velY > 0) {
              enemy.velY -= 26 * delta;
              enemy.climbY += enemy.velY * delta;
              if (enemy.climbY <= supportY) {
                enemy.climbY = supportY;
                enemy.velY = 0;
              }
            } else {
              enemy.climbY = supportY;
              enemy.velY = 0;
            }
            enemy.group.position.y = enemy.climbY;
          }
        } else {
          const wantsHighAltitude = playerAltitude >= 8.0 && horizDistToCam < difficulty.chaseRange + 36;
          const targetBoost = wantsHighAltitude ? Math.max(0, camera.position.y - enemyGroundY - enemy.baseY - 1.2) : 0;
          enemy.altitudeBoost += (targetBoost - enemy.altitudeBoost) * Math.min(1, delta * 2.1);
          enemy.group.position.y = enemyGroundY + enemy.baseY + enemy.altitudeBoost + Math.sin(totalTime * 3.4 + enemy.floatOffset) * 0.7;
        }

        const toPlayer = _animToPlayer.subVectors(camera.position, enemy.group.position);
        toPlayer.y = 0;
        const dist = toPlayer.length();
        const dirToPlayer = dist > 0.001
          ? _animDirToPlayer.copy(toPlayer).divideScalar(dist)
          : _animDirToPlayer.set(0, 0, 1);

        if (isLocked && !gameOver && !upgradeModalOpen) {
          if (enemy.isClimbing) {
            // While climbing a tower wall, skip ground horizontal steering & melee strikes until reaching the top
          } else if (enemy.role === 'trooper') {
            const vCfg = ENEMY_ARCHETYPES.cyber_trooper.variants[enemy.variant || 'laser'];
            enemy.isMovingStep = false;
            if (enemy.muzzleFlashTimer > 0) {
              enemy.muzzleFlashTimer = Math.max(0, enemy.muzzleFlashTimer - delta);
            }

            const playerHighAbove = playerAltitude >= 7.5 && (camera.position.y - enemy.climbY > 6.5);
            const moveDir = _animMoveDir.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
            if (playerHighAbove || dist > vCfg.preferredDistMax) {
              moveDir.addScaledVector(dirToPlayer, playerHighAbove ? 1.6 : 0.95).normalize();
            } else if (dist < vCfg.preferredDistMin) {
              moveDir.addScaledVector(dirToPlayer, -0.85).normalize();
            }

            // Compute lower-body orientation & forward/backpedal stride direction relative to player aim
            const rightToPlayer = _animRight.set(-dirToPlayer.z, 0, dirToPlayer.x);
            const fwdDot = moveDir.dot(dirToPlayer);
            const rightDot = moveDir.dot(rightToPlayer);
            if (fwdDot >= -0.25) {
              enemy.targetLowerYaw = Math.max(-0.85, Math.min(0.85, -Math.atan2(rightDot, Math.max(0.25, fwdDot))));
              enemy.strideSign = 1;
            } else {
              enemy.targetLowerYaw = Math.max(-0.55, Math.min(0.55, Math.atan2(rightDot, Math.max(0.25, -fwdDot))));
              enemy.strideSign = -1;
            }

            if (enemy.burstRemaining > 0) {
              // Run-and-gun strafe during MP/SMG burst
              if (steerEnemyPosition(enemy.group.position, moveDir, enemy.speed * 0.85 * difficulty.speed * delta, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * enemy.speed * 2.05 * Math.min(1.4, difficulty.speed);
              }
              enemy.burstTimer -= delta;
              if (enemy.burstTimer <= 0) {
                enemy.burstRemaining--;
                enemy.burstTimer = vCfg.burstInterval;
                if (dist < difficulty.chaseRange + 16) {
                  fireTrooperShot(enemy, vCfg, dist);
                }
              }
            } else if (enemy.state === 'charge') {
              enemy.stateTimer -= delta;
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.actionCooldown = vCfg.fireCooldown / Math.max(0.75, difficulty.speed * 0.92);
                if (dist < difficulty.chaseRange + 16) {
                  fireTrooperShot(enemy, vCfg, dist);
                  if (vCfg.burstCount > 1) {
                    enemy.burstRemaining = vCfg.burstCount - 1;
                    enemy.burstTimer = vCfg.burstInterval;
                  }
                }
              }
            } else {
              const stepSpeed = enemy.speed * (playerHighAbove ? 1.15 : 1.0) * difficulty.speed * delta;
              const prevSupY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
              if (steerEnemyPosition(enemy.group.position, moveDir, stepSpeed, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * enemy.speed * 2.25 * Math.min(1.4, difficulty.speed);
                // Rooftop leap across gaps when chasing an elevated player
                const nextSupY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
                if (playerHighAbove && prevSupY > enemyGroundY + 6 && nextSupY < prevSupY - 3 && enemy.velY === 0) {
                  enemy.velY = 14.5;
                }
              }
              if (playerHighAbove && enemy.velY === 0) {
                const climbTarget = findClimbableTower(enemy.group.position.x, enemy.group.position.z, moveDir, enemy.climbY);
                if (climbTarget) {
                  enemy.isClimbing = true;
                  enemy.climbTower = climbTarget;
                  enemy.state = 'patrol';
                }
              }
              enemy.actionCooldown -= delta;
              if (!enemy.isClimbing && enemy.actionCooldown <= 0 && dist < difficulty.chaseRange + 18) {
                enemy.state = 'charge';
                enemy.stateTimer = vCfg.chargeDuration;
                enemy.strafeDir *= -1;
              }
            }
          } else if (enemy.role === 'trooper_jetpack') {
            const jCfg = ENEMY_ARCHETYPES.jetpack_trooper;
            enemy.isMovingStep = false;
            if (enemy.muzzleFlashTimer > 0) {
              enemy.muzzleFlashTimer = Math.max(0, enemy.muzzleFlashTimer - delta);
            }

            const moveDir = _animMoveDir.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
            if (dist > jCfg.preferredDistMax) {
              moveDir.addScaledVector(dirToPlayer, 1.05).normalize();
            } else if (dist < jCfg.preferredDistMin) {
              moveDir.addScaledVector(dirToPlayer, -0.8).normalize();
            }

            const rightToPlayer = _animRight.set(-dirToPlayer.z, 0, dirToPlayer.x);
            const fwdDot = moveDir.dot(dirToPlayer);
            const rightDot = moveDir.dot(rightToPlayer);
            enemy.targetLowerYaw = Math.max(-0.85, Math.min(0.85, -Math.atan2(rightDot, Math.max(0.25, fwdDot))));
            enemy.strideSign = fwdDot >= -0.25 ? 1 : -1;

            const jetSpeedMult = enemy.jetpackActive ? 1.24 : 1.0;
            if (enemy.burstRemaining > 0) {
              if (steerEnemyPosition(enemy.group.position, moveDir, enemy.speed * jetSpeedMult * difficulty.speed * delta, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * enemy.speed * 2.1 * Math.min(1.4, difficulty.speed);
              }
              enemy.burstTimer -= delta;
              if (enemy.burstTimer <= 0) {
                enemy.burstRemaining--;
                enemy.burstTimer = jCfg.burstInterval;
                if (dist < difficulty.chaseRange + 32) {
                  fireTrooperShot(enemy, jCfg, dist);
                }
              }
            } else if (enemy.state === 'charge') {
              enemy.stateTimer -= delta;
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.actionCooldown = jCfg.fireCooldown / Math.max(0.75, difficulty.speed * 0.92);
                if (dist < difficulty.chaseRange + 32) {
                  fireTrooperShot(enemy, jCfg, dist);
                  if (jCfg.burstCount > 1) {
                    enemy.burstRemaining = jCfg.burstCount - 1;
                    enemy.burstTimer = jCfg.burstInterval;
                  }
                }
              }
            } else {
              if (steerEnemyPosition(enemy.group.position, moveDir, enemy.speed * jetSpeedMult * difficulty.speed * delta, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * enemy.speed * 2.2 * Math.min(1.4, difficulty.speed);
              }
              enemy.actionCooldown -= delta;
              if (enemy.actionCooldown <= 0 && dist < difficulty.chaseRange + 32) {
                enemy.state = 'charge';
                enemy.stateTimer = jCfg.chargeDuration;
                enemy.strafeDir *= -1;
              }
            }
          } else if (enemy.role === 'trooper_melee') {
            const cfg = ENEMY_ARCHETYPES.cyber_ronin;
            enemy.isMovingStep = false;
            enemy.actionCooldown = Math.max(0, enemy.actionCooldown - delta);
            const playerHighAbove = playerAltitude >= 7.5 && (camera.position.y - enemy.climbY > 6.5);

            // Rush toward player with subtle flanking weave until melee strike range
            const weave = dist > 5.5 && !playerHighAbove ? Math.sin(totalTime * 3.4 + enemy.floatOffset) * 0.28 * enemy.strafeDir : 0;
            _animPerp.set(-dirToPlayer.z, 0, dirToPlayer.x);
            const moveDir = _animMoveDir.copy(dirToPlayer);
            if (!playerHighAbove && dist < 2.25 && enemy.actionCooldown > 0.25) {
              // Brief melee spacing sidestep right after swinging
              moveDir.copy(_animPerp).multiplyScalar(enemy.strafeDir);
            } else if (weave !== 0) {
              moveDir.addScaledVector(_animPerp, weave).normalize();
            }

            const rightToPlayer = _animRight.set(-dirToPlayer.z, 0, dirToPlayer.x);
            const fwdDot = moveDir.dot(dirToPlayer);
            const rightDot = moveDir.dot(rightToPlayer);
            enemy.targetLowerYaw = Math.max(-0.85, Math.min(0.85, -Math.atan2(rightDot, Math.max(0.25, fwdDot))));
            enemy.strideSign = 1;

            if (enemy.state === 'charge') {
              // Windup rush before katana slash
              if (dist > 2.2 && steerEnemyPosition(enemy.group.position, dirToPlayer, enemy.speed * 0.55 * difficulty.speed * delta, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * enemy.speed * 1.9 * Math.min(1.4, difficulty.speed);
              }
              enemy.stateTimer -= delta;
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.slashSwingTimer = cfg.swingDuration;
                enemy.actionCooldown = cfg.attackCooldown / Math.max(0.75, difficulty.speed * 0.92);
                enemy.slashDir = (enemy.slashDir || 1) * -1;
                enemy.strafeDir *= -1;

                // Forward lunge + glowing sword arc
                if (dist > 1.8) {
                  steerEnemyPosition(enemy.group.position, dirToPlayer, 1.35, enemy.climbY);
                }
                const postLungeDist = Math.hypot(camera.position.x - enemy.group.position.x, camera.position.z - enemy.group.position.z);
                const verticalGap = Math.abs(camera.position.y - (enemy.group.position.y + 1.35));

                spawnEnemySlashArc(enemy, dirToPlayer);
                synth.playKatanaSlash(false);

                // Player Katana Parry clash check vs Ronin sword strike
                if (katanaParryTimer > 0 && postLungeDist <= 5.0 && verticalGap < 3.0) {
                  _animAux.copy(enemy.group.position);
                  _animAux.y += 1.35;
                  spawnParryRing(_animAux);
                  createExplosionEffect(_animAux, true);
                  synth.playKatanaParry();
                  healPlayer(20);
                  katanaParryFlashTimer = 0.55;
                  updateKatanaHud();
                  comboStreak++;
                  comboTimer = COMBO_WINDOW_SEC;
                  updateComboHud();
                  showHitmarker('kill');
                  showThreatBanner('BLADE PARRY // +20% SHIELD & STAGGER', 'cyan');
                  addLog('CYBER_RONIN SLASH PARRIED (+20% SHIELD)');
                  steerEnemyPosition(enemy.group.position, dirToPlayer, -4.5, enemy.climbY);
                  enemy.actionCooldown = 1.65;
                  applyEnemyHit(enemy, 2, 'core', enemy.core, _animAux.clone(), true);
                  continue;
                } else if (postLungeDist <= cfg.lungeRange && verticalGap < 2.8) {
                  damagePlayer(cfg.meleeDamage);
                  _animAux.copy(camera.position).add(enemy.group.position).multiplyScalar(0.5);
                  _animAux.y += 0.55;
                  createExplosionEffect(_animAux, true);
                }
              }
            } else {
              // Sprint aggressively toward player (and climb towers if player is elevated)
              const moveSpeed = enemy.slashSwingTimer > 0 ? enemy.speed * 0.45 : enemy.speed;
              const prevSupY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
              if (steerEnemyPosition(enemy.group.position, moveDir, moveSpeed * difficulty.speed * delta, enemy.climbY)) {
                enemy.isMovingStep = true;
                enemy.walkPhase += delta * moveSpeed * 2.35 * Math.min(1.4, difficulty.speed);
                const nextSupY = getSupportHeight(enemy.group.position.x, enemy.group.position.z, enemy.climbY);
                if (playerHighAbove && prevSupY > enemyGroundY + 6 && nextSupY < prevSupY - 3 && enemy.velY === 0) {
                  enemy.velY = 15.5;
                }
              }
              if (playerHighAbove && enemy.velY === 0) {
                const climbTarget = findClimbableTower(enemy.group.position.x, enemy.group.position.z, moveDir, enemy.climbY);
                if (climbTarget) {
                  enemy.isClimbing = true;
                  enemy.climbTower = climbTarget;
                  enemy.state = 'patrol';
                }
              }
              if (!enemy.isClimbing && enemy.actionCooldown <= 0 && dist <= cfg.meleeRange && Math.abs(camera.position.y - (enemy.group.position.y + 1.35)) < 3.2) {
                enemy.state = 'charge';
                enemy.stateTimer = cfg.windupDuration;
                if (dist < 28) synth.playEnemyCharge();
              }
            }
          } else if (enemy.role === 'sniper') {
            const cfg = ENEMY_ARCHETYPES.ice_sentinel;
            if (enemy.state === 'charge') {
              enemy.stateTimer -= delta;
              if (enemy.chargeCore) {
                const pulse = 1.2 + Math.sin(totalTime * 28) * 0.45;
                enemy.chargeCore.scale.setScalar(pulse);
              }
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.actionCooldown = cfg.fireCooldown / Math.max(0.75, difficulty.speed * 0.92);
                if (enemy.chargeCore) enemy.chargeCore.scale.setScalar(1);
                if (dist < difficulty.chaseRange + 12) {
                  _animAux.copy(camera.position);
                  _animAux.y -= 0.15;
                  spawnEnemyProjectile(
                    enemy.group.position,
                    _animAux,
                    cfg.projectileSpeed,
                    cfg.projectileDamage,
                    0xff2a6d
                  );
                }
              }
            } else {
              // Maintain tactical standoff range and strafe
              const moveDir = _animMoveDir.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
              if (dist > cfg.preferredDistMax) {
                moveDir.addScaledVector(dirToPlayer, 0.9).normalize();
              } else if (dist < cfg.preferredDistMin) {
                moveDir.addScaledVector(dirToPlayer, -0.9).normalize();
              }
              steerEnemyPosition(enemy.group.position, moveDir, enemy.speed * difficulty.speed * delta, enemy.group.position.y);

              enemy.actionCooldown -= delta;
              if (enemy.actionCooldown <= 0 && dist < difficulty.chaseRange + 10) {
                enemy.state = 'charge';
                enemy.stateTimer = cfg.chargeDuration;
                enemy.strafeDir *= -1;
                if (dist < 38) synth.playEnemyCharge();
              }
            }
          } else if (enemy.role === 'charger') {
            const cfg = ENEMY_ARCHETYPES.daemon_spike;
            if (enemy.state === 'patrol') {
              enemy.group.lookAt(camera.position.x, enemy.group.position.y, camera.position.z);
              if (dist < difficulty.chaseRange) {
                steerEnemyPosition(enemy.group.position, dirToPlayer, enemy.speed * difficulty.speed * delta, enemy.group.position.y);
              }
              enemy.actionCooldown -= delta;
              if (dist < cfg.chargeRange && enemy.actionCooldown <= 0) {
                enemy.state = 'charge';
                enemy.stateTimer = cfg.chargeDuration;
                enemy.dashDir.copy(dirToPlayer);
                if (dist < 32) synth.playEnemyCharge();
              }
            } else if (enemy.state === 'charge') {
              enemy.group.lookAt(camera.position.x, enemy.group.position.y, camera.position.z);
              enemy.dashDir.copy(dirToPlayer);
              enemy.stateTimer -= delta;
              if (enemy.core?.material) enemy.core.material.emissiveIntensity = 2.4;
              if (enemy.stateTimer <= 0) {
                enemy.state = 'dash';
                enemy.stateTimer = cfg.dashDuration;
              }
            } else if (enemy.state === 'dash') {
              const moved = steerEnemyPosition(enemy.group.position, enemy.dashDir, cfg.dashSpeed * difficulty.speed * delta, enemy.group.position.y);
              enemy.stateTimer -= delta;
              if (!moved || enemy.stateTimer <= 0) {
                enemy.state = 'cooldown';
                enemy.stateTimer = 0.8;
                enemy.actionCooldown = cfg.dashCooldown;
                if (enemy.core?.material) enemy.core.material.emissiveIntensity = 0.45;
              }
            } else if (enemy.state === 'cooldown') {
              enemy.stateTimer -= delta;
              if (enemy.stateTimer <= 0) enemy.state = 'patrol';
            }
          } else if (enemy.role === 'phantom') {
            if (dist < difficulty.chaseRange) {
              _animPerp.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
              _animMoveDir.copy(dirToPlayer).addScaledVector(_animPerp, 0.45).normalize();
              steerEnemyPosition(enemy.group.position, _animMoveDir, enemy.speed * difficulty.speed * delta, enemy.group.position.y);
            }
            enemy.actionCooldown -= delta;
            if (enemy.actionCooldown <= 0 && dist < difficulty.chaseRange) {
              enemy.actionCooldown = ENEMY_ARCHETYPES.glitch_phantom.blinkCooldown;
              teleportPhantom(enemy);
            }
          } else if (enemy.role === 'boss') {
            const cfg = ENEMY_ARCHETYPES.kernel_warden;
            updateBossHud(enemy);
            if (dist > 14) {
              steerEnemyPosition(enemy.group.position, dirToPlayer, enemy.speed * difficulty.speed * delta, enemy.group.position.y);
            } else {
              _animPerp.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
              steerEnemyPosition(enemy.group.position, _animPerp, enemy.speed * difficulty.speed * delta, enemy.group.position.y);
            }
            enemy.actionCooldown -= delta;
            if (enemy.state === 'charge') {
              enemy.stateTimer -= delta;
              if (enemy.chargeCore) {
                enemy.chargeCore.scale.setScalar(1.15 + Math.sin(totalTime * 26) * 0.35);
              }
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.actionCooldown = enemy.phase2Triggered ? cfg.fireCooldown * 0.72 : cfg.fireCooldown;
                if (enemy.chargeCore) enemy.chargeCore.scale.setScalar(1);
                const toCam = _animMoveDir.subVectors(camera.position, enemy.group.position).normalize();
                const bossOffsets = [-0.14, 0, 0.14];
                for (let oi = 0; oi < bossOffsets.length; oi++) {
                  _animAux.copy(toCam).applyAxisAngle(_upAxis, bossOffsets[oi]).multiplyScalar(30).add(enemy.group.position);
                  spawnEnemyProjectile(enemy.group.position, _animAux, cfg.projectileSpeed, cfg.projectileDamage, 0xff1e56);
                }
              }
            } else if (enemy.actionCooldown <= 0) {
              enemy.state = 'charge';
              enemy.stateTimer = cfg.chargeDuration;
              synth.playEnemyCharge();
            }

            enemy.auxCooldown -= delta;
            if (enemy.auxCooldown <= 0) {
              enemy.auxCooldown = enemy.phase2Triggered ? 7.0 : 10.5;
              if (enemies.length < difficulty.enemies + 3) {
                spawnEnemyNode(nextEnemyId++, 'micro_wisp', enemy.group.position);
              }
            }
          } else if (enemy.role === 'boss_seraph') {
            const cfg = ENEMY_ARCHETYPES.void_seraph;
            updateBossHud(enemy);
            const moveDir = _animMoveDir.set(-dirToPlayer.z * enemy.strafeDir, 0, dirToPlayer.x * enemy.strafeDir);
            if (dist > 30) {
              moveDir.addScaledVector(dirToPlayer, 0.85).normalize();
            } else if (dist < 17) {
              moveDir.addScaledVector(dirToPlayer, -0.85).normalize();
            }
            steerEnemyPosition(enemy.group.position, moveDir, enemy.speed * difficulty.speed * delta, enemy.group.position.y);

            enemy.actionCooldown -= delta;
            if (enemy.state === 'charge') {
              enemy.stateTimer -= delta;
              if (enemy.chargeCore) {
                enemy.chargeCore.scale.setScalar(1.25 + Math.sin(totalTime * 30) * 0.42);
              }
              if (enemy.stateTimer <= 0) {
                enemy.state = 'patrol';
                enemy.actionCooldown = enemy.phase2Triggered ? cfg.fireCooldown * 0.72 : cfg.fireCooldown;
                if (enemy.chargeCore) enemy.chargeCore.scale.setScalar(1);
                const toCam = _animMoveDir.subVectors(camera.position, enemy.group.position).normalize();
                const yawOffsets = enemy.phase2Triggered ? [-0.1, 0, 0.1] : [-0.055, 0.055];
                const boltColor = currentTheme.colorHexBright || currentTheme.colorHex;
                for (let oi = 0; oi < yawOffsets.length; oi++) {
                  _animAux.copy(toCam).applyAxisAngle(_upAxis, yawOffsets[oi]).multiplyScalar(36).add(enemy.group.position);
                  spawnEnemyProjectile(enemy.group.position, _animAux, cfg.projectileSpeed, cfg.projectileDamage, boltColor);
                }
              }
            } else if (enemy.actionCooldown <= 0) {
              enemy.state = 'charge';
              enemy.stateTimer = cfg.chargeDuration;
              synth.playEnemyCharge();
            }

            enemy.auxCooldown -= delta;
            if (enemy.auxCooldown <= 0) {
              enemy.auxCooldown = enemy.phase2Triggered ? cfg.novaCooldown * 0.7 : cfg.novaCooldown;
              triggerSeraphNova(enemy, enemy.phase2Triggered ? 10 : 8);
              if (enemies.length < difficulty.enemies + 2) {
                spawnEnemyNode(nextEnemyId++, 'ice_sentinel', enemy.group.position);
              }
            }

            enemy.blinkCooldown -= delta;
            if (enemy.blinkCooldown <= 0 && dist < 44) {
              enemy.blinkCooldown = enemy.phase2Triggered ? cfg.blinkCooldown * 0.7 : cfg.blinkCooldown;
              enemy.strafeDir *= -1;
              teleportPhantom(enemy);
            }
          } else {
            // Chaser / Bastion / Splitter / Swarm
            if (dist < difficulty.chaseRange) {
              const weave = enemy.role === 'swarm' ? Math.sin(totalTime * 6 + enemy.floatOffset) * 0.55 : 0;
              _animPerp.set(-dirToPlayer.z, 0, dirToPlayer.x);
              _animMoveDir.copy(dirToPlayer).addScaledVector(_animPerp, weave).normalize();
              steerEnemyPosition(enemy.group.position, _animMoveDir, enemy.speed * difficulty.speed * delta, enemy.group.position.y);
            }
          }

          // Close proximity contact damage trigger (checks vertical distance too so elevated players aren't hit from 40m below)
          const hitRadius = enemy.isBoss ? 3.1 : enemy.role === 'bastion' ? 2.3 : 1.95;
          const vertGap = Math.abs(camera.position.y - (enemy.group.position.y + (enemy.isBoss ? 0 : 1.0)));
          if (enemy.role !== 'trooper_melee' && dist < hitRadius && vertGap < (enemy.isBoss ? 4.5 : 3.2)) {
            damagePlayer(enemy.contactDamage || 15);
            createExplosionEffect(enemy.group.position, true);

            if (enemy.isBoss) {
              // Boss knocks itself back slightly instead of despawning
              enemy.group.position.addScaledVector(dirToPlayer, -14);
              enemy.state = 'patrol';
            } else {
              const hitId = enemy.id;
              cleanupEnemyGroup(enemy);
              enemies.splice(ei, 1);
              if (enemy.type !== 'micro_wisp' && enemies.length < difficulty.enemies) {
                spawnEnemyNode(hitId);
              }
            }
          }
        }
      }

      // Update rolling geometric shapes
      rollingShapes.forEach(shape => {
        // Only move if game is active
        if (isLocked && !gameOver && !upgradeModalOpen) {
          shape.mesh.position.x += shape.vx * difficulty.speed * delta;
          shape.mesh.position.z += shape.vz * difficulty.speed * delta;

          // Bounce off boundary walls (wallDist = 125, let's keep margin at 120)
          const limit = 120;
          if (shape.mesh.position.x > limit) {
            shape.mesh.position.x = limit;
            shape.vx = -Math.abs(shape.vx);
          } else if (shape.mesh.position.x < -limit) {
            shape.mesh.position.x = -limit;
            shape.vx = Math.abs(shape.vx);
          }

          if (shape.mesh.position.z > limit) {
            shape.mesh.position.z = limit;
            shape.vz = -Math.abs(shape.vz);
          } else if (shape.mesh.position.z < -limit) {
            shape.mesh.position.z = -limit;
            shape.vz = Math.abs(shape.vz);
          }

          // Check collision with Server Towers to bounce off!
          const margin = shape.radius + 1.0;
          for (const t of towers) {
            if (
              shape.mesh.position.x + margin > t.minX &&
              shape.mesh.position.x - margin < t.maxX &&
              shape.mesh.position.z + margin > t.minZ &&
              shape.mesh.position.z - margin < t.maxZ
            ) {
              // Simple bounce: reverse movement vector
              shape.vx = -shape.vx;
              shape.vz = -shape.vz;
              // Push it out slightly to prevent getting stuck
              shape.mesh.position.x += shape.vx * difficulty.speed * delta * 1.5;
              shape.mesh.position.z += shape.vz * difficulty.speed * delta * 1.5;
              break;
            }
          }
        }

        // Apply dynamic terrain height
        const groundY = getGroundHeight(shape.mesh.position.x, shape.mesh.position.z);
        shape.mesh.position.y = groundY + shape.radius;

        // Apply physical rolling rotation
        const speedVal = Math.sqrt(shape.vx * shape.vx + shape.vz * shape.vz);
        if (speedVal > 0.001) {
          const dx = shape.vx / speedVal;
          const dz = shape.vz / speedVal;
          
          // Rotation axis perpendicular to movement: (-dz, 0, dx)
          _animAux.set(-dz, 0, dx).normalize();
          const angle = (speedVal * difficulty.speed * delta) / shape.radius;
          shape.mesh.rotateOnWorldAxis(_animAux, angle);
        }

        // Proximity check for player damage
        if (isLocked && !gameOver && !upgradeModalOpen) {
          const distToPlayer = camera.position.distanceTo(shape.mesh.position);
          if (distToPlayer < (shape.radius + 1.2)) {
            const now = performance.now();
            if (now - shape.lastDamageTime > 1500) {
              shape.lastDamageTime = now;
              damagePlayer(15);
              
              // Spark particles at impact point
              _animAux.copy(camera.position).add(shape.mesh.position).multiplyScalar(0.5);
              createExplosionEffect(_animAux, false);
            }
          }
        }
      });

      // Player First Person controls WASD Sliding + Cyber-Dash
      if (isLocked && !gameOver && !upgradeModalOpen) {
        const speed = 16.0;
        const moveVec = _animMoveDir.set(0, 0, 0);

        // Direction looking vectors
        const forward = _animFwd;
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();

        const right = _animRight;
        right.crossVectors(forward, camera.up).normalize();

        if (fireHeld) fireLaserBlaster();
        const axes = movementAxes(keys);
        moveVec.addScaledVector(forward, axes.y);
        moveVec.addScaledVector(right, axes.x);

        // Touch control movement joystick input
        if (controlMode === 'touch') {
          if (moveVector.y !== 0) {
            moveVec.addScaledVector(forward, -moveVector.y);
          }
          if (moveVector.x !== 0) {
            moveVec.addScaledVector(right, moveVector.x);
          }
        }

        const totalStep = _animStep.set(0, 0, 0);
        if (moveVec.lengthSq() > 0) {
          if (moveVec.lengthSq() > 1) moveVec.normalize();
          if (!grappleActive) {
            totalStep.addScaledVector(moveVec, speed * delta);
          }
        }
        if (dashActiveTimer > 0) {
          totalStep.addScaledVector(dashDir, 38.0 * delta);
        }

        if (grappleActive) {
          // Track moving enemy/boss anchor if hooked onto one
          if (grappleAnchorEnemyId !== null) {
            const hookedEnemy = enemies.find(e => e.id === grappleAnchorEnemyId);
            if (hookedEnemy) {
              grappleAnchor.copy(hookedEnemy.group.position);
              if (hookedEnemy.role === 'trooper' || hookedEnemy.role === 'trooper_melee' || hookedEnemy.role === 'trooper_jetpack') grappleAnchor.y += 1.35;
            } else {
              detachGrapple(false);
            }
          }
        }

        if (grappleActive) {
          const winchMult = 1 + 0.2 * (ownedMods.phase_capacitor || 0);
          const toAnchor = _animAux.subVectors(grappleAnchor, camera.position);
          const anchorDist = Math.max(0.01, toAnchor.length());
          toAnchor.divideScalar(anchorDist);

          // Auto-pull immediately after latching + manual Reel up (E) / Rappel down (C / Ctrl)
          const reelingUp = Boolean(keys['keye']) || touchReelDir > 0;
          const rappellingDown = Boolean(keys['keyc'] || keys['controlleft'] || keys['controlright']) || touchReelDir < 0;
          if (rappellingDown) {
            grappleAutoPull = false;
            grappleRopeLength = Math.min(GRAPPLE_SPEC.maxRopeLength, grappleRopeLength + GRAPPLE_SPEC.rappelDownSpeed * winchMult * delta);
          } else {
            if (reelingUp) grappleAutoPull = true;
            if (grappleAutoPull) {
              const pullRate = reelingUp ? 1.15 : 0.85;
              grappleRopeLength = Math.max(GRAPPLE_SPEC.minRopeLength, grappleRopeLength - GRAPPLE_SPEC.reelUpSpeed * pullRate * winchMult * delta);
              if (anchorDist > GRAPPLE_SPEC.minRopeLength + 0.5) {
                playerVelocity.addScaledVector(toAnchor, (reelingUp ? 42 : 30) * winchMult * delta);
              }
            }
          }

          // Gravity & WASD pendulum swing steering
          playerVelocity.y -= GRAPPLE_SPEC.gravity * delta;
          if (moveVec.lengthSq() > 0) {
            playerVelocity.addScaledVector(moveVec, GRAPPLE_SPEC.swingAccel * delta);
          }
          if (dashActiveTimer > 0) {
            playerVelocity.addScaledVector(dashDir, 42 * delta);
          }
          playerVelocity.multiplyScalar(Math.exp(-0.75 * delta));
          if (playerVelocity.length() > 54) {
            playerVelocity.setLength(54);
          }

          // Integrate X, Z, Y with tower-side wall-climbing assist & automatic ledge mantling
          let wallContactClimb = false;
          const feetY = camera.position.y - defaultPlayerHeight;
          const oldX = camera.position.x;
          camera.position.x += playerVelocity.x * delta;
          if (verifyMovementCollision(camera.position, feetY)) {
            const ledgeY = getSupportHeight(camera.position.x, camera.position.z, feetY + 2.5);
            if (ledgeY > feetY + 0.1 && ledgeY <= feetY + 2.5) {
              camera.position.y = Math.max(camera.position.y, ledgeY + defaultPlayerHeight + 0.15);
              playerVelocity.y = Math.max(playerVelocity.y, 4.5);
            } else {
              camera.position.x = oldX;
              playerVelocity.x = 0;
              wallContactClimb = true;
            }
          }

          const curFeetY = camera.position.y - defaultPlayerHeight;
          const oldZ = camera.position.z;
          camera.position.z += playerVelocity.z * delta;
          if (verifyMovementCollision(camera.position, curFeetY)) {
            const ledgeY = getSupportHeight(camera.position.x, camera.position.z, curFeetY + 2.5);
            if (ledgeY > curFeetY + 0.1 && ledgeY <= curFeetY + 2.5) {
              camera.position.y = Math.max(camera.position.y, ledgeY + defaultPlayerHeight + 0.15);
              playerVelocity.y = Math.max(playerVelocity.y, 4.5);
            } else {
              camera.position.z = oldZ;
              playerVelocity.z = 0;
              wallContactClimb = true;
            }
          }

          // When pressed against a tower wall while reeling/climbing, slide smoothly up the face
          if (wallContactClimb && (grappleAutoPull || reelingUp || moveVec.lengthSq() > 0) && grappleAnchor.y >= camera.position.y - 2.0) {
            playerVelocity.y = Math.max(playerVelocity.y, 19.0 * winchMult);
          }

          camera.position.y = Math.min(450, camera.position.y + playerVelocity.y * delta);
          const supportY = getSupportHeight(camera.position.x, camera.position.z, camera.position.y - defaultPlayerHeight);
          if (camera.position.y <= supportY + defaultPlayerHeight) {
            camera.position.y = supportY + defaultPlayerHeight;
            if (playerVelocity.y < 0) playerVelocity.y = 0;
          }

          // Taut rope constraint (true pendulum swing arc)
          const fromAnchor = _animAux.subVectors(camera.position, grappleAnchor);
          const curDist = fromAnchor.length();
          if (curDist > grappleRopeLength && curDist > 0.001) {
            const normal = fromAnchor.divideScalar(curDist);
            const constrained = _animPerp.copy(grappleAnchor).addScaledVector(normal, grappleRopeLength);
            const minConstrainedY = getSupportHeight(constrained.x, constrained.z, constrained.y - defaultPlayerHeight) + defaultPlayerHeight;
            constrained.y = Math.max(minConstrainedY, Math.min(450, constrained.y));
            if (!verifyMovementCollision(constrained, constrained.y - defaultPlayerHeight)) {
              camera.position.copy(constrained);
            } else {
              camera.position.y = constrained.y;
            }
            const outwardVel = playerVelocity.dot(normal);
            if (outwardVel > 0) {
              playerVelocity.addScaledVector(normal, -outwardVel);
            }
          }

          // Update 3D tether beam & anchor spike
          if (grappleLineMesh) {
            const wristOrigin = _animAux.set(-0.34, -0.22, -0.45).applyMatrix4(camera.matrixWorld);
            const tetherDist = Math.max(0.1, wristOrigin.distanceTo(grappleAnchor));
            grappleLineMesh.position.copy(wristOrigin).lerp(grappleAnchor, 0.5);
            grappleLineMesh.lookAt(grappleAnchor);
            grappleLineMesh.scale.set(1, 1, tetherDist);
          }
          if (grappleHookMesh) {
            grappleHookMesh.position.copy(grappleAnchor);
            grappleHookMesh.rotation.y += delta * 4.5;
            grappleHookMesh.rotation.x += delta * 2.5;
          }
          updateGrappleHud();
        } else {
          // Standard WASD + Airborne Momentum Carryover + Tower-Roof Grounding
          const feetY = camera.position.y - defaultPlayerHeight;
          const airCarryX = isJumping ? playerVelocity.x * delta : 0;
          const airCarryZ = isJumping ? playerVelocity.z * delta : 0;

          if (totalStep.lengthSq() > 0 || Math.abs(airCarryX) > 0.0001 || Math.abs(airCarryZ) > 0.0001) {
            const oldX = camera.position.x;
            camera.position.x += totalStep.x + airCarryX;
            if (verifyMovementCollision(camera.position, feetY)) {
              camera.position.x = oldX;
              playerVelocity.x = 0;
            }

            const oldZ = camera.position.z;
            camera.position.z += totalStep.z + airCarryZ;
            if (verifyMovementCollision(camera.position, feetY)) {
              camera.position.z = oldZ;
              playerVelocity.z = 0;
            }
          }

          if (isJumping) {
            const airDrag = slingshotAirTimer > 0 ? 0.22 : 1.8;
            playerVelocity.x *= Math.exp(-airDrag * delta);
            playerVelocity.z *= Math.exp(-airDrag * delta);
            camera.position.y += playerVelocityY * delta;
            playerVelocityY -= gravity * delta;

            const currentSupportHeight = getSupportHeight(camera.position.x, camera.position.z, camera.position.y - defaultPlayerHeight);
            if (camera.position.y <= defaultPlayerHeight + currentSupportHeight) {
              camera.position.y = defaultPlayerHeight + currentSupportHeight;
              isJumping = false;
              slingshotAirTimer = 0;
              playerVelocityY = 0;
              playerVelocity.set(0, 0, 0);
              addLog("DECK ANCHOR ATTACHED (LANDED)");
            }
          } else {
            const currentSupportHeight = getSupportHeight(camera.position.x, camera.position.z, feetY);
            if (camera.position.y > defaultPlayerHeight + currentSupportHeight + 0.55) {
              isJumping = true;
              playerVelocityY = 0;
            } else {
              const targetY = defaultPlayerHeight + currentSupportHeight;
              camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 15 * delta);
            }
          }

          // Grav-Pad & Rooftop Slingshot launch check
          if (jumpPadCooldown <= 0 && launchPads.length > 0) {
            const curFeet = camera.position.y - defaultPlayerHeight;
            for (const lp of launchPads) {
              if (Math.hypot(camera.position.x - lp.pos.x, camera.position.z - lp.pos.z) < 2.25 && Math.abs(curFeet - lp.pos.y) < 2.3) {
                isJumping = true;
                jumpPadCooldown = 0.65;
                synth.playGrappleFire();
                createExplosionEffect(lp.pos, true);
                if (lp.isSlingshot) {
                  playerVelocityY = lp.upBoost;
                  playerVelocity.x = lp.boostDir.x * lp.horizBoost;
                  playerVelocity.z = lp.boostDir.z * lp.horizBoost;
                  slingshotAirTimer = 1.85;
                  showThreatBanner('SKY_SLINGSHOT // BOOST', 'cyan');
                } else {
                  playerVelocityY = 40;
                  slingshotAirTimer = 0;
                  showThreatBanner('GRAV_PAD // VERTICAL LAUNCH', 'cyan');
                }
                break;
              }
            }
          }
        }

        // Animate Grav-Pads & Rooftop Slingshot chevrons
        if (launchPads.length > 0) {
          for (const lp of launchPads) {
            if (lp.innerRing) lp.innerRing.rotation.z -= delta * (lp.isSlingshot ? 1.8 : 1.1);
            if (lp.holoRings) {
              for (const hr of lp.holoRings) {
                const cycle = (totalTime * 0.85 + hr.phaseOffset) % 1;
                hr.mesh.position.y = 0.14 + cycle * 1.45;
                hr.mesh.scale.setScalar(1.0 - cycle * 0.34);
                hr.mat.opacity = Math.sin(cycle * Math.PI) * 0.52;
              }
            }
            if (lp.chevrons) {
              for (const ch of lp.chevrons) {
                const cycle = (totalTime * 1.45 + ch.phaseOffset) % 1;
                ch.mesh.position.y = 0.16 + cycle * 0.48;
                ch.mesh.position.z = -0.35 + cycle * 1.65;
                ch.mat.opacity = Math.sin(cycle * Math.PI) * 0.88;
              }
            }
          }
        }

        // Cyber Weapon swaying, swap dip & mode animations
        if (weaponGroup) {
          const isMoving = moveVec.lengthSq() > 0;
          const swayTime = totalTime * (isMoving ? 11 : 3.5);

          const swayX = isMoving ? Math.sin(swayTime) * 0.024 : Math.sin(swayTime) * 0.005;
          const swayY = isMoving ? Math.abs(Math.cos(swayTime)) * 0.016 - 0.01 : Math.sin(swayTime * 0.5) * 0.004;

          if (weaponSwapDip > 0) {
            weaponSwapDip = Math.max(0, weaponSwapDip - delta * 5.5);
          }

          if (weaponArsenal) {
            if (activeWeaponId === 'rail') {
              weaponArsenal.railRings.forEach((ring, idx) => {
                ring.rotation.z += delta * (1.8 + idx * 0.7);
              });
            } else if (activeWeaponId === 'scatter') {
              weaponArsenal.scatterCells.forEach(cell => {
                cell.material.emissiveIntensity = 0.95 + Math.sin(totalTime * 6) * 0.22;
              });
            }
          }

          // slide recovery & Katana slash dip
          const targetZ = -0.75;
          const recRecover = THREE.MathUtils.lerp(weaponGroup.position.z, targetZ, 8 * delta);
          const katanaDipOffset = katanaSwingTimer > 0 ? 0.34 : 0;

          weaponGroup.position.set(0.32 + swayX, -0.28 + swayY - weaponSwapDip * 0.16 - katanaDipOffset, recRecover);
          weaponGroup.rotation.x = -weaponSwapDip * 0.38 - katanaDipOffset * 1.4;

          if (katanaGroup) {
            if (katanaSwingTimer > 0) {
              katanaGroup.visible = true;
              const progress = 1 - katanaSwingTimer / katanaSwingDuration;
              const ease = 1 - Math.pow(1 - progress, 3);
              const sweepX = THREE.MathUtils.lerp(katanaSwingDir * 0.52, -katanaSwingDir * 0.48, ease);
              const sweepY = THREE.MathUtils.lerp(0.12, -0.28, ease);
              const sweepZ = -0.62 - Math.sin(progress * Math.PI) * 0.24;
              katanaGroup.position.set(sweepX, sweepY, sweepZ);
              katanaGroup.rotation.set(
                -0.65 - Math.sin(progress * Math.PI) * 0.65,
                katanaSwingDir * 0.45,
                THREE.MathUtils.lerp(katanaSwingDir * 1.25, -katanaSwingDir * 1.35, ease)
              );
            } else {
              katanaGroup.visible = false;
            }
          }
        }
      }

      // Render Viewport Scene
      if (composer) {
        composer.render();
      } else if (renderer) {
        renderer.render(scene, camera);
      }
    }

    // RUN THE HACKER GRID ENGINE
    initEngine();
    document.documentElement.dataset.gameReady = "true";
    if (parent !== window) parent.postMessage({type:"nexus-hacknslash-ready"}, "*");
