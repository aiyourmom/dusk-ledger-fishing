// Presentation-only juice: pooled particles, trauma shake, hit-stop, floating numbers.
// Reads game events, never feeds back into rules. Own visual RNG stream.
import { mulberry32 } from './seeded-rng.js';

export class Juice {
  constructor(seed) {
    this.vrng = mulberry32(seed ^ 0x9e3779b9);
    this.pool = Array.from({ length: 420 }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0, r: 2, color: '#fff', grav: 0 }));
    this.idx = 0;
    this.floaters = [];
    this.trauma = 0;
    this.freeze = 0;
    this.flash = 0;
    this.time = 0;
  }
  burst(x, y, n, color, power = 1, up = 1) {
    for (let i = 0; i < n; i++) {
      const p = this.pool[this.idx++ % this.pool.length];
      const a = this.vrng() * Math.PI * 2;
      const sp = (50 + this.vrng() * 230) * power;
      p.x = x; p.y = y;
      p.vx = Math.cos(a) * sp;
      p.vy = Math.sin(a) * sp * 0.55 - 150 * up * power;
      p.life = p.max = 0.45 + this.vrng() * 0.5;
      p.r = 2 + this.vrng() * 4.5;
      p.color = color; p.grav = 520;
    }
  }
  splash(x, y, n, color) { this.burst(x, y, n, color, 1.15, 1.5); }
  ring(x, y, color) {
    for (let i = 0; i < 22; i++) {
      const p = this.pool[this.idx++ % this.pool.length];
      const a = (i / 22) * Math.PI * 2;
      p.x = x; p.y = y; p.vx = Math.cos(a) * 190; p.vy = Math.sin(a) * 42;
      p.life = p.max = 0.55; p.r = 3.4; p.color = color; p.grav = 0;
    }
  }
  floater(x, y, text, color, size = 44) {
    this.floaters.push({ x, y, text, color, size, t: 0, dur: 1.25 });
  }
  hit(power) {
    this.trauma = Math.min(1, this.trauma + power * 0.45);
    this.freeze = Math.max(this.freeze, power * 0.09);
    this.flash = Math.max(this.flash, power * 0.35);
  }
  // Returns simulation dt after hit-stop; UI keeps real dt.
  simDt(rawDt) {
    if (this.freeze > 0) { this.freeze -= rawDt; return 0; }
    return rawDt;
  }
  update(dt) {
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - 1.7 * dt);
    this.flash = Math.max(0, this.flash - 3.2 * dt);
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i]; f.t += dt; f.y -= 46 * dt;
      if (f.t > f.dur) this.floaters.splice(i, 1);
    }
  }
  shakeOffset() {
    const s = this.trauma * this.trauma;
    return [s * 15 * Math.sin(this.time * 91), s * 11 * Math.cos(this.time * 113)];
  }
  drawParticles(ctx) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * k), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawFloaters(ctx) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of this.floaters) {
      const k = f.t / f.dur;
      const pop = 1 + 0.55 * Math.exp(-f.t * 9) * Math.cos(f.t * 14);
      ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      ctx.font = '900 ' + Math.round(f.size * pop) + 'px system-ui, sans-serif';
      ctx.lineWidth = 8; ctx.strokeStyle = '#10142e';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
