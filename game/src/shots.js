// shots.js — status deterministik untuk tangkapan layar (?shot=...&seed=...).
// Setiap shot menampilkan game dalam kondisi terbaiknya: ikan di ujung tali,
// tangkapan terhitung, toko/log yang menunjukkan nilai hari itu.
import { S, phaseOf } from './state.js';
import { SPECIES, SPOTS } from './data.js';
import { spawnFish } from './fish.js';
import { logCatch } from './state.js';
import { mulberry32 } from './random.js';

function seedLog() {
  const rng = mulberry32(7);
  const picks = [
    ['mas', 0.8, 9], ['nila', 1.4, 14], ['gabus', 2.1, 31],
    ['gurame', 1.9, 38], ['patin', 3.4, 55], ['koi', 1.2, 72],
  ];
  for (const [id, kg, val] of picks) {
    const sp = SPECIES.find((s) => s.id === id);
    const before = S.totalValue;
    logCatch(sp, kg, val);
    void before;
  }
  // Album: beberapa spesies sudah tertangkap.
  S.album = {
    mas: { count: 4, bestKg: 1.6 }, nila: { count: 3, bestKg: 2.0 },
    mujair: { count: 2, bestKg: 1.1 }, lele: { count: 1, bestKg: 2.4 },
    gabus: { count: 1, bestKg: 2.1 }, patin: { count: 1, bestKg: 3.4 },
    gurame: { count: 1, bestKg: 1.9 }, koi: { count: 1, bestKg: 1.2 },
  };
  S.catchesTotal = 14;
}

function seedFish(rng, n) {
  S.fish = spawnFish(rng, n);
}

export function applyShot(name, seed) {
  const rng = mulberry32(seed || 1);
  S.screen = 'play';
  S.coins = 342;
  S.day = 2;
  S.dayTime = 145; // senja
  seedLog();
  if (name === 'fight') {
    // Pertarungan dengan Toman di Danau Senja saat senja.
    S.spotId = 'danau';
    S.rodId = 'karbon';
    S.reelId = 'baja';
    S.baitId = 'kilat';
    S.ownedRods = ['bambu', 'fiber', 'karbon'];
    S.ownedReels = ['kayu', 'baja'];
    S.ownedBaits = ['cacing', 'udang', 'pelet', 'kilat'];
    S.ownedSpots = ['kolam', 'sungai', 'danau'];
    seedFish(rng, 4);
    const sp = SPECIES.find((s) => s.id === 'toman');
    const f = { ...sp, uid: 998, x: 760, y: 380, baseY: 380, dir: 1, speed: 36, wiggle: 1, size: 40, state: 'hooked', interest: 0, targetX: 0, targetY: 0, runDir: 1, runTimer: 1, runStrength: 0.8, stamina: 0.85, kg: 4.8, value: 96 };
    S.fish.push(f);
    S.hooked = f;
    S.phase = 'hooked';
    S.tension = 0.62;
    S.distance = 0.45;
    S.reeling = true;
  } else if (name === 'shop') {
    S.coins = 520;
    S.spotId = 'sungai';
    S.rodId = 'fiber';
    S.reelId = 'baja';
    S.baitId = 'udang';
    S.ownedRods = ['bambu', 'fiber'];
    S.ownedReels = ['kayu', 'baja'];
    S.ownedBaits = ['cacing', 'udang', 'pelet'];
    S.ownedSpots = ['kolam', 'sungai'];
    S.shopTab = 'rod';
    seedFish(rng, 4);
    S.phase = 'shop';
  } else if (name === 'night') {
    // Malam di Laut Dalam, Marlin legendaris di ujung tali.
    S.spotId = 'laut';
    S.dayTime = 205;
    S.coins = 780;
    S.rodId = 'titan';
    S.reelId = 'turbo';
    S.baitId = 'kilat';
    S.ownedRods = ['bambu', 'fiber', 'karbon', 'titan'];
    S.ownedReels = ['kayu', 'baja', 'turbo'];
    S.ownedBaits = ['cacing', 'udang', 'pelet', 'kilat'];
    S.ownedSpots = ['kolam', 'sungai', 'danau', 'laut'];
    seedFish(rng, 4);
    const sp = SPECIES.find((s) => s.id === 'marlin');
    const f = { ...sp, uid: 999, x: 820, y: 360, baseY: 360, dir: -1, speed: 40, wiggle: 1, size: 46, state: 'hooked', interest: 0, targetX: 0, targetY: 0, runDir: -1, runTimer: 1, runStrength: 0.9, stamina: 0.8, kg: 18.4, value: 412 };
    S.fish.push(f);
    S.hooked = f;
    S.phase = 'hooked';
    S.tension = 0.85;
    S.distance = 0.6;
    S.reeling = false;
  } else if (name === 'cast') {
    // Saat melempar di Kolam Desa pagi hari, bayangan ikan di air.
    S.dayTime = 25;
    S.coins = 120;
    S.spotId = 'kolam';
    seedFish(rng, 5);
    S.phase = 'casting';
    S.castPower = 0.72;
    S.castDir = 1;
  } else {
    seedFish(rng, 4);
    S.phase = 'idle';
  }
}
