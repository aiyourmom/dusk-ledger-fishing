// Interface stays out of the water: top counters, right ledger/shop panel, bottom prompt.
// Hero numbers 52px, labels 28px+, so the checklist survives a 300px thumbnail.
import { BAITS, DAY_CASTS, PAL, SPOTS } from './data-species-spots-baits.js';
import { drawFish } from './fish-silhouettes.js';

export const PANEL = { x: 952, w: 328 };
export const BAIT_ROW_Y = [528, 582, 636];

function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 900) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = PAL.deep; ctx.fillRect(0, 0, 1280, 84);
  ctx.fillStyle = PAL.amber; ctx.fillRect(0, 84, 952, 5);
  text(ctx, 'DUSK LEDGER', 24, 30, 34, PAL.paper);
  text(ctx, 'market pier - dusk to dawn', 24, 63, 20, PAL.muted, 'left', 700);
  const cell = (x, label, value, color) => {
    text(ctx, label, x, 24, 20, PAL.muted, 'center', 800);
    text(ctx, value, x, 58, 44, color, 'center');
  };
  cell(430, 'FISH CAUGHT', String(game.log.length), PAL.tealLit);
  cell(580, 'GOLD', String(game.gold), PAL.gold);
  cell(722, 'CASTS LEFT', String(game.castsLeft) + '/' + DAY_CASTS, PAL.paper);
  cell(868, game.phase.label, game.phase.clock, PAL.amberLit);
}

export function drawLedgerPanel(ctx, game) {
  ctx.fillStyle = PAL.panel; ctx.fillRect(PANEL.x, 84, PANEL.w, 636);
  ctx.fillStyle = PAL.amber; ctx.fillRect(PANEL.x, 84, 5, 636);
  const x = PANEL.x + 22;
  text(ctx, 'DAY LEDGER', x, 116, 32, PAL.paper);
  text(ctx, 'what the day was worth', x, 146, 20, PAL.muted, 'left', 700);
  const rows = game.log.slice(-6);
  if (rows.length === 0) text(ctx, 'No catch yet - the page is blank.', x, 196, 21, PAL.muted, 'left', 700);
  const short = { 'Teal Glass Perch': 'Glass Perch', 'Amber Lantern Carp': 'Lantern Carp', 'Silver Needle Pike': 'Needle Pike', 'Crimson Sailfin': 'Sailfin', 'Coral Ribbon Eel': 'Ribbon Eel', 'Pearl Whisker Cat': 'Whisker Cat', 'Indigo Moon Ray': 'Moon Ray', 'Dawn Leviathan': 'Leviathan' };
  rows.forEach((e, i) => {
    const y = 184 + i * 37;
    if (i === rows.length - 1 && game.mode === 'caught') rr(ctx, x - 8, y - 17, 292, 35, 9, 'rgba(255,180,84,0.22)');
    text(ctx, short[e.name] || e.name, x, y, 21, PAL.paper, 'left', 800);
    text(ctx, e.kg.toFixed(1) + 'kg', x + 212, y, 20, PAL.muted, 'right', 700);
    text(ctx, '+' + e.value + 'g', x + 284, y, 23, PAL.gold, 'right');
  });
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 402); ctx.lineTo(x + 284, 402); ctx.stroke();
  text(ctx, 'DAY WORTH', x, 424, 22, PAL.muted, 'left', 800);
  text(ctx, game.dayWorth + ' GOLD', x + 284, 452, 38, PAL.gold, 'right');
  text(ctx, 'BAIT SHOP (Q W E / click)', x, 492, 21, PAL.paper, 'left', 800);
  BAITS.forEach((bait, i) => {
    const y = BAIT_ROW_Y[i];
    const active = game.bait === i;
    rr(ctx, x - 8, y - 24, 300, 48, 11, active ? 'rgba(255,180,84,0.28)' : 'rgba(255,255,255,0.06)', active ? PAL.amber : 'rgba(255,255,255,0.18)');
    text(ctx, bait.key + '  ' + bait.name, x + 2, y - 9, 20, active ? PAL.amberLit : PAL.paper, 'left', 800);
    text(ctx, bait.note, x + 2, y + 14, 17, PAL.muted, 'left', 600);
    text(ctx, game.ownedBaits[i] ? (active ? 'IN USE' : 'OWNED') : bait.price + 'g', x + 284, y, 20, game.ownedBaits[i] ? PAL.good : PAL.gold, 'right');
  });
  text(ctx, SPOTS[game.spot].name + ' - ' + SPOTS[game.spot].depth + ' - ' + SPOTS[game.spot].risk, x, 692, 18, PAL.tealLit, 'left', 800);
}

export function drawBottomPrompt(ctx, game) {
  ctx.fillStyle = 'rgba(13,17,48,0.94)'; ctx.fillRect(0, 648, 952, 72);
  ctx.fillStyle = PAL.teal; ctx.fillRect(0, 648, 952, 4);
  text(ctx, game.message, 26, 676, 25, PAL.paper, 'left', 800);
  text(ctx, '1/2/3 spot - Q/W/E bait - HOLD+RELEASE SPACE cast - SPACE strike/reel', 26, 704, 18, PAL.muted, 'left', 700);
}

export function drawCastPower(ctx, game) {
  if (game.mode !== 'charging') return;
  const x = 330, y = 596, w = 520;
  rr(ctx, x - 14, y - 44, w + 28, 76, 14, 'rgba(13,17,48,0.88)', PAL.amber);
  text(ctx, 'CAST POWER - release on the spot marker', x + w / 2, y - 24, 22, PAL.paper, 'center', 800);
  rr(ctx, x, y, w, 22, 11, 'rgba(255,255,255,0.16)');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, PAL.tealLit); grad.addColorStop(0.7, PAL.gold); grad.addColorStop(1, PAL.coral);
  rr(ctx, x, y, (w * game.power) / 100, 22, 11, grad);
  const bait = BAITS[game.bait];
  const markerPower = ((SPOTS[game.spot].x - 550 - bait.castBonus) / 4.6);
  const mx = x + (w * Math.max(0, Math.min(100, markerPower))) / 100;
  ctx.fillStyle = '#fff'; ctx.fillRect(mx - 3, y - 8, 6, 38);
  text(ctx, 'SPOT', mx, y + 40, 17, PAL.paper, 'center', 800);
}

const BEHAVIOR = {
  run: ['FISH RUNNING - EASE OFF!', PAL.danger],
  dive: ['FISH DIVING - DO NOT REEL!', PAL.warn],
  rest: ['FISH RESTING - REEL NOW!', PAL.good],
};
export function drawReelMeters(ctx, game, t) {
  if (game.mode !== 'reel' && game.mode !== 'bite') return;
  if (game.mode === 'bite') {
    const pop = 1 + 0.14 * Math.sin(t * 22);
    ctx.save(); ctx.translate(640, 196); ctx.scale(pop, pop);
    rr(ctx, -230, -52, 460, 104, 22, PAL.coral, PAL.ink);
    text(ctx, '! BITE - STRIKE !', 0, 0, 56, '#fff', 'center');
    ctx.restore();
    return;
  }
  const [label, color] = BEHAVIOR[game.behavior];
  rr(ctx, 286, 104, 560, 64, 16, 'rgba(13,17,48,0.9)', color);
  text(ctx, label, 566, 136, 34, color, 'center');
  if (game.mashWarn > 0) text(ctx, 'MASHING SPIKES TENSION!', 566, 192, 28, PAL.danger, 'center');
  const bar = (y, label2, value, fill) => {
    text(ctx, label2, 330, y, 24, PAL.paper, 'left', 800);
    rr(ctx, 470, y - 15, 380, 30, 15, 'rgba(13,17,48,0.85)', 'rgba(255,255,255,0.4)');
    rr(ctx, 474, y - 11, 372 * Math.min(1, value / 100), 22, 11, fill);
    text(ctx, String(Math.round(value)), 880, y, 30, PAL.paper, 'left');
  };
  bar(556, 'REEL IN', game.progress, PAL.good);
  bar(606, 'TENSION', game.tension, game.tension > 75 ? PAL.danger : game.tension > 50 ? PAL.warn : PAL.tealLit);
  text(ctx, game.fish.name + ' - ' + game.kg.toFixed(1) + ' kg on the line', 566, 222, 27, PAL.paper, 'center', 800);
}

export function drawCatchCard(ctx, game, t) {
  if (game.mode !== 'caught' || !game.lastCatch) return;
  const e = game.lastCatch;
  const sp = game.fish;
  rr(ctx, 286, 150, 560, 238, 24, 'rgba(13,17,48,0.92)', PAL.gold);
  text(ctx, 'CAUGHT!', 566, 192, 46, PAL.gold, 'center');
  if (sp) drawFish(ctx, sp, 566, 272, 215, 1 + Math.sin(t * 10) * 0.07, Math.sin(t * 3));
  text(ctx, e.name + '  -  ' + e.kg.toFixed(1) + ' kg  -  +' + e.value + ' GOLD', 566, 352, 29, PAL.paper, 'center', 800);
}

export function drawDayEnd(ctx, game, t) {
  if (game.mode !== 'dayEnd') return;
  ctx.fillStyle = 'rgba(10,13,40,0.55)'; ctx.fillRect(0, 84, 952, 564);
  rr(ctx, 196, 128, 560, 452, 26, 'rgba(16,20,62,0.96)', PAL.gold);
  text(ctx, 'THE DAY WAS WORTH', 476, 182, 34, PAL.muted, 'center', 800);
  text(ctx, game.dayWorth + ' GOLD', 476, 238, 76, PAL.gold, 'center');
  text(ctx, game.log.length + ' fish in the ledger', 476, 292, 30, PAL.paper, 'center', 800);
  const best = game.best;
  if (best) {
    text(ctx, 'BEST CATCH', 476, 340, 22, PAL.muted, 'center', 800);
    const sp = game.log.length ? null : null;
    text(ctx, best.name, 476, 378, 36, PAL.amberLit, 'center');
    text(ctx, best.kg.toFixed(1) + ' kg - ' + best.value + ' gold - ' + best.phase, 476, 418, 27, PAL.paper, 'center', 700);
  }
  const grade = game.dayWorth >= 420 ? 'LEGEND OF THE PIER' : game.dayWorth >= 280 ? 'MARKET FAVOURITE' : game.dayWorth >= 160 ? 'STEADY HAND' : 'THE FISH KEPT SECRETS';
  text(ctx, grade, 476, 478, 34, PAL.tealLit, 'center');
  text(ctx, 'Press SPACE to fish another day', 476, 532, 26, PAL.paper, 'center', 800);
}
