// Dusk Ledger: one palette, species, spots, baits and phases. Single source of truth for art + rules.
export const PAL = {
  ink: '#10142e', paper: '#fff3d6', cream: '#f7dfae', muted: '#b9c4e8',
  indigo: '#23265c', deep: '#151a42', teal: '#0e7c86', tealLit: '#37c8c3',
  amber: '#ffb454', amberLit: '#ffd98a', coral: '#ff6b5e', gold: '#ffc93c',
  silver: '#dfe9ff', panel: '#171c45', panelLit: '#232a63', good: '#5ee08a',
  warn: '#ffcf4d', danger: '#ff5a5a',
};
export const PHASES = [
  { id: 'dusk', label: 'DUSK', clock: '18:40', skyTop: '#2b2a6e', skyMid: '#7a3f7d', skyBot: '#ff9a56', sun: '#ffd98a', sunY: 300, waterTop: '#146b7d', waterBot: '#10224f' },
  { id: 'night', label: 'NIGHT', clock: '23:50', skyTop: '#0d1238', skyMid: '#1d2560', skyBot: '#3b4a8f', sun: '#f4ecd8', sunY: 150, waterTop: '#0c4a63', waterBot: '#0a173d' },
  { id: 'dawn', label: 'DAWN', clock: '05:30', skyTop: '#3a4a8f', skyMid: '#c96f7a', skyBot: '#ffc46b', sun: '#fff0b8', sunY: 285, waterTop: '#17808a', waterBot: '#16305e' },
];
export const SPOTS = [
  { id: 'steps', key: '1', name: 'Lantern Steps', x: 430, depth: 'SHALLOW', risk: 'SAFE', note: 'small fish, calm water' },
  { id: 'pilings', key: '2', name: 'Market Pilings', x: 640, depth: 'MID', risk: 'STEADY', note: 'mixed catch, fair prices' },
  { id: 'channel', key: '3', name: 'Deep Channel', x: 845, depth: 'DEEP', risk: 'RISKY', note: 'huge fish, line can snap' },
];
export const BAITS = [
  { id: 'crumb', key: 'Q', name: 'Market Crumb', price: 0, castBonus: 0, rare: 0, grip: 0, note: 'free, short cast' },
  { id: 'shrimp', key: 'W', name: 'Glow Shrimp', price: 8, castBonus: 70, rare: 0.16, grip: 0.15, note: '+cast, rarer fish' },
  { id: 'pearl', key: 'E', name: 'Moon Pearl Lure', price: 20, castBonus: 140, rare: 0.34, grip: 0.32, note: 'deep cast, strong line' },
];
// shape: distinct silhouette per species; spots/phases: weights where it bites.
export const SPECIES = [
  { id: 'perch', name: 'Teal Glass Perch', shape: 'perch', color: '#37c8c3', belly: '#d8fff4', minKg: 0.4, maxKg: 1.4, priceKg: 9, fight: 0.7, spots: [5, 3, 1], phases: [4, 2, 4] },
  { id: 'carp', name: 'Amber Lantern Carp', shape: 'carp', color: '#ffb454', belly: '#fff0c0', minKg: 1.2, maxKg: 3.6, priceKg: 14, fight: 1.0, spots: [4, 4, 2], phases: [5, 2, 3] },
  { id: 'needle', name: 'Silver Needle Pike', shape: 'needle', color: '#dfe9ff', belly: '#ffffff', minKg: 0.8, maxKg: 2.8, priceKg: 18, fight: 1.25, spots: [2, 5, 3], phases: [3, 4, 3] },
  { id: 'sailfin', name: 'Crimson Sailfin', shape: 'sailfin', color: '#ff6b5e', belly: '#ffd9c9', minKg: 1.6, maxKg: 4.8, priceKg: 22, fight: 1.35, spots: [1, 4, 4], phases: [5, 1, 4] },
  { id: 'eel', name: 'Coral Ribbon Eel', shape: 'eel', color: '#ff8a7a', belly: '#ffe3d0', minKg: 1.0, maxKg: 3.2, priceKg: 26, fight: 1.5, spots: [1, 3, 5], phases: [1, 6, 1] },
  { id: 'catfish', name: 'Pearl Whisker Cat', shape: 'catfish', color: '#b9c4e8', belly: '#f4ecd8', minKg: 2.4, maxKg: 6.5, priceKg: 24, fight: 1.55, spots: [1, 3, 5], phases: [2, 5, 2] },
  { id: 'ray', name: 'Indigo Moon Ray', shape: 'ray', color: '#5a6ee0', belly: '#cfd8ff', minKg: 3.0, maxKg: 8.0, priceKg: 34, fight: 1.8, spots: [0, 2, 6], phases: [1, 6, 2] },
  { id: 'leviathan', name: 'Dawn Leviathan', shape: 'leviathan', color: '#ffc93c', belly: '#fff3d6', minKg: 6.0, maxKg: 12.0, priceKg: 55, fight: 2.2, spots: [0, 1, 7], phases: [1, 2, 7] },
];
export const DAY_CASTS = 12;
export const START_GOLD = 30;
