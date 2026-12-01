// SUNPETAL GARDEN — world state and rules: plots, crops, seasons, weather,
// pests, weeds, bees, the economy, and every player action. The renderer only
// draws this state; the shot stager only calls these same functions.
import {
  VIEW, DAY_LENGTH, DAYS_PER_SEASON, SEASONS, SEASON_COLORS, CROPS, CROP_ORDER,
  GARDEN, WELL, BOTTOM_BAR, WATER, MOISTURE, GOAL_COINS, FESTIVAL_DAY, LAST_DAY, START,
} from './config.js';
import { chance, pick, range } from './random.js';
import { sfx } from './audio.js';

export { SEASONS, SEASON_COLORS, CROPS, CROP_ORDER, GOAL_COINS };

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function seasonIndexOf(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function plotRect(bed, col) {
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + bed * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function createState(rng, best) {
  const plots = [];
  for (let bed = 0; bed < GARDEN.beds; bed += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const r = plotRect(bed, col);
      plots.push({
        bed, col, x: r.x, y: r.y, w: r.w, h: r.h,
        crop: null, // { type, growth 0..1, moisture 0..100, dryTime, pest, beeBoost, sparkle }
        weed: false,
      });
    }
  }
  return {
    rng,
    plots,
    phase: 'title', // title | play | paused | over
    time: 0,
    day: 1,
    dayTime: 0,
    coins: START.coins,
    seeds: { ...START.seeds },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, strawberry: 0, pumpkin: 0 },
    selected: 'carrot',
    water: WATER.max,
    weather: 'sunny', // sunny | cloudy | rain
    weatherTimer: 14,
    totalEarned: 0,
    totalHarvested: 0,
    totalPlanted: 0,
    pestsShooed: 0,
    weedsPulled: 0,
    dayCoins: 0,
    dayHarvested: 0,
    daySummary: '',
    toasts: [], // { text, t, life }
    particles: [], // { x, y, vx, vy, t, life, kind, size, color }
    floats: [], // { x, y, text, t, life, color }
    bees: [
      { x: 300, y: 140, t: 0, speed: 0.7 },
      { x: 700, y: 220, t: 2.4, speed: 0.55 },
    ],
    beeTimer: 18,
    pestTimer: 16,
    weedTimer: 11,
    waterCooldown: 0,
    gardener: { x: VIEW.width / 2, y: 380 },
    wateringAnim: 0, // seconds left of the watering-can pour animation
    won: false,
    overReason: '',
    endless: false,
    best: best || 0,
    rainDrops: [],
  };
}

export function resetRun(state, rng) {
  const fresh = createState(rng, state.best);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

export function toast(state, text) {
  state.toasts.push({ text, t: 0, life: 3.2 });
  if (state.toasts.length > 3) state.toasts.shift();
}

export function sparkle(state, x, y, n, color) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x: x + range(state.rng, -18, 18), y: y + range(state.rng, -10, 10),
      vx: range(state.rng, -12, 12), vy: range(state.rng, -28, -6),
      t: 0, life: range(state.rng, 0.5, 0.9), kind: 'spark', size: range(state.rng, 2, 4.5),
      color: color || '#ffd319',
    });
  }
}

export function droplets(state, x, y, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x: x + range(state.rng, -14, 14), y,
      vx: range(state.rng, -8, 8), vy: range(state.rng, 60, 130),
      t: 0, life: range(state.rng, 0.35, 0.6), kind: 'drop', size: range(state.rng, 2, 3.5),
      color: '#4db2ff',
    });
  }
}

export function floatText(state, x, y, text, color) {
  state.floats.push({ x, y, text, t: 0, life: 1.4, color: color || '#ffd319' });
}

export function growthStage(crop) {
  if (!crop) return 'empty';
  if (crop.withered) return 'withered';
  if (crop.growth >= 1) return 'mature';
  if (crop.growth >= 0.75) return 'growing3';
  if (crop.growth >= 0.35) return 'growing';
  if (crop.growth >= 0.05) return 'sprout';
  return 'seed';
}

// ---- player actions (each returns true when it did something) ----

export function plantPlot(state, plot) {
  const type = state.selected;
  if (plot.crop || plot.weed) return false;
  if ((state.seeds[type] || 0) <= 0) {
    toast(state, `No ${CROPS[type].name} seeds — buy more below!`);
    sfx.denied();
    return false;
  }
  state.seeds[type] -= 1;
  plot.crop = { type, growth: 0, moisture: 45, dryTime: 0, pest: false, beeBoost: 0, sparkle: 0 };
  state.totalPlanted += 1;
  sparkle(state, plot.x + plot.w / 2, plot.y + plot.h / 2, 5, '#9fe870');
  sfx.plant();
  return true;
}

export function waterPlot(state, plot, silent) {
  if (!plot.crop || plot.crop.withered) return false;
  if (state.water < WATER.perWater) {
    if (!silent) { toast(state, 'Can is empty — click the well to refill!'); sfx.denied(); }
    return false;
  }
  state.water -= WATER.perWater;
  plot.crop.moisture = Math.min(100, plot.crop.moisture + MOISTURE.waterAdd);
  plot.crop.dryTime = 0;
  state.wateringAnim = 0.45;
  droplets(state, plot.x + plot.w / 2, plot.y + 8, 10);
  if (!silent) sfx.water();
  return true;
}

export function harvestPlot(state, plot) {
  const crop = plot.crop;
  if (!crop || crop.growth < 1 || crop.withered) return false;
  const def = CROPS[crop.type];
  state.coins += def.sell;
  state.totalEarned += def.sell;
  state.dayCoins += def.sell;
  state.harvest[crop.type] += 1;
  state.totalHarvested += 1;
  state.dayHarvested += 1;
  sparkle(state, plot.x + plot.w / 2, plot.y + plot.h / 2, 14, '#ffd319');
  floatText(state, plot.x + plot.w / 2, plot.y + 10, `+${def.sell} coins`, '#ffd319');
  plot.crop = null;
  sfx.harvest();
  sfx.coin();
  if (state.coins > state.best) state.best = state.coins;
  return true;
}

export function clearWithered(state, plot) {
  if (!plot.crop || !plot.crop.withered) return false;
  plot.crop = null;
  sparkle(state, plot.x + plot.w / 2, plot.y + plot.h / 2, 6, '#b0a89a');
  sfx.weed();
  return true;
}

export function buySeed(state, type) {
  const def = CROPS[type];
  if (state.coins < def.cost) {
    toast(state, `Need ${def.cost} coins for ${def.name} seeds`);
    sfx.denied();
    return false;
  }
  state.coins -= def.cost;
  state.seeds[type] = (state.seeds[type] || 0) + 1;
  state.selected = type;
  sfx.buy();
  return true;
}

export function refillWater(state) {
  if (state.water >= WATER.max) return false;
  state.water = WATER.max;
  sparkle(state, WELL.x + WELL.w / 2, WELL.y + 40, 10, '#4db2ff');
  sfx.refill();
  toast(state, 'Watering can refilled at the well!');
  return true;
}

export function plotAt(state, x, y) {
  for (const p of state.plots) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p;
  }
  return null;
}

export function seedSlotAt(x, y) {
  if (y < BOTTOM_BAR.y + 8 || y > BOTTOM_BAR.y + BOTTOM_BAR.h - 8) return null;
  const slotW = 200, gap = 12, x0 = 36;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const sx = x0 + i * (slotW + gap);
    if (x >= sx && x <= sx + slotW) return { type: CROP_ORDER[i], x: sx, buy: y > BOTTOM_BAR.y + 118 };
  }
  return null;
}

export function endDayButtonAt(x, y) {
  return x >= 1100 && x <= 1244 && y >= BOTTOM_BAR.y + 16 && y <= BOTTOM_BAR.y + 96;
}

// One click, resolved in priority order: well > end-day > seed shop > plot.
export function handleClick(state, x, y) {
  if (state.phase !== 'play') return false;
  if (x >= WELL.x && x <= WELL.x + WELL.w && y >= WELL.y && y <= WELL.y + WELL.h) {
    return refillWater(state);
  }
  if (endDayButtonAt(x, y)) {
    endDay(state);
    return true;
  }
  const slot = seedSlotAt(x, y);
  if (slot) {
    if (slot.buy) return buySeed(state, slot.type);
    state.selected = slot.type;
    sfx.buy();
    return true;
  }
  const plot = plotAt(state, x, y);
  if (!plot) return false;
  if (plot.weed) {
    plot.weed = false;
    state.weedsPulled += 1;
    sparkle(state, plot.x + plot.w / 2, plot.y + plot.h / 2, 8, '#7ec850');
    sfx.weed();
    return true;
  }
  if (plot.crop && plot.crop.withered) return clearWithered(state, plot);
  if (plot.crop && plot.crop.pest) {
    plot.crop.pest = false;
    state.pestsShooed += 1;
    sparkle(state, plot.x + plot.w / 2, plot.y + plot.h / 2, 8, '#ffb02e');
    floatText(state, plot.x + plot.w / 2, plot.y + 10, 'Pest shooed!', '#ffb02e');
    sfx.pest();
    return true;
  }
  if (plot.crop && plot.crop.growth >= 1) return harvestPlot(state, plot);
  if (plot.crop) return waterPlot(state, plot);
  return plantPlot(state, plot);
}

// ---- day / season / weather ----

export function endDay(state) {
  const season = seasonOf(state.day);
  state.daySummary = `Day ${state.day} (${season}) — earned ${state.dayCoins} coins, harvested ${state.dayHarvested} crops`;
  toast(state, `Day ${state.day} done! +${state.dayCoins} coins, ${state.dayHarvested} harvested`);
  state.dayCoins = 0;
  state.dayHarvested = 0;
  state.day += 1;
  state.dayTime = 0;
  rollWeather(state);
  sfx.dayChime();
  if (state.day === FESTIVAL_DAY && state.totalEarned >= GOAL_COINS) {
    endGame(state, true, 'Harvest Festival goal reached!');
    return;
  }
  if (state.day > LAST_DAY) {
    endGame(state, state.totalEarned >= GOAL_COINS, state.totalEarned >= GOAL_COINS ? 'A full year of harvests!' : 'The year is over.');
  }
}

export function endGame(state, won, reason) {
  state.phase = 'over';
  state.won = won;
  state.overReason = reason;
  try { localStorage.setItem('sunpetal-best', String(state.best)); } catch { /* no storage */ }
  if (won) sfx.win();
}

export function rollWeather(state) {
  const r = state.rng();
  state.weather = r < 0.55 ? 'sunny' : r < 0.8 ? 'cloudy' : 'rain';
  state.weatherTimer = range(state.rng, 12, 20);
  if (state.weather === 'rain') {
    toast(state, 'Rain! Free watering for every crop');
    sfx.rain();
  }
}

function spawnPest(state) {
  const growing = state.plots.filter((p) => p.crop && !p.crop.withered && p.crop.growth < 1 && !p.crop.pest);
  if (growing.length === 0) return;
  const plot = pick(state.rng, growing);
  plot.crop.pest = true;
  toast(state, `Aphids on your ${CROPS[plot.crop.type].name}! Click the plot to shoo them`);
  sfx.pest();
}

function spawnWeed(state) {
  const empty = state.plots.filter((p) => !p.crop && !p.weed);
  if (empty.length === 0) return;
  const plot = pick(state.rng, empty);
  plot.weed = true;
}

function pollinate(state) {
  const growing = state.plots.filter((p) => p.crop && !p.crop.withered && p.crop.growth < 1);
  if (growing.length === 0) return;
  const plot = pick(state.rng, growing);
  plot.crop.beeBoost = 6; // seconds of 1.5x growth
  plot.crop.sparkle = 1.2;
  sparkle(state, plot.x + plot.w / 2, plot.y + 20, 10, '#ffe66d');
  toast(state, `A bee pollinated your ${CROPS[plot.crop.type].name}!`);
  sfx.bee();
}

// ---- simulation step ----

export function stepWorld(state, dt, input) {
  state.time += dt;
  // Particles / floats / toasts always age.
  for (const p of state.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  state.particles = state.particles.filter((p) => p.t < p.life);
  for (const f of state.floats) { f.t += dt; f.y -= 26 * dt; }
  state.floats = state.floats.filter((f) => f.t < f.life);
  for (const t of state.toasts) t.t += dt;
  state.toasts = state.toasts.filter((t) => t.t < t.life);
  if (state.wateringAnim > 0) state.wateringAnim -= dt;
  // Bees wander over the garden.
  for (const bee of state.bees) {
    bee.t += dt * bee.speed;
    bee.x = 200 + 420 * (0.5 + 0.5 * Math.sin(bee.t * 0.9));
    bee.y = 130 + 90 * (0.5 + 0.5 * Math.sin(bee.t * 1.7 + 1.3));
  }
  // Gardener follows the mouse.
  if (input && input.mouse && input.mouse.inside) {
    state.gardener.x = input.mouse.x;
    state.gardener.y = input.mouse.y;
  }

  if (state.phase !== 'play') return;

  const season = seasonOf(state.day);
  const dryRate = season === 'Summer' ? MOISTURE.summerDry : MOISTURE.dryPerSec;

  // Day timer.
  state.dayTime += dt;
  if (state.dayTime >= DAY_LENGTH) endDay(state);
  if (state.phase !== 'play') return;

  // Weather.
  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) rollWeather(state);
  if (state.weather === 'rain' && chance(state.rng, dt * 20)) {
    state.rainDrops.push({ x: range(state.rng, 0, 1280), y: -10, vy: range(state.rng, 380, 520) });
  }
  for (const d of state.rainDrops) d.y += d.vy * dt;
  state.rainDrops = state.rainDrops.filter((d) => d.y < 720);
  if (state.rainDrops.length > 90) state.rainDrops.length = 90;

  // Hold-to-water: holding the mouse over a planted plot waters it steadily.
  state.waterCooldown -= dt;
  if (input && input.mouse && input.mouse.down && state.waterCooldown <= 0) {
    const plot = plotAt(state, input.mouse.x, input.mouse.y);
    if (plot && plot.crop && !plot.crop.withered && plot.crop.growth < 1) {
      if (waterPlot(state, plot, true)) { state.waterCooldown = 0.5; sfx.water(); }
    }
  }

  // Crops grow when moist; dry out; wither if dry too long.
  for (const plot of state.plots) {
    const crop = plot.crop;
    if (!crop) continue;
    if (crop.withered) continue;
    if (state.weather === 'rain') crop.moisture = Math.min(100, crop.moisture + MOISTURE.rainPerSec * dt);
    else crop.moisture = Math.max(0, crop.moisture - dryRate * dt);
    if (crop.sparkle > 0) crop.sparkle -= dt;
    if (crop.beeBoost > 0) crop.beeBoost -= dt;
    if (crop.moisture > 10 && crop.growth < 1) {
      const def = CROPS[crop.type];
      const seasonMult = def.seasonMult[season] ?? 1;
      if (seasonMult > 0) {
        let rate = (1 / def.growSeconds) * seasonMult;
        if (crop.pest) rate *= 0.35;
        if (crop.beeBoost > 0) rate *= 1.5;
        crop.growth = Math.min(1, crop.growth + rate * dt);
        if (crop.growth >= 1 && crop.sparkle <= 0) {
          crop.sparkle = 999; // mature crops keep sparkling until harvested
          sparkle(state, plot.x + plot.w / 2, plot.y + 16, 8, '#ffd319');
        }
      }
    }
    if (crop.moisture <= 0 && crop.growth < 1) {
      crop.dryTime += dt;
      if (crop.dryTime >= MOISTURE.witherAfterSec) {
        crop.withered = true;
        toast(state, `A ${CROPS[crop.type].name} withered from thirst! Click it to clear`);
        sfx.wither();
      }
    } else {
      crop.dryTime = 0;
    }
  }

  // Pests, weeds, bees on their own timers.
  state.pestTimer -= dt;
  if (state.pestTimer <= 0) { spawnPest(state); state.pestTimer = range(state.rng, 14, 24); }
  state.weedTimer -= dt;
  if (state.weedTimer <= 0) { spawnWeed(state); state.weedTimer = range(state.rng, 9, 16); }
  state.beeTimer -= dt;
  if (state.beeTimer <= 0) { pollinate(state); state.beeTimer = range(state.rng, 16, 26); }
}
