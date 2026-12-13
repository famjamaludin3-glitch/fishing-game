// state.js — status permainan yang dipakai bersama semua modul.
import { DAY_LENGTH, questPool, SPOTS, RODS, REELS, BAITS } from './data.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 300;

export function freshState() {
  return {
    screen: 'title', // title | play | dayend
    phase: 'idle', // idle | casting | waiting | hooked | caught | shop | log
    day: 1,
    dayTime: 0, // detik dalam hari (0..DAY_LENGTH)
    coins: 0,
    totalValue: 0, // nilai tangkapan hari ini
    catchesToday: 0,
    catchesTotal: 0,
    bestKg: 0,
    bestName: '',
    spotId: 'kolam',
    rodId: 'bambu',
    reelId: 'kayu',
    baitId: 'cacing',
    ownedRods: ['bambu'],
    ownedReels: ['kayu'],
    ownedBaits: ['cacing'],
    ownedSpots: ['kolam'],
    log: [], // {name, kg, value, rarity, spot, phase}
    album: {}, // speciesId -> {count, bestKg}
    quests: questPool(1).map((q) => ({ ...q, progress: 0, done: false, paid: false })),
    questSpots: new Set(),
    castPower: 0,
    castDir: 1,
    bobber: null, // {x, y, depth}
    fish: [], // ikan yang berenang di air
    hooked: null, // ikan yang sedang ditarik
    tension: 0.3,
    distance: 1.0, // 1 = jauh, 0 = tertangkap
    reeling: false,
    strikeWindow: 0,
    biteStage: 0, // 0 none, 1 nibble, 2 bite
    biteTimer: 0,
    caughtFish: null,
    particles: [],
    ripples: [],
    clouds: [],
    birds: [],
    msg: '',
    msgTimer: 0,
    hover: null,
    shopTab: 'rod',
    time: 0,
    muted: false,
    daySummary: null,
    flash: 0,
    shake: 0,
  };
}

export const S = freshState();

export function phaseOf() {
  const t = S.dayTime;
  if (t < 60) return 'pagi';
  if (t < 120) return 'siang';
  if (t < 180) return 'senja';
  return 'malam';
}

export function phaseName() {
  return { pagi: 'Pagi', siang: 'Siang', senja: 'Senja', malam: 'Malam' }[phaseOf()];
}

export function spot() { return SPOTS.find((s) => s.id === S.spotId); }
export function rod() { return RODS.find((r) => r.id === S.rodId); }
export function reel() { return REELS.find((r) => r.id === S.reelId); }
export function bait() { return BAITS.find((b) => b.id === S.baitId); }

export function addCoins(n) { S.coins += n; }

export function logCatch(fish, kg, value) {
  const entry = { name: fish.name, kg, value, rarity: fish.rarity, spot: spot().name, phase: phaseName() };
  S.log.unshift(entry);
  if (S.log.length > 40) S.log.pop();
  const a = S.album[fish.id] || { count: 0, bestKg: 0 };
  a.count += 1;
  a.bestKg = Math.max(a.bestKg, kg);
  S.album[fish.id] = a;
  S.catchesToday += 1;
  S.catchesTotal += 1;
  S.totalValue += value;
  if (kg > S.bestKg) { S.bestKg = kg; S.bestName = fish.name; }
  S.questSpots.add(S.spotId);
  updateQuests(fish, kg, value);
}

function updateQuests(fish, kg, value) {
  for (const q of S.quests) {
    if (q.done) continue;
    if (q.kind === 'count') q.progress = S.catchesToday;
    else if (q.kind === 'value') q.progress = S.totalValue;
    else if (q.kind === 'rare' && fish.rarityTier >= 1) q.progress += 1;
    else if (q.kind === 'weight' && kg >= q.target) q.progress = 1;
    else if (q.kind === 'spots') q.progress = S.questSpots.size;
    if (q.progress >= q.target) {
      q.done = true;
      q.progress = q.target;
      S.coins += q.reward;
    }
  }
}

export function startDay(day) {
  S.day = day;
  S.dayTime = 0;
  S.totalValue = 0;
  S.catchesToday = 0;
  S.log = [];
  S.quests = questPool(day).map((q) => ({ ...q, progress: 0, done: false, paid: false }));
  S.questSpots = new Set();
  S.phase = 'idle';
  S.bobber = null;
  S.hooked = null;
  S.fish = [];
  S.caughtFish = null;
}

export function showMsg(text, dur) {
  S.msg = text;
  S.msgTimer = dur || 2.2;
}
