// data.js — semua data konten game: spesies ikan, spot, peralatan, misi.
// Semua nama, angka dan deskripsi adalah karya orisinal untuk game ini.
export const SPECIES = [
  { id: 'mas', name: 'Ikan Mas', rarity: 'Biasa', rarityTier: 0, color: '#e8a13c', belly: '#f6d68a', value: 8, minKg: 0.3, maxKg: 1.8, depth: [0.2, 0.6], fight: 1.0, spots: ['kolam', 'danau'], phases: ['pagi', 'siang', 'senja'], bait: ['cacing', 'pelet'], desc: 'Si kuning kalem penghuni kolam.' },
  { id: 'nila', name: 'Ikan Nila', rarity: 'Biasa', rarityTier: 0, color: '#7d8a99', belly: '#c8d2dc', value: 10, minKg: 0.4, maxKg: 2.2, depth: [0.2, 0.7], fight: 1.1, spots: ['kolam', 'sungai'], phases: ['pagi', 'siang', 'senja', 'malam'], bait: ['cacing', 'udang'], desc: 'Rajin makan, gampang diajak.' },
  { id: 'mujair', name: 'Ikan Mujair', rarity: 'Biasa', rarityTier: 0, color: '#5b7d6a', belly: '#a9c6b4', value: 9, minKg: 0.3, maxKg: 1.5, depth: [0.1, 0.5], fight: 0.9, spots: ['kolam', 'sungai'], phases: ['siang', 'senja'], bait: ['cacing'], desc: 'Kecil tapi berani.' },
  { id: 'lele', name: 'Lele Kumis', rarity: 'Biasa', rarityTier: 0, color: '#4a4a52', belly: '#8f8f9a', value: 12, minKg: 0.5, maxKg: 3.0, depth: [0.5, 0.9], fight: 1.3, spots: ['kolam', 'sungai', 'danau'], phases: ['malam', 'senja'], bait: ['cacing', 'udang'], desc: 'Pemburu malam berkumis panjang.' },
  { id: 'gabus', name: 'Ikan Gabus', rarity: 'Jarang', rarityTier: 1, color: '#6b5b3e', belly: '#c9b98a', value: 18, minKg: 0.6, maxKg: 3.5, depth: [0.3, 0.8], fight: 1.6, spots: ['sungai', 'danau'], phases: ['pagi', 'senja'], bait: ['udang', 'kilat'], desc: 'Penyergap dari balik eceng.' },
  { id: 'patin', name: 'Ikan Patin', rarity: 'Jarang', rarityTier: 1, color: '#9aa5ad', belly: '#e3e8ec', value: 22, minKg: 0.8, maxKg: 5.0, depth: [0.4, 0.9], fight: 1.7, spots: ['sungai'], phases: ['siang', 'senja', 'malam'], bait: ['udang', 'pelet'], desc: 'Perenang arus yang kuat.' },
  { id: 'gurame', name: 'Ikan Gurame', rarity: 'Jarang', rarityTier: 1, color: '#b08954', belly: '#e8cfa0', value: 25, minKg: 0.7, maxKg: 4.2, depth: [0.2, 0.6], fight: 1.4, spots: ['kolam', 'danau'], phases: ['pagi', 'siang'], bait: ['pelet', 'cacing'], desc: 'Si pipih mahal dari kolam tua.' },
  { id: 'belut', name: 'Belut Lumpur', rarity: 'Jarang', rarityTier: 1, color: '#3f5a3a', belly: '#9ab08a', value: 20, minKg: 0.4, maxKg: 2.0, depth: [0.7, 1.0], fight: 1.8, spots: ['sungai', 'danau'], phases: ['malam'], bait: ['cacing', 'udang'], desc: 'Licin, panjang, dan suka gelap.' },
  { id: 'arwana', name: 'Arwana Emas', rarity: 'Langka', rarityTier: 2, color: '#d4a017', belly: '#f2d06b', value: 80, minKg: 0.8, maxKg: 3.2, depth: [0.1, 0.4], fight: 2.2, spots: ['danau'], phases: ['pagi', 'senja'], bait: ['kilat', 'pelet'], desc: 'Naga kecil penjaga danau.' },
  { id: 'koi', name: 'Koi Senja', rarity: 'Langka', rarityTier: 2, color: '#e86a4a', belly: '#f6c9a8', value: 65, minKg: 0.5, maxKg: 2.4, depth: [0.1, 0.5], fight: 1.9, spots: ['kolam', 'danau'], phases: ['senja'], bait: ['pelet', 'kilat'], desc: 'Corak senja yang berenang.' },
  { id: 'toman', name: 'Ikan Toman', rarity: 'Langka', rarityTier: 2, color: '#2e4a3a', belly: '#7ba05b', value: 70, minKg: 1.0, maxKg: 6.5, depth: [0.3, 0.7], fight: 2.6, spots: ['sungai', 'danau'], phases: ['pagi', 'senja', 'malam'], bait: ['kilat', 'udang'], desc: 'Monster sungai bergigi tajam.' },
  { id: 'kakap', name: 'Kakap Merah', rarity: 'Langka', rarityTier: 2, color: '#c0392b', belly: '#f0a08a', value: 90, minKg: 1.2, maxKg: 7.0, depth: [0.4, 0.8], fight: 2.4, spots: ['laut'], phases: ['siang', 'senja'], bait: ['udang', 'kilat'], desc: 'Merah menyala dari karang.' },
  { id: 'tuna', name: 'Tuna Sirip Kuning', rarity: 'Epik', rarityTier: 3, color: '#2c4a6e', belly: '#d8e2ea', value: 150, minKg: 3.0, maxKg: 12.0, depth: [0.5, 1.0], fight: 3.2, spots: ['laut'], phases: ['pagi', 'siang'], bait: ['kilat', 'udang'], desc: 'Torpedo laut dalam.' },
  { id: 'marlin', name: 'Marlin Senja', rarity: 'Legendaris', rarityTier: 4, color: '#1f3a5f', belly: '#9fc3e8', value: 300, minKg: 8.0, maxKg: 25.0, depth: [0.6, 1.0], fight: 4.2, spots: ['laut'], phases: ['malam', 'senja'], bait: ['kilat'], desc: 'Raja teluk, hanya muncul saat senja dan malam.' },
];

export const SPOTS = [
  { id: 'kolam', name: 'Kolam Desa', cost: 0, depth: 3, current: 0.2, desc: 'Air tenang, ikan jinak. Cocok untuk pemula.', sky: 'village' },
  { id: 'sungai', name: 'Sungai Deras', cost: 80, depth: 5, current: 0.8, desc: 'Arus deras, ikan kuat. Umpan mudah hanyut.', sky: 'river' },
  { id: 'danau', name: 'Danau Senja', cost: 200, depth: 9, current: 0.3, desc: 'Air dalam dan sunyi. Rumah ikan langka.', sky: 'lake' },
  { id: 'laut', name: 'Laut Dalam', cost: 450, depth: 14, current: 0.5, desc: 'Ombak dan monster. Hanya untuk pemancing sejati.', sky: 'sea' },
];

export const RODS = [
  { id: 'bambu', name: 'Joran Bambu', cost: 0, cast: 1.0, line: 1.0, desc: 'Warisan kakek. Ringan, rapuh.' },
  { id: 'fiber', name: 'Joran Fiber', cost: 120, cast: 1.35, line: 1.6, desc: 'Lemparan lebih jauh, tali lebih kuat.' },
  { id: 'karbon', name: 'Joran Karbon', cost: 350, cast: 1.7, line: 2.4, desc: 'Ringan dan kaku, presisi tinggi.' },
  { id: 'titan', name: 'Joran Titan', cost: 900, cast: 2.1, line: 3.6, desc: 'Tak ada ikan yang bisa memutuskannya.' },
];

export const REELS = [
  { id: 'kayu', name: 'Gulungan Kayu', cost: 0, reel: 1.0, control: 1.0, desc: 'Berdecit, tapi setia.' },
  { id: 'baja', name: 'Gulungan Baja', cost: 150, reel: 1.4, control: 1.3, desc: 'Gulungan halus, tarikan mantap.' },
  { id: 'turbo', name: 'Gulungan Turbo', cost: 420, reel: 1.9, control: 1.7, desc: 'Menarik ikan seperti menarik napas.' },
];

export const BAITS = [
  { id: 'cacing', name: 'Cacing Tanah', cost: 0, attract: 1.0, rare: 0.0, desc: 'Umpan sejuta umat.' },
  { id: 'udang', name: 'Udang Segar', cost: 60, attract: 1.25, rare: 0.1, desc: 'Aroma laut memanggil ikan besar.' },
  { id: 'pelet', name: 'Pelet Wangi', cost: 100, attract: 1.2, rare: 0.35, desc: 'Wangi manis, ikan langka suka.' },
  { id: 'kilat', name: 'Umpan Kilat', cost: 200, attract: 1.5, rare: 0.6, desc: 'Berkilau seperti mangsa hidup.' },
];

export const PHASES = [
  { id: 'pagi', name: 'Pagi', start: 0, end: 60, skyTop: '#7fb2e0', skyMid: '#cfe8f5', skyBot: '#f6d9a0', sun: 0.25 },
  { id: 'siang', name: 'Siang', start: 60, end: 120, skyTop: '#3f8fd2', skyMid: '#8ec8ee', skyBot: '#dff3ff', sun: 0.7 },
  { id: 'senja', name: 'Senja', start: 120, end: 180, skyTop: '#5a4a8a', skyMid: '#e08a5a', skyBot: '#f7c873', sun: 0.9 },
  { id: 'malam', name: 'Malam', start: 180, end: 240, skyTop: '#0d1b33', skyMid: '#1c3358', skyBot: '#2e4a6e', sun: -1 },
];

export const DAY_LENGTH = 240; // detik per hari

export function speciesFor(spotId, phaseId) {
  return SPECIES.filter((s) => s.spots.includes(spotId) && s.phases.includes(phaseId));
}

export function questPool(day) {
  return [
    { id: 'q1', text: 'Tangkap 3 ekor ikan apa saja', target: 3, kind: 'count', reward: 40 },
    { id: 'q2', text: 'Dapatkan 150 koin dari tangkapan hari ini', target: 150, kind: 'value', reward: 50 },
    { id: 'q3', text: 'Tangkap 1 ikan Jarang atau lebih', target: 1, kind: 'rare', reward: 70 },
    { id: 'q4', text: 'Tangkap ikan seberat 3 kg atau lebih', target: 3, kind: 'weight', reward: 80 },
    { id: 'q5', text: 'Tangkap 2 ekor di spot yang berbeda', target: 2, kind: 'spots', reward: 60 },
    { id: 'q6', text: 'Tangkap 5 ekor ikan apa saja', target: 5, kind: 'count', reward: 60 },
  ].slice(0, 3 + (day % 2));
}

export const RARITY_COLORS = ['#b8c4cc', '#7ec850', '#e8a13c', '#c06ae8', '#ff5a5a'];
