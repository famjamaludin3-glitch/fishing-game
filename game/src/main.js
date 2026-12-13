// main.js — bootstrap, loop utama, dan mesin status permainan.
import { S, W, H, WATER_Y, startDay, logCatch, addCoins, showMsg, phaseOf, rod, reel, spot } from './state.js';
import { SPOTS } from './data.js';
import { mulberry32 } from './random.js';
import { setupInput, input, endFrame, clickedIn } from './input.js';
import { drawWorld, drawHUD, drawCastMeter, drawFightMeters, addSplash, addRipple } from './render.js';
import { drawTitle, drawCaughtCard, drawShop, drawLog, drawDayEnd, drawSpotBar, handleUIClick } from './ui.js';
import { updateFish, ensureFish, startFight } from './fish.js';
import { sfx, ensureAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get('seed') || '0', 10);
const shotParam = params.get('shot') || '';
let rng = seedParam ? mulberry32(seedParam) : mulberry32((Math.random() * 1e9) | 0);

// Awan dan burung
for (let i = 0; i < 5; i++) {
  S.clouds.push({ x: rng() * W, y: 40 + rng() * 130, speed: 6 + rng() * 10 });
}
for (let i = 0; i < 4; i++) {
  S.birds.push({ x: rng() * W, y: 60 + rng() * 120, speed: 18 + rng() * 14, seed: rng() * 10 });
}

setupInput(canvas);

if (shotParam) {
  applyShot(shotParam, seedParam || 1);
}

function doCast() {
  const power = S.castPower;
  const tip = S.rodTip || { x: 360, y: 150 };
  const dist = 140 + power * rod().cast * 380;
  const bx = Math.min(1230, Math.max(430, tip.x + dist));
  S.bobber = { x: bx, y: WATER_Y + 8 };
  S.phase = 'waiting';
  S.biteStage = 0;
  S.castPower = 0;
  sfx.cast();
  setTimeout(() => { addSplash(bx, WATER_Y + 6, 14); addRipple(bx, WATER_Y + 6); sfx.plop(); }, 220);
}

function tryStrike() {
  if (S.biteStage === 2) {
    const f = S.fish.find((x) => x.state === 'bite');
    if (f) {
      startFight(f, rng);
      S.flash = 1;
      addSplash(S.bobber.x, WATER_Y + 6, 20);
      sfx.bite();
      return;
    }
  }
  // Tarik umpan kembali bila belum ada gigitan.
  S.bobber = null;
  S.phase = 'idle';
  S.biteStage = 0;
}

function finishCatch() {
  const f = S.hooked;
  logCatch(f, f.kg, f.value);
  addCoins(f.value);
  S.caughtFish = { ...f };
  S.fish = S.fish.filter((x) => x !== f);
  S.hooked = null;
  S.phase = 'caught';
  S.flash = 1;
  S.shake = 1;
  addSplash(f.x, f.y, 26, '#ffe14d');
  sfx.catch_();
  setTimeout(() => sfx.coin(), 350);
}

function loseFish(kind) {
  const f = S.hooked;
  S.fish = S.fish.filter((x) => x !== f);
  S.hooked = null;
  S.phase = 'idle';
  if (kind === 'snap') {
    showMsg('Tali putus! Ikan besar itu lepas...');
    sfx.snap();
  } else {
    showMsg('Ikan itu lepas dan berenang pergi...');
  }
}

function endDay() {
  S.daySummary = {
    day: S.day,
    catches: S.catchesToday,
    value: S.totalValue,
    bestKg: S.bestKg,
    bestName: S.bestName,
    questsDone: S.quests.filter((q) => q.done).length,
    questsTotal: S.quests.length,
    coins: S.coins,
  };
  S.screen = 'dayend';
  S.phase = 'idle';
  S.bobber = null;
  S.hooked = null;
  sfx.dayEnd();
}

function switchSpot(i) {
  const sp = SPOTS[i];
  if (!sp) return;
  if (S.ownedSpots.includes(sp.id)) {
    S.spotId = sp.id;
    S.fish = []; S.bobber = null; S.phase = 'idle';
    showMsg(`Pindah ke ${sp.name}`);
  } else if (S.coins >= sp.cost) {
    S.coins -= sp.cost;
    S.ownedSpots.push(sp.id);
    S.spotId = sp.id;
    S.fish = []; S.bobber = null; S.phase = 'idle';
    sfx.buy();
    showMsg(`${sp.name} dibuka!`);
  } else {
    sfx.error();
    showMsg(`${sp.name} butuh ${sp.cost} koin — buka lewat Toko.`);
  }
}

function update(dt) {
  S.time += dt;
  if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2.5);
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 3);
  if (S.msgTimer > 0) S.msgTimer -= dt;
  // Partikel
  for (const p of S.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
  }
  S.particles = S.particles.filter((p) => p.age < p.life);
  for (const r of S.ripples) r.age += dt;
  S.ripples = S.ripples.filter((r) => r.age < r.life);

  // Tombol keyboard global
  if (input.pressed['m']) S.muted = !S.muted;
  if (input.pressed['escape']) {
    if (S.phase === 'shop' || S.phase === 'log') S.phase = 'idle';
  }
  if (S.screen === 'title') {
    if (input.pressed[' '] || input.pressed['enter']) { S.screen = 'play'; ensureAudio(); }
    endFrame();
    return;
  }
  if (S.screen === 'dayend') {
    if (input.pressed[' '] || input.pressed['enter']) {
      startDay(S.day + 1);
      S.screen = 'play';
      S.daySummary = null;
    }
    handleUIClick();
    endFrame();
    return;
  }

  // Waktu hari berjalan saat bermain (jeda saat toko/log/kartu terbuka)
  const paused = S.phase === 'shop' || S.phase === 'log' || S.phase === 'caught';
  if (!paused && !shotParam) {
    S.dayTime += dt;
    if (S.dayTime >= 240) {
      S.dayTime = 240;
      endDay();
      endFrame();
      return;
    }
  }

  // Shortcut
  if (input.pressed['s']) S.phase = S.phase === 'shop' ? 'idle' : 'shop';
  if (input.pressed['l']) S.phase = S.phase === 'log' ? 'idle' : 'log';
  for (let i = 0; i < 4; i++) {
    if (input.pressed[String(i + 1)]) switchSpot(i);
  }

  // Klik UI dulu
  const uiUsed = handleUIClick();
  if (!uiUsed && S.screen === 'play') {
    if (S.phase === 'idle') {
      const inWater = input.clicks.some((c) => c.y > WATER_Y + 10 && c.x > 330);
      const spaceDown = input.keys[' '];
      if (inWater || input.pressed[' ']) {
        S.phase = 'casting';
        S.castPower = 0;
        S.castDir = 1;
        ensureAudio();
      }
    } else if (S.phase === 'waiting') {
      if (input.clicks.length > 0 || input.pressed[' ']) tryStrike();
    }
  }

  // Lemparan (dibekukan saat mode shot agar meter kekuatan terlihat di screenshot)
  if (S.phase === 'casting' && !shotParam) {
    S.castPower += S.castDir * dt * 1.5;
    if (S.castPower >= 1) { S.castPower = 1; S.castDir = -1; }
    if (S.castPower <= 0) { S.castPower = 0; S.castDir = 1; }
    const released = !input.mouseDown && !input.keys[' '];
    if (released && (input.clicks.length > 0 || S.castPower > 0.05)) {
      // Lepas tombol: lempar. Perlu sedikit daya agar tidak langsung batal.
      if (S.castPower > 0.05) doCast();
      else { S.phase = 'idle'; }
    }
  }

  // Ikan
  if (S.screen === 'play' && S.phase !== 'shop' && S.phase !== 'log' && S.phase !== 'caught') {
    ensureFish(rng);
  }
  const fightEvent = updateFish(dt, rng);
  if (fightEvent === 'caught') finishCatch();
  else if (fightEvent === 'snap') loseFish('snap');
  else if (fightEvent === 'escape') loseFish('escape');

  // Menggulung
  S.reeling = S.phase === 'hooked' && (input.mouseDown || !!input.keys[' ']);
  if (S.phase === 'hooked' && S.reeling && Math.random() < dt * 8) sfx.reel();

  // Suara gigitan kecil
  if (S.biteStage === 1 && Math.random() < dt * 1.2) sfx.nibble();

  endFrame();
}

function render() {
  ctx.save();
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8);
  }
  drawWorld(ctx);
  if (S.screen === 'title') {
    drawTitle(ctx);
  } else if (S.screen === 'play') {
    drawSpotBar(ctx);
    drawHUD(ctx);
    if (S.phase === 'casting') drawCastMeter(ctx);
    if (S.phase === 'hooked') drawFightMeters(ctx);
    if (S.phase === 'caught') drawCaughtCard(ctx);
    if (S.phase === 'shop') drawShop(ctx);
    if (S.phase === 'log') drawLog(ctx);
  } else if (S.screen === 'dayend') {
    drawHUD(ctx);
    drawDayEnd(ctx);
  }
  ctx.restore();
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
