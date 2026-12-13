// World art: dusk-to-dawn sky, market shore, lanterns, water, pier and the angler.
// One palette, layered silhouettes, value separation that survives grayscale.
import { PAL, SPOTS } from './data-species-spots-baits.js';
import { mulberry32 } from './seeded-rng.js';

export const VIEW = { w: 1280, h: 720, sceneW: 952, top: 84, bottom: 648, horizon: 336 };
const stars = (() => { const r = mulberry32(77); return Array.from({ length: 90 }, () => [r() * 952, 92 + r() * 210, 1 + r() * 2.2]); })();
const sparkles = (() => { const r = mulberry32(1234); return Array.from({ length: 130 }, () => [r() * 952, 350 + r() * 280, 6 + r() * 26, r() * 6.28]); })();

export function bobberY(castX) { return 438 + ((castX - 330) / 575) * 96; }

export function drawSkyAndWater(ctx, game, t) {
  const ph = game.phase;
  const sky = ctx.createLinearGradient(0, VIEW.top, 0, VIEW.horizon);
  sky.addColorStop(0, ph.skyTop); sky.addColorStop(0.62, ph.skyMid); sky.addColorStop(1, ph.skyBot);
  ctx.fillStyle = sky; ctx.fillRect(0, VIEW.top, VIEW.sceneW, VIEW.horizon - VIEW.top);
  if (ph.id === 'night') {
    ctx.fillStyle = '#ffffff';
    for (const [x, y, r] of stars) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2 + x); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // sun / moon with budgeted glow
  const sx = ph.id === 'night' ? 770 : 700;
  const glow = ctx.createRadialGradient(sx, ph.sunY, 8, sx, ph.sunY, 150);
  glow.addColorStop(0, 'rgba(255,214,140,0.55)'); glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 160, ph.sunY - 160, 320, 320);
  ctx.beginPath(); ctx.arc(sx, ph.sunY, ph.id === 'night' ? 34 : 44, 0, 6.29);
  ctx.fillStyle = ph.sun; ctx.fill();
  if (ph.id === 'night') { ctx.beginPath(); ctx.arc(sx + 16, ph.sunY - 8, 30, 0, 6.29); ctx.fillStyle = ph.skyMid; ctx.fill(); }
  drawMarketShore(ctx, t, ph);
  const water = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.bottom);
  water.addColorStop(0, ph.waterTop); water.addColorStop(1, ph.waterBot);
  ctx.fillStyle = water; ctx.fillRect(0, VIEW.horizon, VIEW.sceneW, VIEW.bottom - VIEW.horizon);
  // sun path + sparkles
  ctx.fillStyle = 'rgba(255,190,100,0.20)';
  ctx.beginPath();
  ctx.moveTo(sx - 26, VIEW.horizon); ctx.lineTo(sx + 26, VIEW.horizon);
  ctx.lineTo(sx + 95, VIEW.bottom); ctx.lineTo(sx - 95, VIEW.bottom); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round';
  for (const [x, y, len, phz] of sparkles) {
    const a = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.2 + phz));
    ctx.strokeStyle = 'rgba(190,240,255,' + a.toFixed(3) + ')';
    ctx.lineWidth = 3;
    const drift = Math.sin(t * 0.9 + phz) * 7;
    ctx.beginPath(); ctx.moveTo(x + drift, y); ctx.lineTo(x + drift + len, y); ctx.stroke();
  }
  // wave bands
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const y = 392 + i * 62;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.sceneW; x += 24) {
      const yy = y + Math.sin(x * 0.018 + t * 1.7 + i * 2) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawMarketShore(ctx, t, ph) {
  // far shore: market stalls + roofs, one dark value step
  ctx.fillStyle = '#1b1f4d';
  ctx.fillRect(0, VIEW.horizon - 16, VIEW.sceneW, 18);
  const stalls = [[330, 74, 54], [420, 96, 66], [540, 82, 58], [640, 104, 70], [770, 88, 60], [872, 76, 52]];
  for (const [x, w, h] of stalls) {
    ctx.fillStyle = '#23265c'; ctx.fillRect(x, VIEW.horizon - h, w, h);
    ctx.fillStyle = '#171c45';
    ctx.beginPath(); ctx.moveTo(x - 10, VIEW.horizon - h); ctx.lineTo(x + w / 2, VIEW.horizon - h - 30); ctx.lineTo(x + w + 10, VIEW.horizon - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,84,0.92)';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 10 + i * (w / 3), VIEW.horizon - h + 16, 13, 17);
  }
  // lantern strings across the shore
  ctx.strokeStyle = 'rgba(16,20,46,0.8)'; ctx.lineWidth = 3;
  for (const [x0, x1, sag] of [[300, 560, 34], [540, 800, 30], [780, 952, 26]]) {
    ctx.beginPath(); ctx.moveTo(x0, 238);
    ctx.quadraticCurveTo((x0 + x1) / 2, 238 + sag * 2, x1, 238); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const k = i / 8;
      const x = x0 + (x1 - x0) * k;
      const y = 238 + Math.sin(k * Math.PI) * sag + Math.sin(t * 2 + i * 1.7) * 2;
      const g = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 26);
      g.addColorStop(0, 'rgba(255,190,90,0.75)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 27, y - 19, 54, 54);
      ctx.fillStyle = i % 2 ? PAL.amber : PAL.coral;
      ctx.beginPath(); ctx.ellipse(x, y + 8, 8, 11, 0, 0, 6.29); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = PAL.ink; ctx.stroke();
    }
  }
}

export function drawSpotBuoys(ctx, game, t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  SPOTS.forEach((spot, i) => {
    const y = bobberY(spot.x) - 6 + Math.sin(t * 2.4 + i * 2) * 4;
    const active = game.spot === i;
    ctx.strokeStyle = active ? PAL.gold : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = active ? 5 : 3;
    ctx.beginPath(); ctx.ellipse(spot.x, y + 16, active ? 58 : 44, 13, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = active ? PAL.coral : '#8d97c9';
    ctx.beginPath(); ctx.moveTo(spot.x - 17, y + 12); ctx.lineTo(spot.x + 17, y + 12); ctx.lineTo(spot.x + 8, y - 20); ctx.lineTo(spot.x - 8, y - 20); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.stroke();
    ctx.fillStyle = PAL.paper; ctx.fillRect(spot.x - 13, y - 6, 26, 9);
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.lineWidth = 7; ctx.strokeStyle = PAL.ink;
    const label = spot.key + ' ' + spot.name.toUpperCase();
    const labelX = Math.max(196, Math.min(786, spot.x));
    ctx.strokeText(label, labelX, y - 48);
    ctx.fillStyle = active ? PAL.gold : PAL.muted;
    ctx.fillText(label, labelX, y - 48);
  });
}

export function drawPierAndAngler(ctx, game, t, rodBend) {
  // pier deck + pilings, foreground silhouette framing the left edge
  ctx.fillStyle = '#2a2140';
  ctx.fillRect(0, 492, 318, 22);
  ctx.fillStyle = '#3a2c52'; ctx.fillRect(0, 492, 318, 7);
  ctx.fillStyle = '#1d1730';
  for (const x of [26, 118, 214, 292]) ctx.fillRect(x, 514, 20, 134);
  ctx.strokeStyle = 'rgba(255,180,84,0.35)'; ctx.lineWidth = 3;
  for (let x = 8; x < 318; x += 42) { ctx.beginPath(); ctx.moveTo(x, 494); ctx.lineTo(x, 512); ctx.stroke(); }
  // crate + bucket + lantern post
  ctx.fillStyle = '#4a3560'; ctx.fillRect(34, 446, 58, 46);
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4; ctx.strokeRect(34, 446, 58, 46);
  ctx.fillStyle = PAL.teal; ctx.beginPath(); ctx.moveTo(104, 458); ctx.lineTo(142, 458); ctx.lineTo(136, 492); ctx.lineTo(110, 492); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(58, 492); ctx.lineTo(58, 356); ctx.lineTo(104, 356); ctx.stroke();
  const lg = ctx.createRadialGradient(104, 382, 4, 104, 382, 74);
  lg.addColorStop(0, 'rgba(255,190,90,0.8)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg; ctx.fillRect(28, 306, 152, 152);
  ctx.fillStyle = PAL.amber; ctx.beginPath(); ctx.ellipse(104, 382, 17, 23, 0, 0, 6.29); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.stroke();
  // the angler: big silhouette, amber scarf, wide hat
  const bob = Math.sin(t * 1.8) * 2.5;
  const lean = rodBend * 14;
  ctx.save(); ctx.translate(218 + lean * 0.4, 492 + bob);
  ctx.strokeStyle = PAL.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(-8, -96); ctx.lineTo(-26, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -96); ctx.lineTo(34, -6); ctx.stroke();
  ctx.fillStyle = '#252a63';
  ctx.beginPath();
  ctx.moveTo(-34, -196); ctx.quadraticCurveTo(4, -216, 38, -192);
  ctx.lineTo(30, -88); ctx.lineTo(-26, -88); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = PAL.ink; ctx.stroke();
  ctx.fillStyle = PAL.coral; // scarf, the warm signature
  ctx.beginPath(); ctx.moveTo(-24, -198); ctx.lineTo(34, -196); ctx.lineTo(26, -172); ctx.lineTo(-16, -174); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, -176); ctx.quadraticCurveTo(-52, -150 + Math.sin(t * 3) * 5, -62, -116); ctx.lineTo(-38, -108); ctx.quadraticCurveTo(-30, -146, -4, -168); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(6, -226, 27, 0, 6.29); ctx.fillStyle = '#f2c49b'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.amber; // wide market hat
  ctx.beginPath(); ctx.ellipse(6, -244, 56, 13, -0.06, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, -246); ctx.quadraticCurveTo(6, -282, 38, -246); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#252a63'; ctx.lineWidth = 19;
  ctx.beginPath(); ctx.moveTo(26, -182); ctx.quadraticCurveTo(74, -168, 104 + lean, -146); ctx.stroke();
  ctx.beginPath(); ctx.arc(106 + lean, -145, 11, 0, 6.29); ctx.fillStyle = '#f2c49b'; ctx.fill();
  ctx.restore();
  return { handX: 324 + lean * 1.4, handY: 347 + bob, tipX: 452 + lean * 2.2, tipY: 252 + rodBend * 66 };
}

export function drawRodAndLine(ctx, hand, endX, endY, tension01, t) {
  const midX = (hand.handX + hand.tipX) / 2;
  const midY = (hand.handY + hand.tipY) / 2 - 26 + tension01 * 30;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#171233'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(hand.handX - 34, hand.handY + 22);
  ctx.quadraticCurveTo(midX, midY, hand.tipX, hand.tipY); ctx.stroke();
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(hand.handX - 34, hand.handY + 19);
  ctx.quadraticCurveTo(midX, midY - 3, hand.tipX, hand.tipY - 2); ctx.stroke();
  // taut line: sag shrinks as tension rises; color warns near breaking
  const sag = (1 - tension01) * 54 + Math.sin(t * 7) * tension01 * 3;
  for (const [w, col] of [[9, PAL.ink], [tension01 > 0.4 ? 5.5 : 4, tension01 > 0.78 ? PAL.danger : tension01 > 0.55 ? PAL.warn : '#ffffff']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(hand.tipX, hand.tipY);
    ctx.quadraticCurveTo((hand.tipX + endX) / 2, (hand.tipY + endY) / 2 + sag, endX, endY);
    ctx.stroke();
  }
}

export function drawBobber(ctx, x, y, bite, t) {
  ctx.beginPath(); ctx.ellipse(x, y + 8, 34 + (bite ? Math.sin(t * 18) * 8 : 0), 9, 0, 0, 6.29);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.29); ctx.fillStyle = PAL.coral; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, y - 34); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(x, y - 38, 7, 0, 6.29); ctx.fill();
}
