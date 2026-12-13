// random.js — RNG dengan seed (mulberry32) agar tangkapan layar deterministik.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Memilih spesies dengan bobot: tier rendah lebih sering, umpan bagus menaikkan tier tinggi.
export function weightedSpecies(rng, list, rareBoost) {
  const weights = list.map((s) => {
    const base = [10, 5, 2.2, 1.0, 0.45][s.rarityTier] || 1;
    return base * (1 + rareBoost * s.rarityTier);
  });
  let total = 0;
  for (const w of weights) total += w;
  let roll = rng() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}
