// WebAudio synth SFX — no audio assets, everything is an oscillator envelope.
// Safe in headless: the context is created lazily on the first user gesture and
// every call is guarded, so a missing AudioContext can never throw.
let ctx = null;
let muted = false;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ac();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

export function setMuted(m) {
  muted = m;
}

function blip(freqA, freqB, dur, type, vol, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Audio must never break the game.
  }
}

function noise(dur, vol, lowpass = 1200) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(t0);
  } catch {
    // Audio must never break the game.
  }
}

export const sfx = {
  plant() { blip(300, 180, 0.09, 'sine', 0.09); noise(0.06, 0.05, 700); },
  water() { noise(0.22, 0.1, 1600); blip(900, 500, 0.18, 'sine', 0.03); },
  harvest() { blip(523, 523, 0.09, 'sine', 0.1); blip(659, 659, 0.09, 'sine', 0.1, 0.08); blip(784, 784, 0.16, 'sine', 0.1, 0.16); },
  coin() { blip(988, 988, 0.07, 'square', 0.06); blip(1319, 1319, 0.12, 'square', 0.06, 0.07); },
  buy() { blip(660, 880, 0.1, 'triangle', 0.09); },
  pest() { blip(180, 90, 0.25, 'sawtooth', 0.08); },
  weed() { blip(220, 90, 0.12, 'triangle', 0.1); noise(0.08, 0.07, 600); },
  wither() { blip(320, 120, 0.35, 'sawtooth', 0.07); },
  refill() { noise(0.3, 0.09, 1000); blip(500, 900, 0.25, 'sine', 0.05); },
  dayChime() { blip(392, 392, 0.12, 'sine', 0.09); blip(523, 523, 0.12, 'sine', 0.09, 0.12); blip(659, 659, 0.2, 'sine', 0.09, 0.24); },
  rain() { noise(0.4, 0.04, 900); },
  bee() { blip(1200, 1500, 0.12, 'sine', 0.03); },
  denied() { blip(160, 120, 0.12, 'square', 0.07); },
  win() { [523, 659, 784, 1046].forEach((f, i) => blip(f, f, 0.16, 'sine', 0.1, i * 0.14)); },
};
