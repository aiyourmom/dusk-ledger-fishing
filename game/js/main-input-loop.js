// Boot, input, frame loop and screenshot staging. Wires rules + art + juice together.
import { SPECIES, SPOTS } from './data-species-spots-baits.js';
import { FishingDay } from './fishing-state-machine.js';
import { fishLength, drawFish } from './fish-silhouettes.js';
import { Juice } from './juice-particles-shake.js';
import { BAIT_ROW_Y, PANEL, drawBottomPrompt, drawCastPower, drawCatchCard, drawDayEnd, drawLedgerPanel, drawReelMeters, drawTopBar } from './hud-log-shop.js';
import { bobberY, drawBobber, drawPierAndAngler, drawRodAndLine, drawSkyAndWater, drawSpotBuoys } from './scene-water-sky-pier.js';
import { clamp, lerp } from './seeded-rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261213) >>> 0;
const game = new FishingDay(seed);
const juice = new Juice(seed);
let holding = false;
let time = 0;
let last = performance.now();
const staged = params.get('shot');

function speciesById(id) { return SPECIES.find((s) => s.id === id); }
function seedLedger(entries, gold, castsLeft) {
  game.log = entries.map(([id, kg]) => {
    const sp = speciesById(id);
    return { name: sp.name, kg, value: Math.round(kg * sp.priceKg), phase: 'DUSK' };
  });
  game.gold = gold; game.castsLeft = castsLeft;
}
// Four staged moments, four different proofs: night cover (complete game on
// one frame), dawn at the steps (time + spot change what bites), dusk in the
// channel (tension reading), day-end ledger (what the day was worth).
function stageShot(name) {
  if (name === 'cover') {
    seedLedger([['perch', 1.1], ['carp', 2.8], ['needle', 2.1]], 89, 9);
    game.spot = 2; game.bait = 2; game.ownedBaits = [true, true, true];
    game.mode = 'reel'; game.fish = speciesById('sailfin'); game.kg = 4.6; game.value = 101;
    game.progress = 30; game.tension = 64; game.behavior = 'run'; game.castX = 845;
    game.message = 'Crimson Sailfin on the line at dusk - ease off while it runs!';
    juice.splash(714, 512, 52, '#ffe9b0'); juice.ring(714, 528, '#ffffff');
    juice.burst(714, 430, 26, '#ff6b5e', 0.9);
    juice.floater(408, 300, '4.6 kg!', '#ffd98a', 54);
    juice.trauma = 0.35;
  } else if (name === 'dawn') {
    // the bite itself: dawn at Lantern Steps, bobber plunging, strike window open
    seedLedger([['carp', 2.6], ['perch', 1.3], ['needle', 2.0], ['sailfin', 3.1], ['eel', 2.4], ['catfish', 4.6], ['carp', 3.3]], 612, 2);
    game.spot = 0; game.bait = 1; game.ownedBaits = [true, true, true];
    game.mode = 'bite'; game.fish = speciesById('sailfin'); game.kg = 4.4; game.value = 97;
    game.castX = 430;
    game.message = 'BITE at dawn! Strike now - SPACE or click!';
    juice.splash(430, 455, 46, '#ffe9b0'); juice.ring(430, 468, '#ffffff');
    juice.burst(430, 420, 20, '#ffd98a', 0.8);
    juice.trauma = 0.3;
  } else if (name === 'dusk') {
    // the catch lands: night moon ray in the ledger, card + highlighted row
    seedLedger([['perch', 1.2], ['carp', 3.1], ['needle', 2.4], ['sailfin', 4.2], ['ray', 6.4]], 409, 5);
    game.spot = 2; game.bait = 2; game.ownedBaits = [true, true, true];
    game.mode = 'caught'; game.fish = speciesById('ray'); game.kg = 6.4; game.value = 218;
    game.lastCatch = game.log[game.log.length - 1];
    game.message = 'Indigo Moon Ray in the ledger - night fish, deep-channel price.';
    juice.burst(566, 270, 34, '#ffb454', 1.0);
    juice.splash(700, 512, 36, '#bdf3ff'); juice.ring(700, 528, '#ffffff');
    juice.floater(566, 118, '+218 GOLD', '#ffc93c', 48);
    juice.trauma = 0.25;
  } else if (name === 'end') {
    seedLedger([['perch', 1.1], ['carp', 2.9], ['needle', 2.2], ['sailfin', 3.8], ['eel', 2.4], ['catfish', 5.1], ['ray', 6.4], ['carp', 3.3], ['leviathan', 8.7]], 1103, 0);
    game.log[game.log.length - 1].phase = 'DAWN';
    game.mode = 'dayEnd'; game.spot = 2; game.bait = 2; game.ownedBaits = [true, true, true];
    game.message = 'Dawn. The market bell rings - the ledger is closed.';
    juice.burst(476, 240, 42, '#ffc93c', 1.1);
    juice.burst(300, 420, 24, '#37c8c3', 0.9);
    juice.burst(700, 430, 24, '#ff6b5e', 0.9);
  }
  // Advance juice to its visual peak, then hold the frame for the camera.
  for (let i = 0; i < 14; i++) juice.update(1 / 60);
  time = 2.35;
}
if (staged) stageShot(staged);

function onEvent(ev) {
  const bx = game.castX; const by = bobberY(bx);
  if (ev === 'bite') { juice.splash(bx, by, 34, '#bdf3ff'); juice.ring(bx, by + 8, '#fff'); juice.hit(0.35); }
  if (ev === 'cast') { juice.splash(bx, by, 20, '#bdf3ff'); juice.ring(bx, by + 8, '#fff'); }
  if (ev === 'hooked') { juice.splash(bx, by, 30, '#fff'); juice.hit(0.5); }
  if (ev === 'caught') {
    juice.burst(566, 270, 44, '#ffc93c', 1.15);
    juice.splash(420, 500, 36, '#bdf3ff');
    juice.floater(700, 300, '+' + game.lastCatch.value + ' GOLD', '#ffc93c', 50);
    juice.hit(0.8);
  }
  if (ev === 'snapped' || ev === 'missed') { juice.splash(bx, by, 24, '#ff8a7a'); juice.hit(0.45); }
  if (ev === 'bought') juice.floater(1110, 500, 'NEW GEAR!', '#5ee08a', 38);
}
function press() {
  if (game.mode === 'reel') game.noteReelPress();
  onEvent(game.press());
}
function release() { onEvent(game.release()); }

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); holding = true; press(); }
  else if (k === '1' || k === '2' || k === '3') game.selectSpot(Number(k) - 1);
  else if (k === 'q') onEvent(game.selectOrBuyBait(0));
  else if (k === 'w') onEvent(game.selectOrBuyBait(1));
  else if (k === 'e') onEvent(game.selectOrBuyBait(2));
});
addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') { holding = false; release(); }
});
function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) * (1280 / r.width), (e.clientY - r.top) * (720 / r.height)];
}
canvas.addEventListener('pointerdown', (e) => {
  const [x, y] = canvasPoint(e);
  if (x > PANEL.x && game.mode === 'aim') {
    const i = BAIT_ROW_Y.findIndex((ry) => Math.abs(y - ry) < 26);
    if (i >= 0) { onEvent(game.selectOrBuyBait(i)); return; }
  }
  if (game.mode === 'aim' && y > 380 && y < 620) {
    const i = SPOTS.findIndex((s) => Math.abs(x - s.x) < 78 && Math.abs(y - bobberY(s.x)) < 74);
    if (i >= 0) { game.selectSpot(i); return; }
  }
  holding = true; press();
});
addEventListener('pointerup', () => { if (holding) { holding = false; release(); } });

function fishPose() {
  const p = game.progress / 100;
  const x = lerp(game.castX, 408, p);
  const baseY = bobberY(game.castX) + 6;
  const leap = game.behavior === 'run' ? 172 : game.behavior === 'dive' ? 26 : 74;
  const y = baseY - leap - Math.sin(time * 5.2) * 16;
  return { x, y };
}
function render() {
  ctx.clearRect(0, 0, 1280, 720);
  const tension01 = game.mode === 'reel' ? game.tension / 100 : game.mode === 'bite' ? 0.35 : 0.08;
  ctx.save();
  const [shx, shy] = juice.shakeOffset();
  ctx.translate(shx, shy);
  drawSkyAndWater(ctx, game, time);
  const hand = drawPierAndAngler(ctx, game, time, tension01);
  let endX = game.castX; let endY = bobberY(game.castX);
  if (game.mode === 'aim' || game.mode === 'charging') { endX = hand.tipX + 26; endY = hand.tipY + 92 + Math.sin(time * 3) * 5; }
  if (game.mode === 'reel' && game.fish) {
    const pose = fishPose();
    endX = pose.x - fishLength(game.kg) * 0.5; endY = pose.y + 6;
    drawRodAndLine(ctx, hand, endX, endY, tension01, time);
    // shadow + splash crown under the leaping fish
    ctx.beginPath(); ctx.ellipse(pose.x, bobberY(game.castX) + 18, fishLength(game.kg) * 0.42, 15, 0, 0, 6.29);
    ctx.fillStyle = 'rgba(6,10,36,0.4)'; ctx.fill();
    const squash = 1 + Math.sin(time * 13) * 0.09;
    drawFish(ctx, game.fish, pose.x, pose.y, fishLength(game.kg), squash, Math.sin(time * 4.2), juice.flash);
  } else {
    drawRodAndLine(ctx, hand, endX, endY, tension01, time);
    if (game.mode === 'waiting' || game.mode === 'bite') {
      const dip = game.mode === 'bite' ? 13 + Math.sin(time * 26) * 6 : Math.sin(time * 3.4) * 4;
      drawBobber(ctx, endX, endY + dip, game.mode === 'bite', time);
      if (game.mode === 'waiting') {
        ctx.font = '800 24px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText('watch the bobber...', endX, endY - 66);
      }
    }
    if (game.mode === 'aim' || game.mode === 'charging') drawBobber(ctx, endX, endY, false, time);
  }
  // spot labels last in the world layer: a leaping fish never hides a label
  drawSpotBuoys(ctx, game, time);
  juice.drawParticles(ctx);
  ctx.restore();
  if (juice.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + (juice.flash * 0.35).toFixed(3) + ')'; ctx.fillRect(0, 84, 952, 564); }
  drawTopBar(ctx, game);
  drawLedgerPanel(ctx, game);
  drawBottomPrompt(ctx, game);
  drawCastPower(ctx, game);
  drawReelMeters(ctx, game, time);
  drawCatchCard(ctx, game, time);
  drawDayEnd(ctx, game, time);
  juice.drawFloaters(ctx);
}
function frame(now) {
  const rawDt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!staged) {
    const dt = juice.simDt(rawDt);
    time += rawDt;
    onEvent(game.update(dt, holding));
    juice.update(rawDt);
    // ambient lantern motes keep idle frames alive
    if (juice.vrng() < 0.25) juice.burst(120 + juice.vrng() * 760, 430 + juice.vrng() * 180, 1, 'rgba(255,214,140,0.9)', 0.12, 0.4);
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__duskLedger = { game, juice };
