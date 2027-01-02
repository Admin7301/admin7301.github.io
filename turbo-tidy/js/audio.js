// A little synth band plays 80s-style funk, live. No audio files.
let ac, master, music, fx, step = 0, nextT = 0, mood = 0, muted = false, vac, vg, vf, hot = 0;
const f = n => 440 * 2 ** ((n - 69) / 12), rnd = () => Math.random();
const SONG = [
  { bpm: 104, ch: [[53, [0, 4, 7, 11, 14]], [52, [0, 3, 7, 10, 14]], [50, [0, 3, 7, 10, 14]], [55, [0, 4, 10, 14, 21]]] },
  { bpm: 112, ch: [[48, [0, 4, 7, 11, 14]], [57, [0, 3, 7, 10, 14]], [50, [0, 3, 7, 10, 14]], [55, [0, 4, 10, 14, 17]]] },
  { bpm: 96, ch: [[51, [0, 4, 7, 11, 14]], [50, [0, 3, 7, 10, 14]], [48, [0, 3, 7, 10, 14]], [53, [0, 4, 10, 14, 21]]] },
  { bpm: 120, ch: [[57, [0, 3, 7, 10, 14]], [53, [0, 4, 7, 11, 14]], [55, [0, 4, 7, 10, 14]], [52, [0, 3, 7, 10, 14]]] },
  { bpm: 116, ch: [[50, [0, 4, 7, 11, 14]], [54, [0, 3, 7, 10, 14]], [47, [0, 3, 7, 10, 14]], [57, [0, 4, 10, 14, 21]]] },
];
export function start() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : .8; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    music = ac.createGain(); music.gain.value = .5; music.connect(master); fx = ac.createGain(); fx.gain.value = .75; fx.connect(master);
    const d = ac.createDelay(1), g = ac.createGain(); d.delayTime.value = .27; g.gain.value = .22; music.connect(d); d.connect(g); g.connect(master); g.connect(d);
    vac = ac.createOscillator(); vac.type = 'sawtooth'; vac.frequency.value = 90; vf = ac.createBiquadFilter(); vf.type = 'lowpass'; vf.frequency.value = 300; vg = ac.createGain(); vg.gain.value = 0; vac.connect(vf); vf.connect(vg); vg.connect(master); vac.start();
    ac.resume(); nextT = ac.currentTime + .1; setInterval(sched, 110);
  } catch (e) { ac = null; }
}
export const setMuted = m => { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); }, setMood = m => { mood = m % 5; }, setHot = h => { hot = h; }, pause = p => { if (!ac) return; p ? ac.suspend() : ac.resume(); nextT = ac.currentTime + .2; };
export function vacuum(on, sp, t) { if (!ac) return; const n = ac.currentTime; vg.gain.setTargetAtTime(on ? .035 : 0, n, .08); vac.frequency.setTargetAtTime(85 + sp * 9 + t * 90, n, .1); vf.frequency.setTargetAtTime(260 + sp * 60 + t * 600, n, .1); }
function tone(hz, t, dur, { type = 'sine', vol = .2, to, a = .005, out = fx, lp } = {}) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let n = o; if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(lp, t); q.Q.value = 3; o.connect(q); n = q; } n.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); }
function hiss(t, dur, { vol = .2, hz = 1200, to, q = 1, type = 'bandpass', out = fx } = {}) { if (!ac) return; const n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(hz, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); }
const BASS = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1], KEYS = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], PENT = [0, 2, 4, 7, 9];
function sched() {
  if (!ac || ac.state !== 'running') return;
  while (nextT < ac.currentTime + .35) {
    const S = SONG[mood], six = 60 / (S.bpm * (1 + hot * .12)) / 4, s = step % 16, bar = Math.floor(step / 16), [root, ch] = S.ch[bar % 4], t = nextT + (s % 2 ? six * .14 : 0), o = { out: music };
    if (s % 8 === 0 || hot && s % 4 === 0) tone(140, t, .16, { vol: .42, to: 45, ...o }); if (s % 8 === 4) { hiss(t, .15, { vol: .22, hz: 1900, q: .6, ...o }); tone(210, t, .09, { vol: .12, to: 150, ...o }); } hiss(t, s % 4 === 2 ? .09 : .035, { vol: s % 2 ? .035 : .06, hz: 8500, type: 'highpass', ...o });
    if (BASS[s]) tone(f(root - 12 + (s === 10 || s === 15 ? 12 : s === 13 ? 7 : 0)), t, six * 1.7, { type: 'sawtooth', vol: .2, lp: 620, ...o });
    if (KEYS[s]) for (const n of ch) tone(f(root + n), t, six * (s ? 2.5 : 5), { type: 'triangle', vol: .05, lp: 2600, ...o });
    if (bar % 8 > 3 && (s % 2 === 0 ? rnd() < .55 : rnd() < .18)) tone(f(root % 12 + 72 + PENT[Math.floor(rnd() * 5)]), t, six * 2, { type: 'square', vol: .022, lp: 2400, ...o });
    nextT += six; step++;
  }
}
const now = () => ac ? ac.currentTime : 0, arp = (a, gap, o) => a.forEach((n, i) => tone(f(n), now() + i * gap, o.d || .25, o));
export const sfx = {
  tap: () => tone(700, now(), .08, { vol: .12, to: 1100 }), pop: n => { const s = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n)]; tone(f(67 + s), now(), .13, { type: 'triangle', vol: .22, to: f(74 + s) }); hiss(now(), .07, { vol: .12, hz: 1800, to: 600 }); },
  swoosh: () => hiss(now(), .3, { vol: .13, hz: 500, to: 3200 }), clunk: n => { tone(f(76 + [0, 4, 7, 12][n % 4]), now(), .3, { type: 'triangle', vol: .14 }); tone(190, now(), .07, { vol: .2, to: 100 }); }, wipe: () => tone(1500 + rnd() * 600, now(), .05, { vol: .025, to: 2400 }),
  turbo: () => { tone(160, now(), .7, { type: 'sawtooth', vol: .15, to: 1300, lp: 2600 }); hiss(now(), .7, { vol: .2, hz: 400, to: 6000 }); arp([72, 76, 79, 84, 88], .06, { type: 'square', vol: .06, d: .3 }); },
  alarm: () => [0, .28, .56].forEach(d => tone(330, now() + d, .2, { type: 'square', vol: .09, to: 500, lp: 1800 })), thud: () => { tone(90, now(), .35, { vol: .5, to: 35 }); hiss(now(), .2, { vol: .2, hz: 400, to: 90 }); }, splat: () => hiss(now(), .22, { vol: .25, hz: 900, to: 200, q: 2 }), slurp: () => tone(200 + rnd() * 160, now(), .1, { type: 'triangle', vol: .11, to: 480 + rnd() * 200 }),
  kira: () => { arp([72, 76, 79, 84, 88, 91, 96], .055, { type: 'triangle', vol: .15, d: .7 }); arp([96, 100, 103, 108], .09, { vol: .06, d: .9 }); }, win: () => arp([60, 64, 67, 72, 67, 72, 76, 79, 84], .1, { type: 'triangle', vol: .17, d: .5 }), cat: () => { tone(760, now(), .16, { type: 'triangle', vol: .17, to: 1250 }); tone(1250, now() + .15, .22, { type: 'triangle', vol: .17, to: 820 }); arp([84, 88, 91], .07, { vol: .08 }); }, star: n => arp([76 + n * 4, 88 + n * 4], .06, { type: 'triangle', vol: .17, d: .5 }),
  boot: () => { arp([48, 55, 60, 64, 67, 72], .16, { type: 'square', vol: .07, d: .6 }); tone(60, now(), 1.4, { type: 'sawtooth', vol: .14, to: 240, lp: 700 }); }, rocket: () => hiss(now(), 4, { vol: .3, hz: 160, to: 1100, type: 'lowpass' }),
};
