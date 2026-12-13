// Eight species, eight silhouettes: round carp, needle pike, sailfin, ribbon eel,
// whiskered cat, flat moon ray, glass perch, crested leviathan. Drawn facing left.
import { PAL } from './data-species-spots-baits.js';

function body(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = PAL.ink; ctx.stroke();
}
function eye(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.3, y, r * 0.55, 0, Math.PI * 2); ctx.fillStyle = PAL.ink; ctx.fill();
}
function fin(ctx, x, y, w, h, color, lean = 0) {
  body(ctx, [[x, y], [x + w, y - h], [x + w + lean, y + h * 0.25]], color);
}

export function drawFish(ctx, sp, x, y, len, squash = 1, wiggle = 0, flash = 0) {
  const u = len / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wiggle * 0.16);
  ctx.scale(2 - squash, squash);
  const c = flash > 0.25 ? '#ffffff' : sp.color;
  const belly = flash > 0.25 ? '#ffffff' : sp.belly;
  const tailWag = Math.sin(wiggle * 9) * 7 * u;
  if (sp.shape === 'eel') {
    ctx.lineCap = 'round';
    for (const [w, col] of [[26 * u, PAL.ink], [19 * u, c]]) {
      ctx.beginPath(); ctx.lineWidth = w; ctx.strokeStyle = col;
      ctx.moveTo(-52 * u, 0);
      ctx.bezierCurveTo(-20 * u, -26 * u, 8 * u, 24 * u, 34 * u, -8 * u + tailWag);
      ctx.bezierCurveTo(48 * u, -24 * u + tailWag, 58 * u, 2 * u + tailWag, 66 * u, 12 * u + tailWag);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(-52 * u, 0, 17 * u, 13 * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = PAL.ink; ctx.stroke();
    fin(ctx, -10 * u, -16 * u, 40 * u, 28 * u, belly);
    fin(ctx, 22 * u, 6 * u, 34 * u, -24 * u, belly);
    eye(ctx, -58 * u, -4 * u, 4.6 * u);
  } else if (sp.shape === 'ray') {
    body(ctx, [[-58 * u, 0], [-18 * u, -34 * u], [30 * u, -26 * u], [52 * u, 4 * u + tailWag], [26 * u, 30 * u], [-24 * u, 32 * u]], c);
    ctx.beginPath(); ctx.moveTo(50 * u, 4 * u); ctx.quadraticCurveTo(86 * u, 16 * u + tailWag, 104 * u, 34 * u + tailWag);
    ctx.lineWidth = 5 * u; ctx.strokeStyle = c; ctx.stroke();
    ctx.fillStyle = belly;
    for (const [sx, sy, sr] of [[-26, -10, 6], [2, 4, 8], [24, -14, 5], [-4, -20, 4]]) {
      ctx.beginPath(); ctx.arc(sx * u, sy * u, sr * u, 0, Math.PI * 2); ctx.fill();
    }
    eye(ctx, -40 * u, -8 * u, 5 * u); eye(ctx, -40 * u, 10 * u, 5 * u);
  } else if (sp.shape === 'needle') {
    fin(ctx, 34 * u, 0, 34 * u, 26 * u, c); fin(ctx, 34 * u, 4 * u, 34 * u, -24 * u, c);
    body(ctx, [[-72 * u, 2 * u], [-30 * u, -11 * u], [38 * u, -8 * u], [46 * u, 2 * u], [36 * u, 12 * u], [-34 * u, 13 * u]], c);
    body(ctx, [[-66 * u, 6 * u], [-20 * u, 12 * u], [30 * u, 11 * u], [-10 * u, 5 * u]], belly);
    fin(ctx, -2 * u, -9 * u, 24 * u, 17 * u, PAL.coral);
    eye(ctx, -52 * u, -2 * u, 4.6 * u);
  } else if (sp.shape === 'sailfin') {
    fin(ctx, 30 * u, 0, 36 * u, 30 * u, c); fin(ctx, 30 * u, 6 * u, 36 * u, -28 * u, c);
    body(ctx, [[-46 * u, 0], [-16 * u, -24 * u], [34 * u, -16 * u], [42 * u, 4 * u], [28 * u, 24 * u], [-22 * u, 25 * u]], c);
    // the sail is the species: tall amber banner, readable at thumbnail size
    body(ctx, [[-26 * u, -18 * u], [-2 * u, -74 * u], [34 * u, -16 * u]], PAL.amber);
    ctx.strokeStyle = PAL.coral; ctx.lineWidth = 4 * u;
    for (const sx of [-12, 2, 16]) { ctx.beginPath(); ctx.moveTo(sx * u, -20 * u); ctx.lineTo((sx + 6) * u, (-58 + Math.abs(sx)) * u); ctx.stroke(); }
    body(ctx, [[-34 * u, 10 * u], [10 * u, 23 * u], [30 * u, 10 * u], [-4 * u, 2 * u]], belly);
    eye(ctx, -32 * u, -6 * u, 5.4 * u);
  } else if (sp.shape === 'catfish') {
    fin(ctx, 34 * u, 0, 32 * u, 28 * u, c); fin(ctx, 34 * u, 6 * u, 32 * u, -26 * u, c);
    body(ctx, [[-52 * u, -4 * u], [-24 * u, -26 * u], [30 * u, -20 * u], [44 * u, 2 * u], [30 * u, 26 * u], [-28 * u, 27 * u]], c);
    ctx.lineCap = 'round'; ctx.strokeStyle = belly; ctx.lineWidth = 4.5 * u;
    for (const dy of [-12, -2, 9, 18]) {
      ctx.beginPath(); ctx.moveTo(-50 * u, dy * u);
      ctx.quadraticCurveTo(-78 * u, (dy - 8) * u, -94 * u, (dy - 20) * u); ctx.stroke();
    }
    fin(ctx, -4 * u, -21 * u, 26 * u, 18 * u, PAL.indigo);
    eye(ctx, -36 * u, -10 * u, 5 * u);
  } else if (sp.shape === 'leviathan') {
    fin(ctx, 38 * u, 0, 42 * u, 38 * u, PAL.coral); fin(ctx, 38 * u, 8 * u, 42 * u, -34 * u, PAL.coral);
    body(ctx, [[-58 * u, 2 * u], [-30 * u, -32 * u], [26 * u, -30 * u], [48 * u, -2 * u], [34 * u, 32 * u], [-30 * u, 34 * u]], c);
    for (let i = 0; i < 4; i++) fin(ctx, (-30 + i * 19) * u, -28 * u, 15 * u, 32 * u, PAL.coral, -7 * u);
    body(ctx, [[-42 * u, 14 * u], [8 * u, 32 * u], [34 * u, 14 * u], [-6 * u, 4 * u]], belly);
    ctx.fillStyle = PAL.coral;
    ctx.beginPath(); ctx.arc(-6 * u, -8 * u, 7 * u, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16 * u, 2 * u, 5 * u, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -40 * u, -12 * u, 6 * u);
  } else if (sp.shape === 'perch') {
    fin(ctx, 28 * u, 0, 30 * u, 24 * u, c); fin(ctx, 28 * u, 5 * u, 30 * u, -22 * u, c);
    body(ctx, [[-44 * u, 0], [-14 * u, -26 * u], [30 * u, -18 * u], [38 * u, 3 * u], [26 * u, 24 * u], [-20 * u, 25 * u]], c);
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6 * u; ctx.globalAlpha = 0.35;
    for (const sx of [-14, 2, 17]) { ctx.beginPath(); ctx.moveTo(sx * u, -20 * u); ctx.lineTo((sx + 5) * u, 21 * u); ctx.stroke(); }
    ctx.globalAlpha = 1;
    fin(ctx, -8 * u, -22 * u, 26 * u, 19 * u, PAL.amber);
    eye(ctx, -30 * u, -7 * u, 5.4 * u);
  } else { // carp: round, lantern belly, big fork tail
    fin(ctx, 30 * u, -2 * u, 38 * u, 34 * u, PAL.coral); fin(ctx, 30 * u, 8 * u, 38 * u, -32 * u, PAL.coral);
    body(ctx, [[-50 * u, 0], [-22 * u, -30 * u], [28 * u, -24 * u], [42 * u, 2 * u], [28 * u, 30 * u], [-24 * u, 31 * u]], c);
    ctx.beginPath(); ctx.ellipse(-6 * u, 9 * u, 30 * u, 19 * u, 0, 0, Math.PI * 2);
    ctx.fillStyle = belly; ctx.fill();
    ctx.strokeStyle = PAL.coral; ctx.lineWidth = 4 * u; ctx.globalAlpha = 0.8;
    for (const sx of [-24, -8, 8]) { ctx.beginPath(); ctx.arc(sx * u, -8 * u, 11 * u, 0.4, 2.6); ctx.stroke(); }
    ctx.globalAlpha = 1;
    fin(ctx, -12 * u, -27 * u, 30 * u, 20 * u, PAL.coral);
    eye(ctx, -36 * u, -9 * u, 5.6 * u);
  }
  // mouth at the hook
  ctx.beginPath(); ctx.arc(-(sp.shape === 'needle' ? 70 : 50) * u, 4 * u, 5 * u, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ink; ctx.fill();
  ctx.restore();
}
export function fishLength(kg) { return 118 + Math.min(152, kg * 17); }
