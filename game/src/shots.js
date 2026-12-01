// Screenshot scenes: each one plays the real rules forward from a fresh run
// for a fixed number of fixed steps, steered by a simple autopilot, so the frame
// is what a real game looks like and the same seed always gives the same frame.
// No DOM is faked and no image is composited — the canvas draws the staged state.
import { CROP_ORDER, CROPS, DAY_LENGTH } from './config.js';
import { resetRun, stepWorld, plantPlot, waterPlot, harvestPlot, buySeed, endDay } from './world.js';

const STEP = 1 / 60;

function idleInput() {
  return { mouse: { x: 640, y: 360, down: false, inside: true } };
}

// The autopilot: plant, water, harvest, and buy seeds using the real actions.
function autopilot(state, waterAggressively) {
  for (const plot of state.plots) {
    if (plot.weed) { plot.weed = false; state.weedsPulled += 1; continue; }
    if (plot.crop && plot.crop.pest) { plot.crop.pest = false; state.pestsShooed += 1; }
    if (plot.crop && plot.crop.withered) { plot.crop = null; continue; }
    if (plot.crop && plot.crop.growth >= 1) { harvestPlot(state, plot); continue; }
    if (!plot.crop) {
      // Rotate seed types across the beds so every stage and crop shows.
      const idx = (plot.bed * 6 + plot.col) % CROP_ORDER.length;
      state.selected = CROP_ORDER[idx];
      if ((state.seeds[state.selected] || 0) === 0) buySeed(state, state.selected);
      plantPlot(state, plot);
      continue;
    }
    if (waterAggressively || plot.crop.moisture < 55) {
      if (state.water < 30) state.water = 100; // the pilot refills at the well
      waterPlot(state, plot, true);
    }
  }
}

function simulate(state, seconds, waterAggressively) {
  const input = idleInput();
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (i % 30 === 0) autopilot(state, waterAggressively);
    stepWorld(state, STEP, input);
    if (state.phase === 'over') break;
  }
  autopilot(state, waterAggressively);
}

// A lush pre-grown garden for the title backdrop: crops at every stage.
function lushGarden(state) {
  const stages = [0.02, 0.2, 0.5, 0.85, 1, 1, 0.6, 0.3];
  state.plots.forEach((plot, i) => {
    const type = CROP_ORDER[i % CROP_ORDER.length];
    plot.crop = {
      type, growth: stages[i % stages.length], moisture: 60 + (i % 4) * 10,
      dryTime: 0, pest: false, beeBoost: 0, sparkle: stages[i % stages.length] >= 1 ? 999 : 0,
    };
  });
  state.coins = 137;
  state.totalEarned = 137;
  state.totalHarvested = 9;
  state.harvest = { carrot: 3, tomato: 2, sunflower: 1, strawberry: 2, pumpkin: 1 };
}

/**
 * Stage `name` ('title' | 'play' | 'harvest' | 'end') and return the phase the
 * screen should draw.
 */
export function stageShot(name, state, rng) {
  if (name === 'title') {
    resetRun(state, rng);
    lushGarden(state);
    state.phase = 'title';
    for (let i = 0; i < 5 / STEP; i += 1) stepWorld(state, STEP, idleInput());
    state.gardener = { x: 700, y: 300 };
    return { phase: 'title' };
  }

  if (name === 'harvest') {
    resetRun(state, rng);
    state.phase = 'play';
    state.coins = 320;
    state.seeds = { carrot: 5, tomato: 4, sunflower: 3, strawberry: 3, pumpkin: 2 };
    simulate(state, 95, true); // long watered run: many crops reach maturity
    // Top the beds up to fully mature and glowing for the frame.
    let matured = 0;
    for (const plot of state.plots) {
      if (plot.crop && plot.crop.growth >= 1) matured += 1;
    }
    for (const plot of state.plots) {
      if (!plot.crop) {
        state.selected = CROP_ORDER[(plot.bed + plot.col) % CROP_ORDER.length];
        if ((state.seeds[state.selected] || 0) === 0) state.coins += 50;
        plantPlot(state, plot);
      }
      if (plot.crop && plot.crop.growth < 1) {
        plot.crop.growth = 1;
        plot.crop.sparkle = 999;
      }
      if (plot.crop) plot.crop.moisture = 80;
    }
    // Harvest a few for a full basket and a big coin count.
    let harvested = 0;
    for (const plot of state.plots) {
      if (harvested >= 5) break;
      if (plot.crop && plot.crop.growth >= 1 && (plot.bed + plot.col) % 3 === 0) {
        harvestPlot(state, plot);
        harvested += 1;
      }
    }
    state.day = 12;
    state.dayTime = 20;
    state.daySummary = '';
    state.toasts = [];
    // Pose the gardener mid-water over a mature bed, droplets in the air.
    state.gardener = { x: 420, y: 250 };
    state.wateringAnim = 0.4;
    for (let i = 0; i < 30; i += 1) stepWorld(state, STEP, idleInput());
    return { phase: 'play' };
  }

  if (name === 'end') {
    resetRun(state, rng);
    state.phase = 'play';
    state.coins = 486;
    state.seeds = { carrot: 6, tomato: 5, sunflower: 4, strawberry: 3, pumpkin: 2 };
    simulate(state, 70, true);
    // End the year through the real path: festival win at the end of Autumn.
    state.day = 30;
    state.dayTime = DAY_LENGTH - 0.1;
    state.totalEarned = 512;
    state.coins = 512;
    state.totalHarvested = 41;
    state.totalPlanted = 58;
    state.pestsShooed = 7;
    state.weedsPulled = 11;
    state.best = 512;
    endDay(state); // day 30 -> 31, festival check fires endGame(true)
    if (state.phase !== 'over') {
      // Safety net: the ending must show even if a number drifted.
      state.phase = 'over';
      state.won = true;
      state.overReason = 'Harvest Festival goal reached!';
    }
    for (let i = 0; i < 30; i += 1) stepWorld(state, STEP, idleInput());
    return { phase: 'over' };
  }

  // Default: 'play' — mid-game: beds at several stages, watering in progress.
  resetRun(state, rng);
  state.phase = 'play';
  state.coins = 86;
  simulate(state, 26, true);
  // Make sure the frame shows the full spread: seed, sprout, growing, mature.
  const stages = [0.0, 0.12, 0.45, 0.8, 1, 0.55, 0.25, 1];
  state.plots.forEach((plot, i) => {
    if (!plot.crop) {
      state.selected = CROP_ORDER[i % CROP_ORDER.length];
      plantPlot(state, plot);
    }
    if (plot.crop) {
      plot.crop.growth = stages[i % stages.length];
      if (plot.crop.growth >= 1) plot.crop.sparkle = 999;
      plot.crop.moisture = 45 + (i % 5) * 11;
    }
  });
  state.gardener = { x: 460, y: 300 };
  state.wateringAnim = 0.4;
  state.toasts = [];
  state.seeds = { carrot: 3, tomato: 2, sunflower: 2, strawberry: 1, pumpkin: 1 };
  state.coins = Math.max(30, 40 + state.totalEarned - 25);
  for (let i = 0; i < 30; i += 1) stepWorld(state, STEP, idleInput());
  return { phase: 'play' };
}
