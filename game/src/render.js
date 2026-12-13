// render.js — menggambar langit, air, dermaga, pemancing, ikan, tali, dan HUD.
import { S, W, H, WATER_Y, phaseOf, phaseName, spot, rod, reel, bait } from './state.js';
import { PHASES, RARITY_COLORS } from './data.js';

export function phaseColors() {
  return PHASES.find((p) => p.id === phaseOf());
}

function skyGradient(ctx) {
  const p = phaseColors();
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyBot);
  return g;
}

function waterGradient(ctx) {
  const night = phaseOf() === 'malam';
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, night ? '#16324a' : '#2e7f9e');
  g.addColorStop(0.4, night ? '#0f2740' : '#1f6a8a');
  g.addColorStop(1, night ? '#081a2e' : '#124a68');
  return g;
}

export function drawWorld(ctx) {
  const t = S.time;
  // Langit
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, W, WATER_Y);
  const ph = phaseOf();
  // Matahari / bulan
  const p = phaseColors();
  if (ph !== 'malam') {
    const sx = 980, sy = 70 + p.sun * 90;
    const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 90);
    glow.addColorStop(0, 'rgba(255,240,180,0.9)');
    glow.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 90, sy - 90, 180, 180);
    ctx.fillStyle = ph === 'senja' ? '#ff9a3c' : '#ffe98a';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8eef7';
    ctx.beginPath(); ctx.arc(980, 80, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8d4e8';
    ctx.beginPath(); ctx.arc(970, 72, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(990, 88, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 240;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  // Awan
  ctx.fillStyle = ph === 'malam' ? 'rgba(120,140,180,0.35)' : 'rgba(255,255,255,0.85)';
  for (const c of S.clouds) {
    const cx = ((c.x + t * c.speed) % (W + 260)) - 130;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, c.y + 4, 36, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34, c.y + 5, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Burung
  ctx.strokeStyle = 'rgba(40,40,60,0.7)';
  ctx.lineWidth = 2;
  for (const b of S.birds) {
    const bx = ((b.x + t * b.speed) % (W + 100)) - 50;
    const flap = Math.sin(t * 6 + b.seed) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 10, b.y + flap);
    ctx.quadraticCurveTo(bx, b.y - 4 - flap, bx + 10, b.y + flap);
    ctx.stroke();
  }
  // Pegunungan / pepohonan di seberang (siluet)
  ctx.fillStyle = ph === 'malam' ? '#0e2238' : ph === 'senja' ? '#5a4a72' : '#4a7a5c';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 250); ctx.lineTo(180, 210); ctx.lineTo(340, 252); ctx.lineTo(520, 205);
  ctx.lineTo(700, 250); ctx.lineTo(900, 215); ctx.lineTo(1080, 252); ctx.lineTo(W, 225);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath(); ctx.fill();

  // Air
  ctx.fillStyle = waterGradient(ctx);
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sinar cahaya di bawah air
  ctx.save();
  ctx.globalAlpha = ph === 'malam' ? 0.05 : 0.12;
  ctx.fillStyle = '#bfeaff';
  for (let i = 0; i < 6; i++) {
    const lx = 200 + i * 180 + Math.sin(t * 0.4 + i) * 30;
    ctx.beginPath();
    ctx.moveTo(lx, WATER_Y); ctx.lineTo(lx + 60, WATER_Y);
    ctx.lineTo(lx + 130, H); ctx.lineTo(lx + 30, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Gelembung dan tanaman air
  ctx.strokeStyle = 'rgba(120,200,140,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const px = 420 + i * 110 + Math.sin(i * 7) * 20;
    const sway = Math.sin(t * 1.2 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(px, H);
    ctx.quadraticCurveTo(px + sway, H - 60, px + sway * 1.6, H - 100 - (i % 3) * 18);
    ctx.stroke();
  }
  // Permukaan air: garis gelombang
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const y = WATER_Y + Math.sin(x * 0.02 + t * 1.6) * 3 + Math.sin(x * 0.05 - t * 1.1) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Riak
  for (const r of S.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - r.age / r.life)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.age * 40, r.age * 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Ikan yang berenang
  for (const f of S.fish) {
    if (f.state === 'hooked') continue;
    drawFish(ctx, f, false);
  }
  // Dermaga kayu
  drawDock(ctx);
  // Pemancing + joran
  drawAngler(ctx);
  // Pelampung dan tali
  drawLineAndBobber(ctx);
  // Ikan yang sedang ditarik (di atas air sebagian)
  for (const f of S.fish) {
    if (f.state === 'hooked') drawFish(ctx, f, true);
  }
  // Partikel
  drawParticles(ctx);
  // Kilat saat gigitan
  if (S.flash > 0) {
    ctx.fillStyle = `rgba(255,255,200,${S.flash * 0.25})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawDock(ctx) {
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(0, 282, 320, 14);
  ctx.fillStyle = '#8a5f38';
  for (let x = 0; x < 320; x += 40) ctx.fillRect(x, 282, 36, 14);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(20, 296, 10, 40);
  ctx.fillRect(290, 296, 10, 40);
  ctx.fillRect(150, 296, 10, 30);
  // Ember dan kotak umpan
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(52, 262, 26, 20);
  ctx.fillStyle = '#7f8c8d';
  ctx.fillRect(92, 268, 34, 14);
}

function drawAngler(ctx) {
  const x = 205, y = 282;
  const bent = S.phase === 'hooked' ? 0.5 : 0;
  // Kaki
  ctx.strokeStyle = '#3a2e22';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x - 8, y); ctx.moveTo(x, y - 34); ctx.lineTo(x + 9, y); ctx.stroke();
  // Badan
  ctx.strokeStyle = '#2e6b4f';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 2, y - 66); ctx.stroke();
  // Kepala + topi
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x + 4, y - 76, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(x + 4, y - 80, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 10, y - 81, 28, 3);
  // Lengan ke joran
  ctx.strokeStyle = '#2e6b4f';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 2, y - 60); ctx.lineTo(x + 34, y - 84 + bent * 10); ctx.stroke();
  // Joran
  const tipX = x + 34 + 120, tipY = y - 84 + bent * 10 - 46 + bent * 26;
  const gripX = x + 34, gripY = y - 84 + bent * 10;
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(gripX, gripY); ctx.lineTo(tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#8a5f38';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gripX, gripY); ctx.lineTo(tipX, tipY); ctx.stroke();
  S.rodTip = { x: tipX, y: tipY };
}

function drawLineAndBobber(ctx) {
  const tip = S.rodTip || { x: 360, y: 150 };
  if (S.phase === 'casting') {
    // Tali terayun saat lempar
    ctx.strokeStyle = 'rgba(230,230,230,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 120, tip.y + 60, tip.x + 200 + S.castPower * 120, tip.y + 90);
    ctx.stroke();
    return;
  }
  if (S.bobber && (S.phase === 'waiting')) {
    const b = S.bobber;
    ctx.strokeStyle = 'rgba(235,235,235,0.95)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = 26 + Math.sin(S.time * 2) * 3;
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
    ctx.stroke();
    // Pelampung
    const dip = S.biteStage === 1 ? 4 : S.biteStage === 2 ? 8 : 0;
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.arc(b.x, b.y - 2 + dip, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x - 7, b.y - 6 + dip, 14, 4);
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(b.x - 1, b.y - 12 + dip, 2, 6);
    // Tanda seru saat gigitan besar
    if (S.biteStage === 2) {
      ctx.fillStyle = '#ffe14d';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', b.x, b.y - 46);
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y - 58, 26 + Math.sin(S.time * 10) * 3, 0, Math.PI * 2); ctx.stroke();
    }
    return;
  }
  if (S.phase === 'hooked' && S.hooked) {
    const f = S.hooked;
    const tension = S.tension;
    ctx.strokeStyle = tension > 0.8 ? '#ff6a5a' : 'rgba(235,235,235,0.95)';
    ctx.lineWidth = tension > 0.8 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(4, 30 - tension * 26);
    ctx.quadraticCurveTo((tip.x + f.x) / 2, Math.max(tip.y, f.y) + sag, f.x, f.y - 4);
    ctx.stroke();
  }
}

export function drawFish(ctx, f, hooked) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const wag = Math.sin(f.wiggle * (hooked ? 3 : 1.4)) * 0.35;
  ctx.scale(f.dir, 1);
  ctx.rotate(wag * 0.3);
  const s = f.size / 22;
  ctx.globalAlpha = hooked ? 1 : 0.85;
  // Ekor
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.moveTo(-14 * s, 0);
  ctx.lineTo(-26 * s, -10 * s + wag * 8);
  ctx.lineTo(-26 * s, 10 * s - wag * 8);
  ctx.closePath(); ctx.fill();
  // Badan
  ctx.beginPath();
  ctx.ellipse(0, 0, 20 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Perut
  ctx.fillStyle = f.belly;
  ctx.beginPath();
  ctx.ellipse(2 * s, 4 * s, 14 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sirip punggung
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.moveTo(-4 * s, -9 * s);
  ctx.lineTo(4 * s, -9 * s);
  ctx.lineTo(0, -16 * s);
  ctx.closePath(); ctx.fill();
  // Mata
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(11 * s, -3 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(12 * s, -4 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  // Kumis untuk lele
  if (f.id === 'lele') {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(18 * s, 2 * s); ctx.quadraticCurveTo(28 * s, 6 * s, 30 * s, 12 * s); ctx.stroke();
  }
  // Paruh untuk marlin
  if (f.id === 'marlin') {
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.moveTo(18 * s, -1 * s); ctx.lineTo(36 * s, 0); ctx.lineTo(18 * s, 2 * s); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Nama spesies saat hooked
  if (hooked) {
    ctx.fillStyle = 'rgba(10,20,30,0.75)';
    const label = `${f.name} — ${f.kg} kg`;
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillRect(f.x - w / 2, f.y - 52, w, 24);
    ctx.fillStyle = RARITY_COLORS[f.rarityTier];
    ctx.textAlign = 'center';
    ctx.fillText(label, f.x, f.y - 35);
  }
}

function drawParticles(ctx) {
  for (const p of S.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function addSplash(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: (Math.random() - 0.5) * 160,
      vy: -40 - Math.random() * 160,
      r: 2 + Math.random() * 3,
      color: color || '#cfeeff',
      age: 0,
      life: 0.5 + Math.random() * 0.4,
    });
  }
}

export function addRipple(x, y) {
  S.ripples.push({ x, y, age: 0, life: 1.2 });
}

export function drawHUD(ctx) {
  // Bar atas
  ctx.fillStyle = 'rgba(8,18,30,0.72)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Hari ${S.day}`, 14, 30);
  ctx.font = '15px sans-serif';
  ctx.fillText(`${phaseName()}  ${Math.floor(S.dayTime)}s`, 92, 30);
  // Progress hari
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(210, 16, 130, 12);
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(210, 16, 130 * (S.dayTime / 240), 12);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`🪙 ${S.coins}`, 360, 30);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText(`🎣 ${S.catchesToday} tangkapan`, 470, 30);
  ctx.fillText(`Hari ini: ${S.totalValue} koin`, 620, 30);
  if (S.bestKg > 0) ctx.fillText(`Terbesar: ${S.bestName} ${S.bestKg} kg`, 800, 30);
  // Tombol
  drawButton(ctx, 1000, 8, 82, 30, 'TOKO [S]', '#2e8b57');
  drawButton(ctx, 1090, 8, 96, 30, 'CATATAN [L]', '#3a6ea5');
  drawButton(ctx, 1194, 8, 72, 30, S.muted ? 'BISU' : 'SUARA', '#555');
  // Misi hari ini
  ctx.fillStyle = 'rgba(8,18,30,0.55)';
  ctx.fillRect(14, 56, 250, 22 + S.quests.length * 20);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MISI HARI INI', 22, 72);
  ctx.font = '12px sans-serif';
  S.quests.forEach((q, i) => {
    ctx.fillStyle = q.done ? '#7ed67e' : '#fff';
    ctx.fillText(`${q.done ? '✓' : '•'} ${q.text} (${q.progress}/${q.target}) +${q.reward}`, 22, 92 + i * 20);
  });
  // Info peralatan kiri bawah
  ctx.fillStyle = 'rgba(8,18,30,0.55)';
  ctx.fillRect(14, H - 66, 330, 52);
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(`📍 ${spot().name}   🎣 ${rod().name}`, 22, H - 44);
  ctx.fillText(`🌀 ${reel().name}   🪱 ${bait().name}`, 22, H - 24);
  ctx.fillStyle = '#9fc3e8';
  ctx.font = '12px sans-serif';
  ctx.fillText('Klik air / Spasi: lempar • Tahan: gulung • 1-4: pindah spot', 360, H - 24);
  // Pesan
  if (S.msgTimer > 0) {
    ctx.fillStyle = 'rgba(8,18,30,0.8)';
    const w = ctx.measureText(S.msg).width + 28;
    ctx.fillRect((W - w) / 2, 60, w, 30);
    ctx.fillStyle = '#ffe14d';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(S.msg, W / 2, 80);
    ctx.textAlign = 'left';
  }
}

export function drawButton(ctx, x, y, w, h, label, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 20);
  ctx.textAlign = 'left';
}

// Meter kekuatan lemparan
export function drawCastMeter(ctx) {
  const x = 330, y = 150, w = 26, h = 170;
  ctx.fillStyle = 'rgba(8,18,30,0.7)';
  ctx.fillRect(x - 8, y - 26, w + 16, h + 40);
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(0, y + h, 0, y);
  g.addColorStop(0, '#7ed67e'); g.addColorStop(0.6, '#ffd34d'); g.addColorStop(1, '#ff5a5a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y + h * (1 - S.castPower), w, h * S.castPower);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LEMPAR', x + w / 2, y - 10);
  ctx.font = '12px sans-serif';
  ctx.fillText(`${Math.round(S.castPower * 100)}%`, x + w / 2, y + h + 16);
  ctx.textAlign = 'left';
}

// Meter tension saat bertarung
export function drawFightMeters(ctx) {
  const w = 420, x = (W - w) / 2, y = H - 96;
  ctx.fillStyle = 'rgba(8,18,30,0.75)';
  ctx.fillRect(x - 14, y - 26, w + 28, 84);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TAHAN TOMBOL UNTUK MENGGULUNG — LEPAS SAAT TENSION MERAH!', x + w / 2, y - 8);
  // Tension
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y + 2, w, 16);
  const tg = ctx.createLinearGradient(x, 0, x + w, 0);
  tg.addColorStop(0, '#7ed67e'); tg.addColorStop(0.65, '#ffd34d'); tg.addColorStop(0.85, '#ff8a3c'); tg.addColorStop(1, '#ff3b30');
  ctx.fillStyle = tg;
  ctx.fillRect(x, y + 2, w * Math.min(1, S.tension), 16);
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.fillText('TENSION TALI', x + w / 2, y + 14);
  // Jarak
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y + 26, w, 14);
  ctx.fillStyle = '#4db2ff';
  ctx.fillRect(x, y + 26, w * (1 - S.distance), 14);
  ctx.fillStyle = '#fff';
  ctx.fillText('JARAK IKAN', x + w / 2, y + 37);
  ctx.textAlign = 'left';
}
