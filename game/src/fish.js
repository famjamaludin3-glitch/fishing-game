// fish.js — perilaku ikan: berenang, mendekati umpan, menggigit, dan melawan saat ditarik.
import { S, W, H, WATER_Y, spot, rod, reel, bait, phaseOf } from './state.js';
import { SPECIES, speciesFor } from './data.js';
import { weightedSpecies, range } from './random.js';

let fishId = 0;

export function spawnFish(rng, count) {
  const list = speciesFor(S.spotId, phaseOf());
  const pool = list.length ? list : SPECIES.filter((s) => s.spots.includes(S.spotId));
  const out = [];
  for (let i = 0; i < count; i++) {
    const sp = weightedSpecies(rng, pool, bait().rare);
    const y = WATER_Y + 40 + rng() * (H - WATER_Y - 90);
    out.push({
      uid: ++fishId,
      ...sp,
      x: 350 + rng() * (W - 420),
      y,
      baseY: y,
      dir: rng() < 0.5 ? 1 : -1,
      speed: range(rng, 12, 34) * (0.7 + sp.fight * 0.15),
      wiggle: rng() * Math.PI * 2,
      size: 14 + sp.rarityTier * 5 + rng() * 10,
      state: 'swim', // swim | curious | nibble | bite | hooked | gone
      interest: 0,
      targetX: 0,
      targetY: 0,
      runDir: 1,
      runTimer: 0,
      stamina: 1,
    });
  }
  return out;
}

export function ensureFish(rng) {
  // Jaga 3-5 ikan di air selama bermain.
  const swimming = S.fish.filter((f) => f.state === 'swim' || f.state === 'curious').length;
  if (swimming < 3 && S.phase !== 'hooked' && S.phase !== 'caught') {
    const fresh = spawnFish(rng, 3 - swimming);
    S.fish.push(...fresh);
  }
}

export function updateFish(dt, rng) {
  let fightEvent = null;
  for (const f of S.fish) {
    f.wiggle += dt * 6;
    if (f.state === 'swim') {
      f.x += f.dir * f.speed * dt;
      f.y = f.baseY + Math.sin(f.wiggle * 0.5) * 8;
      if (f.x < 340) { f.x = 340; f.dir = 1; }
      if (f.x > W - 30) { f.x = W - 30; f.dir = -1; }
      // Ikan tertarik umpan bila bobber ada dan umpannya cocok.
      if (S.bobber && S.phase === 'waiting') {
        const dx = S.bobber.x - f.x;
        const dy = S.bobber.y - f.y;
        const dist = Math.hypot(dx, dy);
        const attract = bait().attract * (f.bait.includes(S.baitId) ? 1.6 : 0.7);
        if (dist < 260 * attract && rng() < dt * 0.5 * attract) {
          f.state = 'curious';
          f.interest = 0;
        }
      }
    } else if (f.state === 'curious') {
      if (!S.bobber || S.phase !== 'waiting') { f.state = 'swim'; continue; }
      f.interest += dt;
      const dx = S.bobber.x - f.x;
      const dy = S.bobber.y - f.y;
      const dist = Math.hypot(dx, dy);
      const step = f.speed * 2.2 * dt;
      if (dist > 6) {
        f.x += (dx / dist) * step;
        f.y += (dy / dist) * step;
        f.dir = dx >= 0 ? 1 : -1;
      }
      if (dist < 26) {
        // Sampai di umpan: gigit kecil dulu, lalu gigit besar.
        f.state = 'nibble';
        S.biteStage = 1;
        S.biteTimer = range(rng, 0.7, 1.6);
      }
    } else if (f.state === 'nibble') {
      if (!S.bobber || S.phase !== 'waiting') { f.state = 'swim'; S.biteStage = 0; continue; }
      S.biteTimer -= dt;
      f.x = S.bobber.x + Math.sin(f.wiggle * 2) * 4;
      f.y = S.bobber.y + 14 + Math.sin(f.wiggle) * 3;
      if (S.biteTimer <= 0) {
        if (rng() < 0.75) {
          f.state = 'bite';
          S.biteStage = 2;
          S.strikeWindow = 0.9;
        } else {
          // Ikan ragu dan pergi.
          f.state = 'gone';
          S.biteStage = 0;
        }
      }
    } else if (f.state === 'bite') {
      if (!S.bobber || S.phase !== 'waiting') { f.state = 'swim'; S.biteStage = 0; continue; }
      S.strikeWindow -= dt;
      f.x = S.bobber.x + Math.sin(f.wiggle * 3) * 6;
      f.y = S.bobber.y + 16;
      if (S.strikeWindow <= 0) {
        f.state = 'gone';
        S.biteStage = 0;
        S.phase = 'idle';
        S.bobber = null;
      }
    } else if (f.state === 'hooked') {
      const r = updateFight(f, dt, rng);
      if (r !== 'fighting') fightEvent = r;
    }
  }
  S.fish = S.fish.filter((f) => f.state !== 'gone');
  return fightEvent;
}

export function startFight(f, rng) {
  f.state = 'hooked';
  f.kg = +(f.minKg + rng() * (f.maxKg - f.minKg)).toFixed(2);
  f.value = Math.max(1, Math.round(f.value * (0.7 + (f.kg / f.maxKg) * 0.9)));
  f.stamina = 1;
  f.runTimer = 0;
  f.runDir = rng() < 0.5 ? 1 : -1;
  S.hooked = f;
  S.phase = 'hooked';
  S.tension = 0.35;
  S.distance = 1.0;
  S.biteStage = 0;
  S.bobber = null;
}

function updateFight(f, dt, rng) {
  // Ikan berlari dalam ledakan: menjauh, lalu lelah.
  f.runTimer -= dt;
  if (f.runTimer <= 0) {
    f.runTimer = range(rng, 0.5, 1.6);
    f.runDir = rng() < 0.5 ? 1 : -1;
    f.runStrength = range(rng, 0.5, 1.0) * f.fight;
  }
  const running = f.runStrength > 0.6;
  const reelPower = reel().reel;
  if (S.reeling) {
    // Menggulung: jarak mengecil, tapi tension naik saat ikan berlari.
    S.distance -= dt * 0.18 * reelPower * (running ? 0.5 : 1);
    S.tension += dt * (running ? 0.32 * f.runStrength : 0.08) / reel().control;
    f.stamina -= dt * 0.10 * reelPower;
  } else {
    // Dibiarkan: ikan menjauh perlahan, tension turun cepat.
    S.distance += dt * 0.07 * (running ? f.runStrength : 0.4);
    S.tension -= dt * 0.5;
    f.stamina -= dt * 0.02;
  }
  S.tension = Math.max(0.05, Math.min(1.15, S.tension));
  S.distance = Math.max(0, Math.min(1.15, S.distance));
  // Posisi ikan: berenang liar di dekat permukaan.
  const targetX = 480 + f.runDir * 260 * S.distance + Math.sin(f.wiggle * 2.4) * 30;
  const targetY = WATER_Y + 26 + Math.abs(Math.sin(f.wiggle * 1.7)) * 46 + S.distance * 60;
  f.x += (targetX - f.x) * Math.min(1, dt * 5);
  f.y += (targetY - f.y) * Math.min(1, dt * 5);
  f.dir = f.runDir;
  // Tali putus bila tension penuh terlalu lama.
  if (S.tension >= 1.0) {
    S.tensionOver = (S.tensionOver || 0) + dt;
    if (S.tensionOver > 0.9 / rod().line) return 'snap';
  } else {
    S.tensionOver = 0;
  }
  // Ikan lepas bila jarak terlalu jauh.
  if (S.distance >= 1.15) return 'escape';
  // Tertangkap bila jarak habis atau stamina habis.
  if (S.distance <= 0 || f.stamina <= 0) return 'caught';
  return 'fighting';
}

export function fightResult(f, dt, rng) {
  return updateFight(f, dt, rng);
}
