// The Keeper's Last Light — every sound, synthesized, no audio files.
// One job: WebAudio bleeps, crackles and a slow music loop, all made in code.
export function createAudio() {
  return {
    ctx: null, // AudioContext, created on the first user gesture
    master: null,
    musicTimer: null,
    musicStep: 0,
    muted: false,
  };
}

// Browsers only let sound start after a gesture; call this from a click.
export function unlockAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') void audio.ctx.resume();
    return;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    startMusic(audio);
  } catch {
    audio.ctx = null; // no sound on this machine: the game plays on silently
  }
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(audio, dur, vol, lowpass) {
  if (!audio.ctx || audio.muted) return;
  const len = Math.floor(audio.ctx.sampleRate * dur);
  const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buf;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = audio.ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start();
}

// One named effect each: short, distinct, and quiet enough to stay pleasant.
export function playEffect(audio, name) {
  if (!audio.ctx) return;
  switch (name) {
    case 'click': tone(audio, 660, 0.07, 'triangle', 0.12); break;
    case 'step': noiseBurst(audio, 0.06, 0.08, 500); break;
    case 'pickup': tone(audio, 523, 0.12, 'sine', 0.16); tone(audio, 784, 0.18, 'sine', 0.14, 0.08); break;
    case 'talk': tone(audio, 392, 0.09, 'triangle', 0.08); tone(audio, 330, 0.09, 'triangle', 0.07, 0.07); break;
    case 'fire': noiseBurst(audio, 0.5, 0.2, 900); tone(audio, 180, 0.4, 'sawtooth', 0.05, 0, 90); break;
    case 'unlock': tone(audio, 220, 0.1, 'square', 0.1); tone(audio, 165, 0.16, 'square', 0.1, 0.1); break;
    case 'pour': noiseBurst(audio, 0.7, 0.12, 1400); break;
    case 'purr': tone(audio, 98, 0.5, 'sine', 0.12, 0, 88); tone(audio, 147, 0.4, 'sine', 0.08, 0.15); break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, 0.5, 'sine', 0.16, i * 0.14));
      tone(audio, 1319, 0.9, 'sine', 0.12, 0.6);
      break;
    default: break;
  }
}

// The music: a slow A-minor lullaby, one soft note at a time, looping.
// A pentatonic line over a low drone, quiet enough to talk over.
const MELODY = [440, 523, 659, 523, 587, 659, 784, 659, 587, 523, 440, 392, 440, 0, 0, 0];
const DRONE = [110, 110, 130.8, 110, 98, 110, 130.8, 164.8, 130.8, 110, 98, 98, 110, 0, 0, 0];

export function startMusic(audio) {
  if (!audio.ctx || audio.musicTimer) return;
  audio.musicTimer = setInterval(() => {
    if (!audio.ctx || audio.muted) return;
    const i = audio.musicStep % MELODY.length;
    const note = MELODY[i];
    if (note) tone(audio, note, 1.4, 'sine', 0.055);
    const drone = DRONE[i];
    if (drone) tone(audio, drone, 1.5, 'triangle', 0.03);
    audio.musicStep += 1;
  }, 620);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
