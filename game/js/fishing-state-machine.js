// Rules only: spots, baits, phases, cast timing, bite, read-the-fish reel, day ledger.
// No drawing, no wall clock. Gameplay RNG is seeded and separate from visual juice.
import { BAITS, DAY_CASTS, PHASES, SPECIES, SPOTS, START_GOLD } from './data-species-spots-baits.js';
import { clamp, mulberry32, weightedPick } from './seeded-rng.js';

export class FishingDay {
  constructor(seed) { this.reset(seed); }
  reset(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.mode = 'aim'; // aim | charging | waiting | bite | reel | caught | escaped | dayEnd
    this.spot = 1; this.bait = 0; this.ownedBaits = [true, false, false];
    this.gold = START_GOLD; this.log = []; this.castsLeft = DAY_CASTS;
    this.power = 0; this.powerDir = 1; this.castX = SPOTS[1].x; this.castQuality = 0;
    this.waitT = 0; this.biteT = 0; this.fish = null; this.kg = 0; this.value = 0;
    this.progress = 0; this.tension = 18; this.behavior = 'rest'; this.behaviorT = 0;
    this.message = 'Pick a spot and bait, then hold SPACE to charge your cast.';
    this.lastCatch = null; this.pressTimes = []; this.elapsed = 0; this.mashWarn = 0;
  }
  get phaseIndex() {
    const done = DAY_CASTS - this.castsLeft;
    return done < 4 ? 0 : done < 8 ? 1 : 2;
  }
  get phase() { return PHASES[this.phaseIndex]; }
  get dayWorth() { return this.log.reduce((s, e) => s + e.value, 0); }
  get best() { return this.log.reduce((b, e) => (!b || e.value > b.value ? e : b), null); }
  selectSpot(i) {
    if (this.mode !== 'aim') return;
    this.spot = i;
    this.message = SPOTS[i].name + ': ' + SPOTS[i].note + '. Hold SPACE to cast.';
  }
  selectOrBuyBait(i) {
    if (this.mode !== 'aim') return 'busy';
    if (!this.ownedBaits[i]) {
      if (this.gold < BAITS[i].price) { this.message = 'Not enough gold for ' + BAITS[i].name + ' (' + BAITS[i].price + 'g).'; return 'poor'; }
      this.gold -= BAITS[i].price; this.ownedBaits[i] = true;
      this.bait = i; this.message = 'Bought ' + BAITS[i].name + ': ' + BAITS[i].note + '.';
      return 'bought';
    }
    this.bait = i; this.message = BAITS[i].name + ' ready: ' + BAITS[i].note + '.';
    return 'selected';
  }
  press() {
    if (this.mode === 'aim') { this.mode = 'charging'; this.power = 0; this.powerDir = 1; return 'charge'; }
    if (this.mode === 'bite') return this.strike();
    if (this.mode === 'caught' || this.mode === 'escaped') return this.nextCast();
    if (this.mode === 'dayEnd') { this.reset(this.seed + 1); return 'restart'; }
    return 'none';
  }
  release() {
    if (this.mode !== 'charging') return 'none';
    const spot = SPOTS[this.spot]; const bait = BAITS[this.bait];
    // Power near the spot marker is a perfect cast; bait gear stretches the cast.
    const reach = 300 + this.power * 4.6 + bait.castBonus;
    this.castX = clamp(250 + reach, 330, 905);
    this.castQuality = clamp(1 - Math.abs(this.castX - spot.x) / 260, 0, 1);
    this.castsLeft -= 1;
    this.mode = 'waiting';
    this.waitT = 1.1 + this.rng() * 2.4 - this.castQuality * 0.5;
    this.message = this.castQuality > 0.82 ? 'Perfect cast into ' + spot.name + '...' : 'Cast landed. Watch the bobber...';
    return 'cast';
  }
  strike() {
    this.mode = 'reel'; this.progress = 6; this.tension = 30;
    this.behavior = 'run'; this.behaviorT = 0.9;
    this.message = 'Hooked! Read the fish: reel when it rests, ease off when it runs.';
    return 'hooked';
  }
  rollFish() {
    const bait = BAITS[this.bait];
    const weights = SPECIES.map((sp) => {
      let w = sp.spots[this.spot] * sp.phases[this.phaseIndex];
      if (sp.priceKg >= 24) w *= 0.55 + bait.rare * 2.2 + this.castQuality * 0.5;
      return w;
    });
    this.fish = SPECIES[weightedPick(this.rng, weights)];
    const sizeRoll = Math.pow(this.rng(), 1.4);
    this.kg = Math.round((this.fish.minKg + (this.fish.maxKg - this.fish.minKg) * sizeRoll) * 10) / 10;
    this.value = Math.max(2, Math.round(this.kg * this.fish.priceKg));
  }
  update(dt, holding) {
    this.elapsed += dt;
    if (this.mashWarn > 0) this.mashWarn -= dt;
    if (this.mode === 'charging') {
      this.power += this.powerDir * dt * 95;
      if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.mode === 'waiting') {
      this.waitT -= dt;
      if (this.waitT <= 0) {
        this.rollFish(); this.mode = 'bite'; this.biteT = 0.85;
        this.message = 'BITE! Strike now - SPACE or click!';
        return 'bite';
      }
    } else if (this.mode === 'bite') {
      this.biteT -= dt;
      if (this.biteT <= 0) {
        this.mode = 'escaped';
        this.message = 'Too slow - it stole the bait. Press SPACE for the next cast.';
        return 'missed';
      }
    } else if (this.mode === 'reel') {
      return this.updateReel(dt, holding);
    }
    return null;
  }
  updateReel(dt, holding) {
    this.behaviorT -= dt;
    if (this.behaviorT <= 0) {
      const roll = this.rng();
      this.behavior = roll < 0.42 ? 'run' : roll < 0.62 ? 'dive' : 'rest';
      this.behaviorT = 0.75 + this.rng() * 0.95;
    }
    const grip = 1 - BAITS[this.bait].grip;
    const fight = this.fish.fight * (0.8 + this.kg / 14);
    if (holding && this.behavior === 'rest') {
      this.progress += dt * 30 / fight;
      this.tension -= dt * 16;
    } else if (holding && this.behavior === 'run') {
      this.progress += dt * 4;
      this.tension += dt * 46 * fight * grip;
    } else if (holding && this.behavior === 'dive') {
      this.progress -= dt * 5;
      this.tension += dt * 30 * fight * grip;
    } else {
      this.tension -= dt * (this.behavior === 'run' ? 20 : 30);
      this.progress -= dt * (this.behavior === 'run' ? 7 : 1.5);
    }
    this.progress = clamp(this.progress, 0, 100);
    this.tension = clamp(this.tension, 0, 100);
    if (this.tension >= 100) {
      this.mode = 'escaped';
      this.message = 'SNAP! The line broke. Ease off while it runs. SPACE: next cast.';
      return 'snapped';
    }
    if (this.progress >= 100) return this.landCatch();
    return null;
  }
  // Rapid re-pressing while reeling is mashing: it spikes tension.
  noteReelPress() {
    if (this.mode !== 'reel') return;
    this.pressTimes = this.pressTimes.filter((t) => this.elapsed - t < 0.7);
    this.pressTimes.push(this.elapsed);
    if (this.pressTimes.length >= 4) {
      this.tension = clamp(this.tension + 14, 0, 100);
      this.mashWarn = 0.9; this.pressTimes = [];
    }
  }
  landCatch() {
    const entry = { name: this.fish.name, kg: this.kg, value: this.value, phase: this.phase.label };
    this.log.push(entry); this.lastCatch = entry; this.gold += this.value;
    this.mode = 'caught';
    this.message = 'Caught ' + entry.name + ' - ' + entry.kg.toFixed(1) + ' kg, +' + entry.value + ' gold! SPACE: next cast.';
    return 'caught';
  }
  nextCast() {
    if (this.castsLeft <= 0) {
      this.mode = 'dayEnd';
      this.message = 'Dawn. The market bell rings - the ledger is closed.';
      return 'dayEnd';
    }
    this.mode = 'aim'; this.fish = null; this.progress = 0; this.tension = 18;
    this.message = 'Pick a spot and bait, then hold SPACE to charge your cast.';
    return 'aim';
  }
}
