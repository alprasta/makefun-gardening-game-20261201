// SUNPETAL GARDEN — game loop, states and the screenshot hook.
// Wires config + input + audio + world + render together. The loop runs on a
// fixed 1/60 s step so a seeded run replays identically every time.
import { VIEW, CROP_ORDER, CROPS } from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { unlockAudio, setMuted } from './audio.js';
import { createState, resetRun, stepWorld, handleClick, buySeed, refillWater, endDay } from './world.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '20261201') >>> 0;
const shotName = params.get('shot');
const rng = makeRng(seed);

let best = 0;
try { best = Number(localStorage.getItem('sunpetal-best') || '0') || 0; } catch { /* no storage */ }

const state = createState(rng, best);
const input = createInput(canvas);

let muted = false;
let accumulator = 0;
let last = performance.now();
let shotReady = false;

function startRun() {
  resetRun(state, rng);
  state.phase = 'play';
  unlockAudio();
}

function togglePause() {
  if (state.phase === 'play') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'play';
}

function step(dt) {
  if (state.phase === 'play') stepWorld(state, dt, input);
  else stepWorld(state, dt, input); // ambient motion (bees, particles) on every screen
}

function handleKeys() {
  if (input.wasPressed('Enter') || input.wasPressed('NumpadEnter')) {
    if (state.phase === 'title') startRun();
    else if (state.phase === 'over') startRun();
    unlockAudio();
  }
  if (input.wasPressed('KeyR')) {
    if (state.phase === 'over' || state.phase === 'paused') startRun();
    else if (state.phase === 'play') refillWater(state);
  }
  if (input.wasPressed('KeyP') || input.wasPressed('Escape')) togglePause();
  if (input.wasPressed('KeyM')) {
    muted = !muted;
    setMuted(muted);
  }
  if (input.wasPressed('KeyN') && state.phase === 'play') endDay(state);
  if (input.wasPressed('KeyB') && state.phase === 'play') buySeed(state, state.selected);
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (input.wasPressed(`Digit${i + 1}`)) state.selected = CROP_ORDER[i];
  }
  if (input.mouse.down && state.phase === 'title') {
    startRun();
    input.mouse.down = false;
  }
}

function handleClicks() {
  let click;
  while ((click = input.takeClick())) {
    if (state.phase === 'title') { startRun(); continue; }
    if (state.phase === 'over') continue;
    handleClick(state, click.x, click.y);
    unlockAudio();
  }
}

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  handleKeys();
  handleClicks();
  while (accumulator >= STEP) {
    step(STEP);
    accumulator -= STEP;
  }
  draw(ctx, state);
  input.endFrame();
  if (!shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// Screenshot mode: stage a real scene through the game's own code paths, then
// freeze it. The driver waits for window.__shotReady before capturing.
if (shotName) {
  const staged = stageShot(shotName, state, rng, input);
  state.phase = staged.phase;
  for (let i = 0; i < 30; i += 1) step(STEP); // let particles/bees settle one half-second
  draw(ctx, state);
  window.__shotReady = true;
  shotReady = true;
  // Keep rendering so the frame stays live, but do not advance gameplay.
  requestAnimationFrame(function hold() {
    draw(ctx, state);
    requestAnimationFrame(hold);
  });
} else {
  requestAnimationFrame(frame);
}

// Playtest + debugging handle: the driver reads state through this, never by DOM.
window.__garden = {
  state,
  start: startRun,
  step: (n = 1) => { for (let i = 0; i < n; i += 1) step(STEP); },
  click: (x, y) => handleClick(state, x, y),
  get phase() { return state.phase; },
};
