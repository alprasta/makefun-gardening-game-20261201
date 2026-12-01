// SUNPETAL GARDEN — canvas drawing: sky, beds, crops at every growth stage,
// the gardener's watering can, the HUD, seed shop, season calendar, weather,
// and the title / pause / game-over screens.
import {
  VIEW, DAY_LENGTH, DAYS_PER_SEASON, SEASONS, SEASON_COLORS, CROPS, CROP_ORDER,
  GARDEN, RIGHT_PANEL, WELL, BOTTOM_BAR, WATER, GOAL_COINS,
} from './config.js';
import { seasonOf, dayInSeason, seasonIndexOf, growthStage } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffd319';
  circle(ctx, x, y, r);
  ctx.strokeStyle = '#c8930a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c8930a';
  ctx.font = `bold ${Math.round(r * 1.1)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 1);
}

// ---- crop drawings (one per type, per stage) ----

function drawLeaves(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x - s * 0.45, y - s * 0.2, s * 0.5, s * 0.22, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + s * 0.45, y - s * 0.2, s * 0.5, s * 0.22, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - s * 0.5, s * 0.35, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
}

function drawCrop(ctx, type, stage, cx, cy, s, t) {
  const def = CROPS[type];
  if (stage === 'seed') {
    ctx.fillStyle = '#e8d8a8';
    circle(ctx, cx - 6, cy + 4, 2.5); circle(ctx, cx + 5, cy + 2, 2.5); circle(ctx, cx, cy + 7, 2.5);
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = def.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy - 4); ctx.stroke();
    drawLeaves(ctx, cx, cy - 6, 9, def.leaf);
    return;
  }
  if (stage === 'withered') {
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx - 4, cy - 10); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx + 5, cy - 8); ctx.stroke();
    ctx.fillStyle = '#a08c5f';
    ctx.beginPath(); ctx.ellipse(cx - 6, cy - 10, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 6, cy - 8, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // growing / growing3 / mature share a plant body; mature adds fruit + glow.
  const tall = type === 'sunflower';
  const h = tall ? s * 1.5 : s;
  ctx.strokeStyle = def.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy - h * 0.5); ctx.stroke();
  drawLeaves(ctx, cx, cy - h * 0.25, stage === 'growing' ? 12 : 16, def.leaf);
  if (stage === 'growing') return;
  if (stage === 'growing3') {
    // buds: small unripe fruit
    ctx.fillStyle = def.body;
    ctx.globalAlpha = 0.75;
    circle(ctx, cx - 8, cy - h * 0.3, 4); circle(ctx, cx + 8, cy - h * 0.35, 4);
    ctx.globalAlpha = 1;
    return;
  }
  // mature fruit, with a gentle pulse
  const pulse = 1 + 0.06 * Math.sin(t * 4 + cx);
  ctx.save();
  ctx.translate(cx, cy - h * 0.45);
  ctx.scale(pulse, pulse);
  if (type === 'carrot') {
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
    drawLeaves(ctx, 0, -10, 10, '#3f9e3f');
  } else if (type === 'tomato') {
    ctx.fillStyle = '#e53935';
    circle(ctx, -9, 0, 8); circle(ctx, 9, -2, 8); circle(ctx, 0, 6, 9);
    ctx.fillStyle = '#ff8a80'; circle(ctx, -11, -3, 2.5); circle(ctx, -2, 3, 2.5);
  } else if (type === 'pumpkin') {
    ctx.fillStyle = '#ff7f11';
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d95f00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-8, 2, -5, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -8); ctx.quadraticCurveTo(8, 2, 5, 12); ctx.stroke();
  } else if (type === 'sunflower') {
    ctx.fillStyle = '#ffcf3f';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 12, Math.sin(a) * 12 - 6, 6, 3.5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7a4a12'; circle(ctx, 0, -6, 9);
    ctx.fillStyle = '#3d2408'; circle(ctx, -3, -8, 1.5); circle(ctx, 3, -5, 1.5); circle(ctx, 0, -2, 1.5);
  } else { // strawberry
    ctx.fillStyle = '#ef2d5e';
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(-11, 0, -7, -6); ctx.quadraticCurveTo(0, -10, 7, -6); ctx.quadraticCurveTo(11, 0, 0, 12); ctx.fill();
    ctx.fillStyle = '#ffd7e2'; circle(ctx, -4, 0, 1.4); circle(ctx, 4, 2, 1.4); circle(ctx, 0, -4, 1.4);
  }
  ctx.restore();
}

function drawSparkles(ctx, x, y, t, n) {
  ctx.fillStyle = '#fff3a0';
  for (let i = 0; i < n; i += 1) {
    const a = t * 2 + (i * 2.1);
    const sx = x + Math.cos(a) * 22;
    const sy = y + Math.sin(a * 1.3) * 12 - 6;
    const s = 2 + 1.6 * Math.sin(t * 5 + i);
    ctx.beginPath();
    ctx.moveTo(sx, sy - s); ctx.lineTo(sx + s * 0.4, sy - s * 0.4); ctx.lineTo(sx + s, sy);
    ctx.lineTo(sx + s * 0.4, sy + s * 0.4); ctx.lineTo(sx, sy + s); ctx.lineTo(sx - s * 0.4, sy + s * 0.4);
    ctx.lineTo(sx - s, sy); ctx.lineTo(sx - s * 0.4, sy - s * 0.4);
    ctx.closePath(); ctx.fill();
  }
}

// ---- the gardener + watering can (the cursor) ----

function drawGardener(ctx, state, t) {
  const g = state.gardener;
  const watering = state.wateringAnim > 0;
  ctx.save();
  // soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(g.x, g.y + 26, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  // body: green apron
  ctx.fillStyle = '#3f7d2c';
  rr(ctx, g.x - 11, g.y - 6, 22, 26, 8); ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c89b'; circle(ctx, g.x, g.y - 14, 9);
  ctx.fillStyle = '#f2cf5a';
  ctx.beginPath(); ctx.ellipse(g.x, g.y - 20, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93a'; circle(ctx, g.x, g.y - 22, 7);
  // watering can in hand, tilted while watering
  ctx.save();
  ctx.translate(g.x + 16, g.y + 2);
  ctx.rotate(watering ? -0.5 : -0.15);
  ctx.fillStyle = '#5aa9e6';
  rr(ctx, -12, -8, 22, 16, 5); ctx.fill();
  ctx.fillStyle = '#3f8fd2';
  ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(24, -12); ctx.lineTo(26, -6); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7cc0f0'; circle(ctx, 26, -9, 4);
  ctx.strokeStyle = '#3f8fd2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-14, 0, 7, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  // droplet stream while watering
  if (watering) {
    ctx.fillStyle = '#4db2ff';
    for (let i = 0; i < 5; i += 1) {
      const f = ((t * 3 + i * 0.2) % 1);
      circle(ctx, g.x + 34 + f * 10, g.y + 4 + f * 34, 2.5 - f);
    }
  }
  ctx.restore();
}

function drawBee(ctx, bee) {
  ctx.save();
  ctx.translate(bee.x, bee.y + Math.sin(bee.t * 6) * 3);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-3, -5, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, -5, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(-2, -5, 3, 10);
  ctx.restore();
}

// ---- main draw ----

export function draw(ctx, state) {
  const t = state.time;
  const season = seasonOf(state.day);
  const seasonIdx = seasonIndexOf(state.day);

  // Sky + grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  if (state.weather === 'rain') { sky.addColorStop(0, '#9fb8c8'); sky.addColorStop(1, '#c8d8de'); }
  else if (state.weather === 'cloudy') { sky.addColorStop(0, '#a8d4ee'); sky.addColorStop(1, '#d8ecd8'); }
  else { sky.addColorStop(0, '#8fd0ff'); sky.addColorStop(1, '#dff5c8'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun / cloud
  if (state.weather !== 'rain') {
    ctx.fillStyle = '#ffdf4d';
    circle(ctx, 1180, 120, 30);
    ctx.fillStyle = 'rgba(255,223,77,0.35)';
    circle(ctx, 1180, 120, 42);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.ellipse(240, 66, 70, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(300, 74, 50, 13, 0, 0, Math.PI * 2); ctx.fill();
  if (state.weather === 'cloudy' || state.weather === 'rain') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(640, 58, 80, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(940, 70, 60, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Grass field.
  ctx.fillStyle = season === 'Winter' ? '#cfe3d8' : '#79c25a';
  ctx.fillRect(0, 58, VIEW.width, 662);
  ctx.fillStyle = season === 'Winter' ? '#bcd6c4' : '#6ab34e';
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 97) % 1280;
    const gy = 70 + ((i * 53) % 440);
    ctx.beginPath(); ctx.ellipse(gx, gy, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Flower dots on the grass edges.
  const flowerColors = ['#ff7eb6', '#ffffff', '#ffd319', '#c77dff'];
  for (let i = 0; i < 14; i += 1) {
    const fx = 20 + ((i * 173) % 760);
    const fy = 66 + ((i * 37) % 14);
    ctx.fillStyle = flowerColors[i % 4];
    circle(ctx, fx, fy, 3);
  }

  drawTopBar(ctx, state, season, seasonIdx);
  drawBeds(ctx, state, t);
  drawRightPanel(ctx, state, season);
  drawBottomBar(ctx, state);
  drawBeesAndRain(ctx, state);
  drawParticles(ctx, state);
  drawToasts(ctx, state);

  if (state.phase === 'play' || state.phase === 'title') drawGardener(ctx, state, t);
  if (state.phase === 'title') drawTitle(ctx, state, t);
  if (state.phase === 'paused') drawPause(ctx, state);
  if (state.phase === 'over') drawOver(ctx, state);
}

function drawTopBar(ctx, state, season, seasonIdx) {
  ctx.fillStyle = '#2f5d23';
  ctx.fillRect(0, 0, VIEW.width, 58);
  ctx.fillStyle = '#24491b';
  ctx.fillRect(0, 52, VIEW.width, 6);
  // Title + coins
  text(ctx, '🌻 SUNPETAL GARDEN', 16, 30, 22, '#ffffff');
  coinIcon(ctx, 300, 29, 12);
  text(ctx, `${state.coins}`, 318, 30, 22, '#ffd319');
  text(ctx, 'coins', 318 + String(state.coins).length * 13, 32, 13, '#dce8d2', 'left', 'normal');
  // Water meter
  text(ctx, '💧 Water', 430, 22, 13, '#bfe3ff');
  ctx.fillStyle = '#1d3a14';
  rr(ctx, 430, 30, 150, 14, 7); ctx.fill();
  ctx.fillStyle = state.water < 25 ? '#ff5d5d' : '#4db2ff';
  rr(ctx, 432, 32, Math.max(10, 146 * (state.water / WATER.max)), 10, 5); ctx.fill();
  text(ctx, `${Math.round(state.water)}%`, 588, 37, 13, '#ffffff');
  // Day + goal progress
  text(ctx, `Day ${state.day} of ${season}  ·  ${Math.max(0, Math.ceil(DAY_LENGTH - state.dayTime))}s left`, 640, 22, 15, '#ffffff');
  const goalFrac = Math.min(1, state.totalEarned / GOAL_COINS);
  ctx.fillStyle = '#1d3a14';
  rr(ctx, 640, 32, 190, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd319';
  rr(ctx, 642, 34, Math.max(8, 186 * goalFrac), 8, 4); ctx.fill();
  text(ctx, `Festival goal ${state.totalEarned}/${GOAL_COINS}`, 640, 52, 11, '#ffe98a', 'left', 'normal');
  // Season calendar (top-right)
  const calX = 880, calW = 94;
  for (let i = 0; i < 4; i += 1) {
    const x = calX + i * (calW + 6);
    const current = i === seasonIdx;
    ctx.fillStyle = current ? SEASON_COLORS[i] : 'rgba(255,255,255,0.16)';
    rr(ctx, x, 8, calW, 42, 8); ctx.fill();
    if (current) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; rr(ctx, x, 8, calW, 42, 8); ctx.stroke(); }
    text(ctx, SEASONS[i], x + calW / 2, 21, 12, current ? '#1d2b12' : '#dce8d2', 'center');
    // day dots: 10 per season, filled for elapsed days
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const done = current ? d < dayInSeason(state.day) : i < seasonIdx;
      ctx.fillStyle = done ? (current ? '#1d2b12' : '#ffffff') : 'rgba(255,255,255,0.35)';
      circle(ctx, x + 10 + d * 8.4, 38, 3);
    }
  }
}

function drawBeds(ctx, state, t) {
  for (let bed = 0; bed < GARDEN.beds; bed += 1) {
    const y = GARDEN.y + bed * (GARDEN.plotH + GARDEN.gapY);
    // wooden bed frame
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, GARDEN.x - 8, y - 8, GARDEN.cols * (GARDEN.plotW + GARDEN.gapX) - GARDEN.gapX + 16, GARDEN.plotH + 16, 10); ctx.fill();
    ctx.fillStyle = '#6e451f';
    rr(ctx, GARDEN.x - 8, y - 8, GARDEN.cols * (GARDEN.plotW + GARDEN.gapX) - GARDEN.gapX + 16, 8, 4); ctx.fill();
  }
  for (const plot of state.plots) {
    const cx = plot.x + plot.w / 2;
    const cy = plot.y + plot.h / 2 + 6;
    // soil: darker when wet
    const wet = plot.crop ? plot.crop.moisture / 100 : 0;
    ctx.fillStyle = wet > 0.45 ? '#4e3018' : wet > 0.15 ? '#7a5230' : '#9c7448';
    rr(ctx, plot.x, plot.y, plot.w, plot.h, 8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(plot.x + 6, plot.y + plot.h - 12, plot.w - 12, 3);
    // moisture bar under the soil
    if (plot.crop && !plot.crop.withered) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, plot.x + 8, plot.y + plot.h - 10, plot.w - 16, 5, 2); ctx.fill();
      ctx.fillStyle = '#4db2ff';
      rr(ctx, plot.x + 9, plot.y + plot.h - 9, Math.max(3, (plot.w - 18) * (plot.crop.moisture / 100)), 3, 1); ctx.fill();
    }
    if (plot.weed) {
      ctx.strokeStyle = '#3f7d2c'; ctx.lineWidth = 3;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath(); ctx.moveTo(cx + dx, cy + 10); ctx.quadraticCurveTo(cx + dx - 4, cy - 6, cx + dx + 3, cy - 16); ctx.stroke();
      }
      text(ctx, '🌿 weed — click to pull', cx, plot.y + 16, 11, '#ffffff', 'center');
      continue;
    }
    if (plot.crop) {
      const stage = growthStage(plot.crop);
      drawCrop(ctx, plot.crop.type, stage, cx, cy, 30, t);
      if (plot.crop.sparkle > 0 && stage === 'mature') drawSparkles(ctx, cx, cy - 10, t, 4);
      if (stage === 'mature') {
        text(ctx, 'READY!', cx, plot.y + 14, 11, '#ffd319', 'center');
        ctx.strokeStyle = 'rgba(255,211,25,0.9)'; ctx.lineWidth = 2.5;
        rr(ctx, plot.x + 2, plot.y + 2, plot.w - 4, plot.h - 4, 8); ctx.stroke();
      }
      if (plot.crop.withered) text(ctx, 'withered — click to clear', cx, plot.y + 14, 10, '#ffd9a0', 'center');
      if (plot.crop.pest) {
        // aphids: little dark dots crawling on the plant
        ctx.fillStyle = '#2b2b2b';
        circle(ctx, cx - 10, cy - 18, 3); circle(ctx, cx + 8, cy - 24, 3); circle(ctx, cx + 2, cy - 12, 3);
        text(ctx, '🐜 aphids!', cx, plot.y + 14, 11, '#ffb02e', 'center');
      }
      const def = CROPS[plot.crop.type];
      const seasonMult = def.seasonMult[seasonOf(state.day)] ?? 1;
      if (seasonMult === 0 && stage !== 'mature') {
        text(ctx, '❄ dormant in Winter', cx, plot.y + 26, 10, '#bfe3ff', 'center');
      }
    } else {
      text(ctx, '＋ plant here', cx, cy + 2, 12, 'rgba(255,255,255,0.55)', 'center', 'normal');
    }
  }
}

function drawRightPanel(ctx, state, season) {
  const p = RIGHT_PANEL;
  // Well
  ctx.fillStyle = '#fff8e7';
  rr(ctx, WELL.x, WELL.y, WELL.w, WELL.h, 12); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 2;
  rr(ctx, WELL.x, WELL.y, WELL.w, WELL.h, 12); ctx.stroke();
  text(ctx, '💧 THE WELL', WELL.x + 14, WELL.y + 18, 14, '#2b3a24');
  ctx.fillStyle = '#4db2ff';
  ctx.beginPath(); ctx.ellipse(WELL.x + WELL.w / 2, WELL.y + 78, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f7fc2';
  ctx.beginPath(); ctx.ellipse(WELL.x + WELL.w / 2, WELL.y + 74, 52, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(WELL.x + 18, WELL.y + 44, 8, 52);
  ctx.fillRect(WELL.x + WELL.w - 26, WELL.y + 44, 8, 52);
  ctx.fillStyle = '#a06a33';
  ctx.fillRect(WELL.x + 10, WELL.y + 38, WELL.w - 20, 10);
  text(ctx, state.water >= WATER.max ? 'Can is full ✓' : 'Click to refill the can', WELL.x + WELL.w / 2, WELL.y + 122, 12, '#5a7a4a', 'center', 'normal');

  // Weather panel
  const wx = WELL.x + WELL.w + 16, ww = 196;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, wx, WELL.y, ww, WELL.h, 12); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 2;
  rr(ctx, wx, WELL.y, ww, WELL.h, 12); ctx.stroke();
  const wIcon = state.weather === 'rain' ? '🌧️' : state.weather === 'cloudy' ? '☁️' : '☀️';
  text(ctx, `${wIcon} ${state.weather.toUpperCase()}`, wx + 14, WELL.y + 20, 14, '#2b3a24');
  const wLines = state.weather === 'rain'
    ? ['Rain waters all crops', 'for free — enjoy it!']
    : state.weather === 'cloudy'
      ? ['Cloudy skies.', 'Crops dry out slowly.']
      : ['Sunny day.', 'Crops dry out faster —', 'keep watering!'];
  wLines.forEach((line, i) => text(ctx, line, wx + 14, WELL.y + 56 + i * 18, 12, '#5a6a50', 'left', 'normal'));
  text(ctx, `Season: ${season}`, wx + 14, WELL.y + 116, 12, '#2b3a24');

  // Goal panel
  const gy = WELL.y + WELL.h + 14;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, p.x, gy, p.w, 96, 12); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 2;
  rr(ctx, p.x, gy, p.w, 96, 12); ctx.stroke();
  text(ctx, '🎪 HARVEST FESTIVAL', p.x + 16, gy + 18, 14, '#2b3a24');
  text(ctx, `Earn ${GOAL_COINS} coins before Autumn ends (Day ${DAYS_PER_SEASON * 3}) to win!`, p.x + 16, gy + 40, 12, '#5a6a50', 'left', 'normal');
  text(ctx, `Earned: ${state.totalEarned}  ·  Harvested: ${state.totalHarvested}  ·  Planted: ${state.totalPlanted}`, p.x + 16, gy + 62, 12, '#2b3a24');
  text(ctx, state.daySummary || 'Tip: watered crops grow — dry crops stall and wither.', p.x + 16, gy + 82, 11, '#8a7a5a', 'left', 'normal');

  // How-to panel
  const hy = gy + 96 + 14;
  ctx.fillStyle = '#fff8e7';
  rr(ctx, p.x, hy, p.w, 176, 12); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 2;
  rr(ctx, p.x, hy, p.w, 176, 12); ctx.stroke();
  text(ctx, '🌱 HOW TO PLAY', p.x + 16, hy + 18, 14, '#2b3a24');
  const tips = [
    '1 · Pick a seed below, click an empty plot to plant it.',
    '2 · Click a growing crop (or hold the mouse) to water it.',
    '3 · Click a glowing READY crop to harvest and sell it.',
    '4 · Buy more seeds with coins — or press B for the selected one.',
    '5 · Click aphids and weeds to clear them. Bees help you grow!',
    '6 · Rain waters everything free. Winter slows most crops.',
  ];
  tips.forEach((tip, i) => text(ctx, tip, p.x + 16, hy + 42 + i * 21, 12, '#5a6a50', 'left', 'normal'));
}

function drawBottomBar(ctx, state) {
  const y = BOTTOM_BAR.y;
  ctx.fillStyle = '#2f5d23';
  ctx.fillRect(0, y, VIEW.width, BOTTOM_BAR.h);
  ctx.fillStyle = '#24491b';
  ctx.fillRect(0, y, VIEW.width, 6);
  text(ctx, 'SEED SHOP & BASKET — click a seed to select · click BUY to buy one · keys 1–5 select · B buys · R refills', 36, y + 18, 12, '#dce8d2', 'left', 'normal');
  const slotW = 200, gap = 12, x0 = 36, sy = y + 30;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const type = CROP_ORDER[i];
    const def = CROPS[type];
    const sx = x0 + i * (slotW + gap);
    const selected = state.selected === type;
    ctx.fillStyle = selected ? '#fff3c4' : '#fff8e7';
    rr(ctx, sx, sy, slotW, 124, 10); ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffd319'; ctx.lineWidth = 3; rr(ctx, sx, sy, slotW, 124, 10); ctx.stroke(); }
    // crop icon
    drawCrop(ctx, type, 'mature', sx + 34, sy + 44, 22, state.time);
    text(ctx, `${i + 1} · ${def.name}`, sx + 62, sy + 20, 15, '#2b3a24');
    text(ctx, def.desc, sx + 62, sy + 38, 11, '#7a8a72', 'left', 'normal');
    text(ctx, `Seeds: ${state.seeds[type] || 0}   Basket: ${state.harvest[type] || 0}`, sx + 14, sy + 68, 13, '#2b3a24');
    text(ctx, `grows ${def.growSeconds}s · sells ${def.sell}c`, sx + 14, sy + 88, 11, '#7a8a72', 'left', 'normal');
    // BUY button
    const afford = state.coins >= def.cost;
    ctx.fillStyle = afford ? '#3f7d2c' : '#9aa39a';
    rr(ctx, sx + 14, sy + 98, slotW - 28, 20, 6); ctx.fill();
    coinIcon(ctx, sx + 30, sy + 108, 7);
    text(ctx, `BUY 1 seed — ${def.cost} coins`, sx + 44, sy + 109, 12, '#ffffff', 'left');
  }
  // End Day button
  const bx = 1100, by = y + 30;
  ctx.fillStyle = '#e07b39';
  rr(ctx, bx, by, 144, 56, 10); ctx.fill();
  ctx.strokeStyle = '#b85f22'; ctx.lineWidth = 2;
  rr(ctx, bx, by, 144, 56, 10); ctx.stroke();
  text(ctx, 'END DAY ▶', bx + 72, by + 22, 16, '#ffffff', 'center');
  text(ctx, 'or press N', bx + 72, by + 42, 11, '#ffe8d2', 'center', 'normal');
  text(ctx, `Best coins: ${state.best}`, bx + 72, by + 74, 12, '#dce8d2', 'center', 'normal');
  text(ctx, 'P pause · M mute · R restart', bx + 72, by + 96, 11, '#dce8d2', 'center', 'normal');
}

function drawBeesAndRain(ctx, state) {
  for (const bee of state.bees) drawBee(ctx, bee);
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,160,200,0.7)';
    ctx.lineWidth = 2;
    for (const d of state.rainDrops) {
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 4, d.y + 14); ctx.stroke();
    }
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    if (p.kind === 'spark') {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.size); ctx.lineTo(p.x + p.size * 0.4, p.y - p.size * 0.4); ctx.lineTo(p.x + p.size, p.y);
      ctx.lineTo(p.x + p.size * 0.4, p.y + p.size * 0.4); ctx.lineTo(p.x, p.y + p.size); ctx.lineTo(p.x - p.size * 0.4, p.y + p.size * 0.4);
      ctx.lineTo(p.x - p.size, p.y); ctx.lineTo(p.x - p.size * 0.4, p.y - p.size * 0.4);
      ctx.closePath(); ctx.fill();
    } else {
      circle(ctx, p.x, p.y, p.size);
    }
  }
  ctx.globalAlpha = 1;
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    text(ctx, f.text, f.x, f.y, 15, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawToasts(ctx, state) {
  state.toasts.forEach((toast, i) => {
    const alpha = Math.min(1, (toast.life - toast.t) / 0.6, toast.t / 0.15 + 0.2);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const w = ctx.measureText(toast.text).width + 28;
    ctx.fillStyle = 'rgba(31,58,20,0.92)';
    rr(ctx, VIEW.width / 2 - w / 2, 66 + i * 34, w, 28, 14); ctx.fill();
    text(ctx, toast.text, VIEW.width / 2, 81 + i * 34, 14, '#ffffff', 'center');
  });
  ctx.globalAlpha = 1;
}

function overlay(ctx) {
  ctx.fillStyle = 'rgba(20,40,16,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}

function drawTitle(ctx, state, t) {
  overlay(ctx);
  panel(ctx, 290, 110, 700, 500);
  text(ctx, '🌻', 640, 168, 54, '#ffd319', 'center');
  text(ctx, 'SUNPETAL GARDEN', 640, 222, 52, '#2f5d23', 'center');
  text(ctx, 'Grow a garden. Beat the seasons. Win the Harvest Festival.', 640, 262, 17, '#5a6a50', 'center', 'normal');
  const lines = [
    'Plant seeds, water them, and harvest glowing READY crops for coins.',
    'Earn 500 coins before Autumn ends to win the Harvest Festival!',
    'Watch out for aphids and weeds — and let the bees help you grow.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 306 + i * 26, 15, '#2b3a24', 'center', 'normal'));
  text(ctx, 'Click a seed, then click a plot to plant · Click crops to water & harvest', 640, 404, 14, '#5a6a50', 'center', 'normal');
  text(ctx, 'Keys: 1–5 seeds · B buy · R refill · N end day · P pause · M mute', 640, 428, 14, '#5a6a50', 'center', 'normal');
  // pulsing start prompt
  const a = 0.65 + 0.35 * Math.sin(t * 4);
  ctx.globalAlpha = a;
  text(ctx, '▶  CLICK OR PRESS ENTER TO START  ◀', 640, 486, 20, '#e07b39', 'center');
  ctx.globalAlpha = 1;
  if (state.best > 0) text(ctx, `Best coins so far: ${state.best}`, 640, 524, 14, '#8a7a5a', 'center', 'normal');
  text(ctx, 'A one-screen gardening game — no network, no downloads, just seeds and sun.', 640, 566, 12, '#8a7a5a', 'center', 'normal');
}

function drawPause(ctx, state) {
  overlay(ctx);
  panel(ctx, 440, 260, 400, 200);
  text(ctx, '⏸ PAUSED', 640, 316, 36, '#2f5d23', 'center');
  text(ctx, 'Press P to keep gardening', 640, 362, 16, '#5a6a50', 'center', 'normal');
  text(ctx, `Day ${state.day} · ${seasonOf(state.day)} · ${state.coins} coins`, 640, 398, 14, '#2b3a24', 'center', 'normal');
}

function drawOver(ctx, state) {
  overlay(ctx);
  panel(ctx, 340, 110, 600, 500);
  text(ctx, state.won ? '🎪 FESTIVAL WINNER!' : '🌙 SEASON OVER', 640, 168, 40, state.won ? '#e07b39' : '#2f5d23', 'center');
  text(ctx, state.overReason, 640, 208, 16, '#5a6a50', 'center', 'normal');
  const rows = [
    ['Coins earned', `${state.totalEarned}`],
    ['Crops harvested', `${state.totalHarvested}`],
    ['Seeds planted', `${state.totalPlanted}`],
    ['Pests shooed', `${state.pestsShooed}`],
    ['Weeds pulled', `${state.weedsPulled}`],
    ['Days gardened', `${Math.min(state.day, 40)}`],
    ['Best coins', `${state.best}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 252 + i * 30;
    text(ctx, label, 420, y, 16, '#5a6a50', 'left', 'normal');
    text(ctx, value, 860, y, 16, '#2b3a24', 'right');
  });
  const a = 0.65 + 0.35 * Math.sin(state.time * 4);
  ctx.globalAlpha = a;
  text(ctx, 'Press R to garden again', 640, 516, 20, '#e07b39', 'center');
  ctx.globalAlpha = 1;
  text(ctx, state.won ? 'The festival crowd cheers for your harvest!' : 'The garden rests. Next year will be bountiful!', 640, 556, 13, '#8a7a5a', 'center', 'normal');
}
