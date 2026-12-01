// SUNPETAL GARDEN — tuning constants. One place for every number that shapes
// the game, so balance changes never mean hunting through the update code.
export const VIEW = { width: 1280, height: 720 };

export const DAY_LENGTH = 40; // seconds per in-game day
export const DAYS_PER_SEASON = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7ec850', '#f2c531', '#e07b39', '#7fb8e8'];
export const GOAL_COINS = 500; // earn this much by the end of Autumn to win the Harvest Festival
export const FESTIVAL_DAY = 31; // day 31 starts after Autumn ends (day 30)
export const LAST_DAY = 40; // end of Winter

// Crop table: each crop is a distinct look, value, grow time and season taste.
export const CROPS = {
  carrot: {
    name: 'Carrot', cost: 5, sell: 12, growSeconds: 20,
    seasonMult: { Spring: 1.0, Summer: 1.1, Autumn: 0.9, Winter: 0.4 },
    leaf: '#3f9e3f', body: '#ff8c2e', desc: 'Quick and hardy',
  },
  tomato: {
    name: 'Tomato', cost: 8, sell: 20, growSeconds: 30,
    seasonMult: { Spring: 1.0, Summer: 1.3, Autumn: 0.8, Winter: 0.0 },
    leaf: '#2e7d32', body: '#e53935', desc: 'Loves the summer sun',
  },
  sunflower: {
    name: 'Sunflower', cost: 10, sell: 25, growSeconds: 25,
    seasonMult: { Spring: 0.9, Summer: 1.3, Autumn: 0.9, Winter: 0.3 },
    leaf: '#4c8c2b', body: '#ffcf3f', desc: 'Tall and sunny',
  },
  strawberry: {
    name: 'Strawberry', cost: 12, sell: 30, growSeconds: 35,
    seasonMult: { Spring: 1.2, Summer: 1.0, Autumn: 0.7, Winter: 0.0 },
    leaf: '#2f7d32', body: '#ef2d5e', desc: 'Sweet spring berry',
  },
  pumpkin: {
    name: 'Pumpkin', cost: 15, sell: 40, growSeconds: 45,
    seasonMult: { Spring: 0.8, Summer: 1.0, Autumn: 1.3, Winter: 0.2 },
    leaf: '#3e7d2c', body: '#ff7f11', desc: 'Autumn prize crop',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'strawberry', 'pumpkin'];

// Garden geometry: 4 beds x 6 plots = 24 plots.
export const GARDEN = {
  x: 36, y: 80, plotW: 118, plotH: 92, gapX: 10, gapY: 12,
  beds: 4, cols: 6,
  bedNames: ['Bed A — Herbs', 'Bed B — Roots', 'Bed C — Fruits', 'Bed D — Giants'],
};
export const RIGHT_PANEL = { x: 836, y: 80, w: 408, h: 444 };
export const WELL = { x: 836, y: 80, w: 196, h: 140 };
export const BOTTOM_BAR = { y: 540, h: 164 };
export const WATER = { max: 100, perWater: 8, refillCost: 0 };
export const MOISTURE = { waterAdd: 55, dryPerSec: 2.2, summerDry: 3.2, rainPerSec: 9, witherAfterSec: 25 };

export const COLORS = {
  sky: '#bfe8ff',
  grass: '#79c25a',
  grassDark: '#5da843',
  soil: '#7a5230',
  soilWet: '#4e3018',
  soilDry: '#9c7448',
  bedWood: '#8a5a2b',
  topBar: '#2f5d23',
  topBarDark: '#24491b',
  panel: '#fff8e7',
  panelEdge: '#d8b878',
  hudText: '#ffffff',
  dim: '#dce8d2',
  gold: '#ffd319',
  accent: '#ffcf3f',
  warn: '#ff5d5d',
  ink: '#2b3a24',
};

export const START = {
  coins: 40,
  seeds: { carrot: 3, tomato: 2, sunflower: 1, strawberry: 1, pumpkin: 0 },
};
