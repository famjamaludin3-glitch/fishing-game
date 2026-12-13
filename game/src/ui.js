// ui.js — layar judul, kartu tangkapan, toko, catatan/album, ringkasan hari, pilih spot.
import { S, W, H, spot, rod, reel, bait, addCoins, showMsg } from './state.js';
import { SPECIES, SPOTS, RODS, REELS, BAITS, RARITY_COLORS } from './data.js';
import { clickedIn, hoverIn } from './input.js';
import { sfx } from './audio.js';
import { drawButton } from './render.js';

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8,20,34,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 18, y + 32);
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(6,14,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TELUK SENJA', W / 2, 190);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffd34d';
  ctx.fillText('Memancinglah dari pagi sampai malam — kumpulkan koin, beli joran,', W / 2, 232);
  ctx.fillText('dan tangkap Marlin Senja yang legendaris.', W / 2, 262);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#cfe3f5';
  ctx.fillText('14 spesies ikan  •  4 spot  •  4 joran  •  3 gulungan  •  4 umpan  •  misi harian', W / 2, 300);
  ctx.fillText('Klik atau tekan Spasi untuk mulai memancing', W / 2, 340);
  drawButton(ctx, W / 2 - 110, 380, 220, 52, 'MULAI MEMANCING', '#2e8b57');
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#9fb8cc';
  ctx.fillText('Spasi / klik: lempar & gulung  •  S: toko  •  L: catatan  •  1-4: pindah spot', W / 2, 470);
  ctx.textAlign = 'left';
}

export function drawCaughtCard(ctx) {
  const f = S.caughtFish;
  if (!f) return;
  const w = 460, h = 250, x = (W - w) / 2, y = 150;
  panel(ctx, x, y, w, h, 'TANGKAPAN!');
  ctx.fillStyle = RARITY_COLORS[f.rarityTier];
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.name, W / 2, y + 84);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText(`${f.rarity}  •  ${f.kg} kg  •  ${spot().name}`, W / 2, y + 114);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#cfe3f5';
  ctx.fillText(f.desc, W / 2, y + 142);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`+${f.value} koin`, W / 2, y + 178);
  drawButton(ctx, W / 2 - 80, y + 196, 160, 36, 'LANJUT', '#2e8b57');
  ctx.textAlign = 'left';
}

export function drawShop(ctx) {
  const w = 900, h = 560, x = (W - w) / 2, y = 70;
  panel(ctx, x, y, w, h, `TOKO PANCING — Koin: ${S.coins}`);
  const tabs = [['rod', 'Joran'], ['reel', 'Gulungan'], ['bait', 'Umpan'], ['spot', 'Spot']];
  tabs.forEach((t, i) => {
    const bx = x + 18 + i * 110;
    const active = S.shopTab === t[0];
    ctx.fillStyle = active ? '#ffd34d' : '#2a4a66';
    ctx.fillRect(bx, y + 44, 100, 30);
    ctx.fillStyle = active ? '#111' : '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t[1], bx + 50, y + 64);
  });
  ctx.textAlign = 'left';
  const items = S.shopTab === 'rod' ? RODS : S.shopTab === 'reel' ? REELS : S.shopTab === 'bait' ? BAITS : SPOTS;
  const owned = S.shopTab === 'rod' ? S.ownedRods : S.shopTab === 'reel' ? S.ownedReels : S.shopTab === 'bait' ? S.ownedBaits : S.ownedSpots;
  const current = S.shopTab === 'rod' ? S.rodId : S.shopTab === 'reel' ? S.reelId : S.shopTab === 'bait' ? S.baitId : S.spotId;
  items.forEach((it, i) => {
    const iy = y + 92 + i * 96;
    const isOwned = owned.includes(it.id);
    const isCurrent = current === it.id;
    ctx.fillStyle = isCurrent ? 'rgba(255,211,77,0.18)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x + 18, iy, w - 36, 84);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(it.name + (isCurrent ? '  ★ dipakai' : ''), x + 34, iy + 26);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#cfe3f5';
    ctx.fillText(it.desc, x + 34, iy + 50);
    if (S.shopTab === 'rod') ctx.fillText(`Lemparan ×${it.cast}  •  Kekuatan tali ×${it.line}`, x + 34, iy + 70);
    if (S.shopTab === 'reel') ctx.fillText(`Gulungan ×${it.reel}  •  Kontrol ×${it.control}`, x + 34, iy + 70);
    if (S.shopTab === 'bait') ctx.fillText(`Daya tarik ×${it.attract}  •  Ikan langka +${Math.round(it.rare * 100)}%`, x + 34, iy + 70);
    if (S.shopTab === 'spot') ctx.fillText(`Kedalaman ${it.depth} m  •  Arus ${it.current}`, x + 34, iy + 70);
    const btnX = x + w - 170;
    if (isOwned && !isCurrent) drawButton(ctx, btnX, iy + 24, 130, 34, 'PAKAI', '#3a6ea5');
    else if (isOwned) { ctx.fillStyle = '#7ed67e'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('DIPAKAI', btnX + 20, iy + 46); }
    else drawButton(ctx, btnX, iy + 24, 130, 34, `BELI ${it.cost} 🪙`, S.coins >= it.cost ? '#2e8b57' : '#666');
  });
  drawButton(ctx, x + w - 130, y + h - 46, 112, 32, 'TUTUP [Esc]', '#555');
  return { x, y, w, h, items, owned, current };
}

export function drawLog(ctx) {
  const w = 900, h = 560, x = (W - w) / 2, y = 70;
  panel(ctx, x, y, w, h, `CATATAN HARI ${S.day} — Total hari ini: ${S.totalValue} koin`);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffd34d';
  ctx.fillText('TANGKAPAN HARI INI', x + 18, y + 64);
  ctx.font = '14px sans-serif';
  if (S.log.length === 0) {
    ctx.fillStyle = '#cfe3f5';
    ctx.fillText('Belum ada tangkapan hari ini. Lempar pancingmu!', x + 18, y + 92);
  } else {
    S.log.slice(0, 8).forEach((e, i) => {
      ctx.fillStyle = '#fff';
      ctx.fillText(`${i + 1}. ${e.name} — ${e.kg} kg — ${e.rarity} — ${e.spot} (${e.phase})`, x + 18, y + 92 + i * 24);
      ctx.fillStyle = '#ffd34d';
      ctx.fillText(`+${e.value}`, x + w - 90, y + 92 + i * 24);
    });
  }
  const ay = y + 300;
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('ALBUM IKAN (14 spesies)', x + 18, ay);
  ctx.font = '13px sans-serif';
  SPECIES.forEach((sp, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const ax = x + 18 + col * 440, ayy = ay + 24 + row * 26;
    const a = S.album[sp.id];
    ctx.fillStyle = RARITY_COLORS[sp.rarityTier];
    ctx.fillText(a ? '●' : '○', ax, ayy);
    ctx.fillStyle = a ? '#fff' : '#7a8a99';
    ctx.fillText(`${sp.name} — ${sp.rarity}${a ? `  •  ${a.count}x  •  terbaik ${a.bestKg} kg` : '  •  belum tertangkap'}`, ax + 18, ayy);
  });
  drawButton(ctx, x + w - 130, y + h - 46, 112, 32, 'TUTUP [Esc]', '#555');
}

export function drawDayEnd(ctx) {
  const d = S.daySummary;
  if (!d) return;
  const w = 520, h = 330, x = (W - w) / 2, y = 150;
  panel(ctx, x, y, w, h, `HARI ${d.day} SELESAI`);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText(`Tangkapan: ${d.catches} ekor`, x + 30, y + 70);
  ctx.fillText(`Nilai hari ini: ${d.value} koin`, x + 30, y + 100);
  ctx.fillText(`Tangkapan terbesar: ${d.bestName || '-'} ${d.bestKg > 0 ? d.bestKg + ' kg' : ''}`, x + 30, y + 130);
  ctx.fillText(`Misi selesai: ${d.questsDone} dari ${d.questsTotal}`, x + 30, y + 160);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Total koin: ${d.coins}`, x + 30, y + 198);
  drawButton(ctx, x + w / 2 - 110, y + 236, 220, 44, 'LANJUT KE HARI BERIKUTNYA', '#2e8b57');
}

export function drawSpotBar(ctx) {
  // Bar pilih spot di bawah HUD (klik 1-4 juga bisa)
  const y = 52;
  SPOTS.forEach((sp, i) => {
    const bx = 360 + i * 150;
    const locked = !S.ownedSpots.includes(sp.id);
    const active = S.spotId === sp.id;
    ctx.fillStyle = active ? '#ffd34d' : locked ? '#333' : '#2a4a66';
    ctx.fillRect(bx, y, 140, 26);
    ctx.fillStyle = active ? '#111' : locked ? '#888' : '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1}. ${sp.name}${locked ? ` (${sp.cost}🪙)` : ''}`, bx + 70, y + 18);
  });
  ctx.textAlign = 'left';
}

// Menangani klik pada UI; true bila klik dipakai UI (bukan lempar).
export function handleUIClick() {
  // Tombol HUD
  if (clickedIn(1000, 8, 82, 30)) { S.phase = S.phase === 'shop' ? 'idle' : 'shop'; S.shopTab = 'rod'; return true; }
  if (clickedIn(1090, 8, 96, 30)) { S.phase = S.phase === 'log' ? 'idle' : 'log'; return true; }
  if (clickedIn(1194, 8, 72, 30)) { S.muted = !S.muted; return true; }
  if (S.screen === 'title') {
    if (clickedIn(W / 2 - 110, 380, 220, 52)) { S.screen = 'play'; return true; }
    return true; // klik lain di judul tidak melempar
  }
  if (S.phase === 'caught') {
    if (clickedIn(W / 2 - 80, 346, 160, 36)) { S.phase = 'idle'; S.caughtFish = null; return true; }
    return true;
  }
  if (S.screen === 'dayend') {
    if (clickedIn(W / 2 - 110, 386, 220, 44)) {
      S.screen = 'play';
      S.daySummary = null;
      return true;
    }
    return true;
  }
  if (S.phase === 'shop') {
    const tabs = ['rod', 'reel', 'bait', 'spot'];
    tabs.forEach((t, i) => {
      if (clickedIn(208 + i * 110, 114, 100, 30)) { S.shopTab = t; }
    });
    if (clickedIn(190 + 900 - 130, 70 + 560 - 46, 112, 32)) { S.phase = 'idle'; return true; }
    // Item toko
    const items = S.shopTab === 'rod' ? RODS : S.shopTab === 'reel' ? REELS : S.shopTab === 'bait' ? BAITS : SPOTS;
    const owned = S.shopTab === 'rod' ? S.ownedRods : S.shopTab === 'reel' ? S.ownedReels : S.shopTab === 'bait' ? S.ownedBaits : S.ownedSpots;
    const key = S.shopTab === 'rod' ? 'rodId' : S.shopTab === 'reel' ? 'reelId' : S.shopTab === 'bait' ? 'baitId' : 'spotId';
    items.forEach((it, i) => {
      const iy = 70 + 92 + i * 96;
      if (clickedIn(190 + 900 - 170, iy + 24, 130, 34)) {
        if (owned.includes(it.id)) {
          S[key] = it.id;
          if (S.shopTab === 'spot') { S.fish = []; S.bobber = null; S.phase = 'idle'; }
          sfx.buy();
        } else if (S.coins >= it.cost) {
          S.coins -= it.cost;
          owned.push(it.id);
          S[key] = it.id;
          if (S.shopTab === 'spot') { S.fish = []; S.bobber = null; S.phase = 'idle'; }
          sfx.buy();
          showMsg(`${it.name} dibeli!`);
        } else {
          sfx.error();
          showMsg('Koin tidak cukup!');
        }
      }
    });
    return true;
  }
  if (S.phase === 'log') {
    if (clickedIn(190 + 900 - 130, 70 + 560 - 46, 112, 32)) { S.phase = 'idle'; return true; }
    return true;
  }
  // Bar spot
  for (let i = 0; i < SPOTS.length; i++) {
    if (clickedIn(360 + i * 150, 52, 140, 26)) {
      const sp = SPOTS[i];
      if (S.ownedSpots.includes(sp.id)) {
        S.spotId = sp.id; S.fish = []; S.bobber = null; S.phase = 'idle';
        showMsg(`Pindah ke ${sp.name}`);
      } else if (S.coins >= sp.cost) {
        S.coins -= sp.cost;
        S.ownedSpots.push(sp.id);
        S.spotId = sp.id; S.fish = []; S.bobber = null; S.phase = 'idle';
        sfx.buy();
        showMsg(`${sp.name} dibuka!`);
      } else {
        sfx.error();
        showMsg(`${sp.name} butuh ${sp.cost} koin — buka lewat Toko.`);
      }
      return true;
    }
  }
  return false;
}
