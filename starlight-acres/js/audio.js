// Every sound is made live with Web Audio. No audio files.
let ac, master, music, fx, rev, timer, step = 0, nextT = 0, mood = 0, muted = false;
const f = n => 440 * 2 ** ((n - 69) / 12);
// Root note, chord roots, scale for each chapter
const MOODS = [
  { root: 57, prog: [0, 5, -4, 3], scale: [0, 3, 5, 7, 10], bpm: 74 },
  { root: 62, prog: [0, -5, -2, 3], scale: [0, 2, 4, 7, 9], bpm: 64 },
  { root: 55, prog: [0, 3, 5, -2], scale: [0, 3, 5, 7, 10], bpm: 88 },
  { root: 59, prog: [0, -4, 3, -2], scale: [0, 2, 3, 7, 10], bpm: 92 },
  { root: 53, prog: [0, -3, 5, 7], scale: [0, 2, 4, 7, 11], bpm: 58 },
  { root: 60, prog: [0, 5, -3, 7], scale: [0, 2, 4, 7, 9], bpm: 78 },
];
export const TUNE = [7, 4, 2, 4, 0, 2, -3, 0]; // Grandma's lullaby

export function start() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.8;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    music = ac.createGain(); music.gain.value = 0.5; music.connect(master);
    fx = ac.createGain(); fx.gain.value = 0.7; fx.connect(master);
    rev = ac.createConvolver();
    const len = ac.sampleRate * 2.4, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    rev.buffer = b; const rg = ac.createGain(); rg.gain.value = 0.35; rev.connect(rg); rg.connect(master);
    music.connect(rev); fx.connect(rev);
    ac.resume(); nextT = ac.currentTime + 0.1;
    timer = setInterval(schedule, 120);
  } catch (e) { ac = null; }
}
export function setMuted(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : 0.8, ac.currentTime, 0.05); }
export function setMood(m) { mood = Math.min(m, 5); }
export function pause(p) { if (!ac) return; p ? ac.suspend() : ac.resume(); nextT = ac.currentTime + 0.2; }

function tone(freq, t, dur, { type = 'sine', vol = 0.2, to, a = 0.005, out = fx, lp } = {}) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let n = o; if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q; }
  n.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, { vol = 0.2, hz = 1200, to, q = 1, type = 'bandpass' } = {}) {
  if (!ac) return;
  const len = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(hz, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(fx); s.start(t);
}
function schedule() {
  if (!ac || ac.state !== 'running') return;
  while (nextT < ac.currentTime + 0.4) {
    const M = MOODS[mood], beat = 60 / M.bpm / 2, bar = Math.floor(step / 8), s = step % 8, ch = M.root + M.prog[bar % 4];
    if (s === 0) {
      for (const n of [0, 7, 12, 16 - (M.scale.includes(3) ? 1 : 0)]) tone(f(ch + n), nextT, beat * 9, { type: 'triangle', vol: 0.05, a: beat * 2.5, out: music, lp: 900 });
      tone(f(ch - 12), nextT, beat * 6, { vol: 0.16, a: 0.05, out: music });
    }
    const section = Math.floor(bar / 4) % 3;
    if (section === 2 && bar % 4 < 2) { // the lullaby hides in the music from the very first chapter
      const n = TUNE[(bar % 4) * 4 + (s >> 1)]; if (s % 2 === 0) tone(f(M.root + 12 + n), nextT, beat * 3, { type: 'sine', vol: 0.12, a: 0.02, out: music });
    } else if (Math.random() < (s % 2 ? 0.28 : 0.6)) {
      const n = M.scale[Math.floor(Math.random() * 5)] + (Math.random() < 0.3 ? 12 : 0);
      tone(f(M.root + 12 + n), nextT, beat * 2.4, { type: 'triangle', vol: 0.07 + Math.random() * 0.04, out: music, lp: 2600 });
    }
    nextT += beat; step++;
  }
}
const now = () => (ac ? ac.currentTime : 0);
export const sfx = {
  tap: () => tone(520, now(), 0.09, { vol: 0.12, to: 760 }),
  step: () => noise(now(), 0.06, { vol: 0.05, hz: 500 }),
  plant: () => { tone(220, now(), 0.16, { vol: 0.25, to: 420 }); noise(now(), 0.1, { vol: 0.12, hz: 700 }); },
  water: () => { for (let i = 0; i < 7; i++) tone(700 + Math.random() * 900, now() + i * 0.045, 0.09, { vol: 0.07, to: 1500 }); noise(now(), 0.4, { vol: 0.07, hz: 3000 }); },
  grow: s => tone(f(72 + s * 4), now(), 0.3, { type: 'triangle', vol: 0.12, to: f(79 + s * 4) }),
  harvest: c => [0, 4, 7, 12].forEach((n, i) => tone(f(67 + c * 2 + n), now() + i * 0.055, 0.4, { type: 'triangle', vol: 0.16 })),
  coin: () => { tone(f(88), now(), 0.14, { vol: 0.08 }); tone(f(93), now() + 0.06, 0.3, { vol: 0.08 }); },
  ice: () => { noise(now(), 0.16, { vol: 0.3, hz: 4200, to: 1500, q: 3 }); tone(1900, now(), 0.12, { vol: 0.1, to: 900 }); },
  boom: () => { noise(now(), 0.5, { vol: 0.35, hz: 500, to: 80, type: 'lowpass' }); [0, 7, 12].forEach((n, i) => tone(f(76 + n), now() + 0.05 * i, 0.35, { vol: 0.1 })); },
  zap: () => { tone(1400, now(), 0.25, { type: 'sawtooth', vol: 0.09, to: 120, lp: 3000 }); noise(now(), 0.2, { vol: 0.14, hz: 5000 }); },
  nope: () => tone(200, now(), 0.2, { type: 'triangle', vol: 0.16, to: 150 }),
  buy: () => [0, 5, 9, 12].forEach((n, i) => tone(f(72 + n), now() + i * 0.07, 0.3, { type: 'triangle', vol: 0.14 })),
  rocket: () => noise(now(), 3.2, { vol: 0.22, hz: 250, to: 900, type: 'lowpass' }),
  relight: () => { [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(f(55 + n), now() + i * 0.14, 3.2, { type: 'triangle', vol: 0.13, a: 0.1 })); noise(now() + 0.5, 1.6, { vol: 0.1, hz: 600, to: 7000 }); },
  drain: () => { tone(300, now(), 2.5, { type: 'triangle', vol: 0.2, to: 50, a: 0.2 }); noise(now(), 2.2, { vol: 0.12, hz: 2500, to: 150 }); },
  giggle: () => [0, 4, 2, 7].forEach((n, i) => tone(f(64 + n), now() + i * 0.09, 0.12, { vol: 0.14, to: f(67 + n) })),
  hum: () => TUNE.forEach((n, i) => tone(f(58 + n), now() + i * 0.32, 0.5, { vol: 0.16, a: 0.08 })),
  tape: () => { noise(now(), 0.5, { vol: 0.07, hz: 2500 }); [0, 1].forEach(i => tone(880, now() + i * 0.16, 0.1, { type: 'square', vol: 0.05 })); },
  blip: w => { const b = { J: 440, P: 760, V: 330, H: 130, N: 260 }[w] || 300; tone(b * (0.92 + Math.random() * 0.2), now(), 0.06, { type: w === 'P' ? 'square' : 'triangle', vol: w === 'P' ? 0.025 : 0.07 }); },
};
