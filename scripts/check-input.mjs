import assert from 'node:assert/strict';
import { mobileControls, movementAxes } from '../src/input.js';
assert.equal(mobileControls({touchPoints:5,coarse:true,fine:false,mobile:true}),true);
assert.equal(mobileControls({touchPoints:5,coarse:false,fine:true,mobile:false}),false);
assert.equal(mobileControls({touchPoints:0,coarse:false,fine:true}),false);
assert.deepEqual(movementAxes({keyw:true,keyd:true}),{x:1,y:1});
assert.deepEqual(movementAxes({keyw:true,keys:true}),{x:0,y:0});
assert.deepEqual(movementAxes({arrowleft:true,arrowdown:true}),{x:-1,y:-1});
console.log('PASS device selection and physical key movement axes.');

import { difficultyFor } from '../src/difficulty.js';
assert.deepEqual(difficultyFor(0,0),{tier:0,enemies:5,speed:0.8,chaseRange:38});
assert.equal(difficultyFor(55,0).enemies,7);assert.equal(difficultyFor(0,18).enemies,7);
assert.equal(difficultyFor(110,36).enemies,9);assert.equal(difficultyFor(999999,999999).enemies,17);
assert(Math.abs(difficultyFor(999999,0).speed-1.64)<1e-9);
console.log('PASS active-time/score escalation, reset and bounded reinforcement/speed.');

import { ENEMY_ARCHETYPES, pickEnemyArchetype } from '../src/enemies.js';
assert(ENEMY_ARCHETYPES.firewall_bastion.shieldPlateHp >= 2);
assert(ENEMY_ARCHETYPES.kernel_warden.hp >= 10 && ENEMY_ARCHETYPES.kernel_warden.isBoss === true);
assert(ENEMY_ARCHETYPES.void_seraph.hp >= 15 && ENEMY_ARCHETYPES.void_seraph.isBoss === true && ENEMY_ARCHETYPES.void_seraph.role === 'boss_seraph');
assert(ENEMY_ARCHETYPES.cyber_trooper.role === 'trooper' && ENEMY_ARCHETYPES.cyber_trooper.variants.laser && ENEMY_ARCHETYPES.cyber_trooper.variants.smg.burstCount >= 3 && ENEMY_ARCHETYPES.cyber_trooper.variants.shotgun.pellets >= 5);
assert(ENEMY_ARCHETYPES.cyber_ronin.role === 'trooper_melee' && ENEMY_ARCHETYPES.cyber_ronin.variant === 'katana' && ENEMY_ARCHETYPES.cyber_ronin.meleeRange > 0 && ENEMY_ARCHETYPES.cyber_ronin.meleeDamage > 0);
assert(ENEMY_ARCHETYPES.jetpack_trooper.role === 'trooper_jetpack' && ENEMY_ARCHETYPES.jetpack_trooper.variant === 'jetpack' && ENEMY_ARCHETYPES.jetpack_trooper.projectileSpeed > 0);
assert(['glyph_drone', 'hex_crystal', 'cyber_trooper', 'cyber_ronin', 'jetpack_trooper'].includes(pickEnemyArchetype(0, () => 0.5)));
assert.equal(pickEnemyArchetype(3, () => 0.99), 'glitch_phantom');
console.log('PASS cyberpunk enemy archetypes and tier-gated progression.');

import { WEAPON_ORDER, WEAPONS, PICKUP_TYPES, KATANA_SPEC, GRAPPLE_SPEC, CYBER_MODS, computeComboMultiplier, pickRandomMods } from '../src/arsenal.js';
assert.deepEqual(WEAPON_ORDER, ['blaster', 'scatter', 'rail']);
assert.equal(WEAPONS.scatter.pellets, 5);
assert.equal(WEAPONS.rail.pierce, true);
assert.equal(PICKUP_TYPES.shield.id, 'shield');
assert(KATANA_SPEC.parryWindowSec >= 0.25 && KATANA_SPEC.dashBonusDamage >= 2);
assert(GRAPPLE_SPEC.maxRange === 100 && GRAPPLE_SPEC.maxRopeLength === 100 && GRAPPLE_SPEC.cooldownSec === 0 && GRAPPLE_SPEC.rehookCooldownSec >= 0.5 && GRAPPLE_SPEC.rehookCooldownSec <= 1.0 && GRAPPLE_SPEC.reelUpSpeed > 0 && GRAPPLE_SPEC.rappelDownSpeed > 0);
assert(CYBER_MODS.some(m => m.id === 'monomolecular_edge'));
assert.equal(computeComboMultiplier(1), 1);
assert.equal(computeComboMultiplier(3), 2);
assert.equal(computeComboMultiplier(12), 5);
assert.equal(pickRandomMods({ overclock_barrel: 2 }, 3, () => 0.5).length, 3);
console.log('PASS player arsenal, katana parry spec, grapple spec, combo multiplier and cyber-mod picker.');

