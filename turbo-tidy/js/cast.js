// Yuzu, the fuzzies, Big Grime, the robot cat, loose stuff, and the house itself.
import * as THREE from 'three';
import { Build, toon, ball, cone, cyl, pill, ring, tube, star, lock, CLEAN } from './toon.js';
import { face, houseFace, tex } from './art.js';
export const M = toon(), M2 = toon(CLEAN, { side: THREE.DoubleSide });
const group = (...k) => { const g = new THREE.Group(); k.forEach(x => g.add(x)); return g; }, pivot = (m, x, y, z) => { const g = group(m); g.position.set(x, y, z); return g; };
const C = { skin: '#ffd2ae', hair: '#1f6f8c', hairT: '#35a0b4', suit: '#ffc93a', suitT: '#ffe07a', red: '#ff5a4f', cream: '#fff3d6', teal: '#2fb0a8', ink: '#2b1436', boot: '#ff5a4f' };
let FACES;
export function hero() {
  FACES ??= Object.fromEntries(['open', 'happy', 'go', 'blink'].map(k => [k, face(k)]));
  const body = new Build().add(pill(.27, .2), C.suit, { top: C.suitT, p: [0, .6, 0], s: [1.05, 1, .9] }).add(ring(.27, .05), C.red, { p: [0, .46, 0], r: [Math.PI / 2, 0, 0] }).add(ring(.17, .075), C.cream, { p: [0, .87, 0], r: [Math.PI / 2, 0, 0] })
    .add(star(.085, .02), C.red, { p: [-.13, .68, .25], noink: 1 }).box(0, .5, .24, .2, .13, .05, C.cream, { noink: 1 })
    // jet vacuum pack
    .add(pill(.25, .26), C.red, { top: '#ff8a6a', p: [0, .68, -.4], gloss: 1 }).add(ring(.255, .04), C.cream, { p: [0, .68, -.4], r: [Math.PI / 2, 0, 0] }).add(cyl(.09, .09, 12), '#c8d2e4', { p: [0, 1.0, -.4], s: [1, .13, 1] }).add(ball(8), '#7df5e0', { p: [0, .78, -.645], s: .075, glow: 1 });
  for (const x of [-1, 1]) body.add(cyl(.1, .07, 12), '#c8d2e4', { p: [x * .16, .2, -.42], s: [1, .2, 1], gloss: 1 });
  const head = new Build().add(ball(20), C.skin, { p: [0, .46, 0], s: [.56, .52, .52] }).add(ball(18), C.hair, { p: [0, .54, -.09], s: [.6, .55, .55] });
  for (const x of [-1, 1]) head.add(ball(8), C.skin, { p: [x * .555, .40, .02], s: [.07, .1, .07] });
  // bangs, side locks, back spikes
  for (const [a, w, l, b] of [[-.95, .17, .44, -.05], [-.58, .17, .33, -.04], [-.2, .17, .38, .03], [.16, .16, .30, .05], [.5, .17, .37, .03], [.92, .17, .46, .06]]) head.add(lock(w, l, .5, b), C.hairT, { top: C.hair, p: [Math.sin(a) * .5, .90 - Math.abs(a) * .10, Math.cos(a) * .43], r: [-.16, a * .8, 0], order: 'YXZ' });
  for (const x of [-1, 1]) head.add(lock(.13, .62, .6, x * .06), C.hairT, { top: C.hair, p: [x * .53, .66, .14] });
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * .36; head.add(lock(.2, .58, .6), C.hair, { top: C.hairT, p: [Math.sin(a) * .44, .5, Math.cos(a) * .42], r: [.45, a, 0], order: 'YXZ' }); }
  // cleaning-day bandana with a knot
  head.add(new THREE.SphereGeometry(1, 30, 12, 0, 6.2832, 0, 1.08), C.red, { top: '#ff7f6a', p: [0, .56, -.06], s: [.64, .60, .60], r: [-.34, 0, 0], gloss: .8 });
  for (const [a, e] of [[-.7, .55], [0, .5], [.7, .55], [-.35, .95], [.35, .95], [-1.3, .7], [1.3, .7], [0, .12]]) head.add(ball(6), '#ffffff', { p: [Math.sin(a) * Math.sin(e) * .655, .57 + Math.cos(e) * .615, -.06 + Math.cos(a) * Math.sin(e) * .6 - Math.cos(e) * .1], s: .045, noink: 1 });
  for (const x of [-1, 1]) head.add(lock(.1, .34, .5, x * .14), C.red, { p: [x * .07, .48, -.66], r: [.5, 0, x * .6] });
  // goggles on top
  for (const x of [-1, 1]) head.add(ring(.125, .035), C.cream, { p: [x * .155, 1.06, .33], r: [-.72, 0, 0] }).add(ball(12), '#4fd8d8', { top: '#c8fff4', p: [x * .155, 1.055, .325], s: [.12, .12, .05], r: [-.72, 0, 0], gloss: 1, noink: 1 });
  const H = group(head.mesh(M)); const fm = new THREE.MeshBasicMaterial({ map: FACES.open, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const fc = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18, Math.PI / 2 - .98, 1.96, .86, 1.52), fm); fc.scale.set(.566, .526, .528); fc.position.set(0, .46, 0); H.add(fc); H.position.y = .88;
  const arm = () => new Build().add(pill(.085, .18), C.suit, { top: C.suitT, p: [0, -.14, 0] }).add(ball(10), C.cream, { p: [0, -.34, 0], s: .12 }).mesh(M), leg = () => new Build().add(pill(.1, .1), C.suit, { p: [0, -.1, 0] }).add(ball(10), C.boot, { p: [0, -.27, .05], s: [.15, .125, .21], gloss: .7 }).add(ring(.115, .035), C.cream, { p: [0, -.17, 0], r: [1.57, 0, 0] }).mesh(M);
  const aL = pivot(arm(), -.31, .8, 0), aR = pivot(arm(), .31, .8, 0), lL = pivot(leg(), -.14, .38, 0), lR = pivot(leg(), .14, .38, 0);
  const wand = new Build().add(cyl(.045, .045, 10), '#c8d2e4', { p: [0, 0, 0], r: [1.95, 0, 0], s: [1, 1.02, 1], gloss: 1 }).box(0, -.47, .98, .86, .17, .3, C.teal, { top: '#6fe0d0', rad: .07, gloss: .6 }).box(0, -.43, 1.12, .7, .08, .1, '#fff3a0', { glow: .9, noink: 1 }).add(ring(.07, .03), C.red, { p: [0, -.05, .14], r: [.4, 0, 0] }).mesh(M); const W = pivot(wand, .1, .58, .14);
  const rig = group(body.mesh(M), H, aL, aR, lL, lR, W), g = group(rig); g.traverse(o => { o.receiveShadow = false; }); g.userData = { rig, H, aL, aR, lL, lR, W, fm, w: 0, ex: 'open', pose: 0, bl: 2 }; return g;
}
export function moveHero(g, dt, t, sp, turbo) {
  const u = g.userData; u.w += dt * (3 + sp * 2.1); const k = Math.min(1, sp / 2.5), s = Math.sin(u.w), p = u.pose;
  u.lL.rotation.x = s * .95 * k; u.lR.rotation.x = -s * .95 * k; u.rig.position.y = Math.abs(Math.sin(u.w)) * .09 * k + p * Math.abs(Math.sin(t * 7)) * .34; u.rig.rotation.x = k * .10 + turbo * .12; u.rig.rotation.z = s * .035 * k;
  u.aL.rotation.set(-.95 + s * .12 * k - p * 1.9, 0, .28 * (1 - p) - p * .35); u.aR.rotation.set(-1.0 - s * .1 * k - p * 1.9, 0, -.12 * (1 - p) + p * .45); u.W.rotation.y = Math.sin(t * 7) * .16 * k; u.W.visible = p < .5; u.H.rotation.z = Math.sin(t * 1.7) * .03 + p * Math.sin(t * 7) * .1; u.H.rotation.x = -k * .06 - p * .1;
  u.rig.scale.y = 1 + Math.sin(t * 3) * .01 - Math.abs(s) * .02 * k; u.bl -= dt; if (u.bl < 0) u.bl = 2 + Math.random() * 3; const ex = p > .5 ? 'happy' : turbo ? 'go' : u.ex !== 'open' ? u.ex : u.bl < .12 ? 'blink' : 'open'; if (u.fm.map !== FACES[ex]) u.fm.map = FACES[ex];
}

const FZ = [['#ff9fc0', '#ffd0dc'], ['#8fe0c8', '#d0fbe8'], ['#c0a4ff', '#e8dcff'], ['#ffc46a', '#ffe8b0'], ['#8fc8ff', '#d4ecff']], fzG = {};
function fuzzGeo(k) { return fzG[k] ??= (() => { const b = new Build(), [a, c] = FZ[k % 5]; b.add(ball(12), a, { top: c, p: [0, .26, 0], s: [.27, .25, .26] }); for (let i = 0; i < 16; i++) { const t = Math.acos(1 - 1.7 * (i + .5) / 16), f = i * 2.4; b.add(cone(5), a, { top: c, p: [Math.sin(t) * Math.cos(f) * .2, .26 + Math.cos(t) * .19, Math.sin(t) * Math.sin(f) * .2], r: [0, 0, 0], m: undefined, s: [.13, .15, .13], ...orient(t, f) }); } for (const x of [-1, 1]) b.add(ball(8), '#fff', { p: [x * .095, .31, .235], s: [.08, .1, .05] }).add(ball(6), '#2b1436', { p: [x * .085, .305, .28], s: [.042, .06, .02], noink: 1 }).add(ball(6), a, { p: [x * .11, .03, .06], s: [.07, .05, .1] }); b.add(ball(5), '#7a2f4f', { p: [0, .2, .27], s: [.035, .025, .02], noink: 1 }); b.add(tube([[0, .48, 0], [.02, .62, 0], [.09, .7, 0]], .018, 8), '#2b1436', { noink: 1 }).add(ball(6), '#fff3a0', { p: [.1, .71, 0], s: .05, glow: .6 }); return b.geo(); })(); }
function orient(t, f) { const d = new THREE.Vector3(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); return { r: [e.x, e.y, e.z] }; }
const inked = (geo, mat = M) => { const b = new Build().add(ball(5), '#fff').mesh(mat), m = new THREE.Mesh(geo, mat), k = new THREE.Mesh(geo, b.children[0].material); m.castShadow = true; m.add(k); return m; };
export const fuzz = k => inked(fuzzGeo(k));
export function grime() { // Big Grime: a wobbling heap of muck with a bad attitude
  const b = new Build().add(ball(20), '#5a3f7a', { top: '#a87fc0', p: [0, .78, 0], s: [1, .86, .95], wob: .16, gloss: .7 }); for (let i = 0; i < 11; i++) { const a = i * .571; b.add(ball(10), '#5a3f7a', { top: '#8a62a8', p: [Math.sin(a) * .86, .2, Math.cos(a) * .82], s: [.34, .24, .34], wob: .06, seed: i }); }
  for (const [x, y, z, s] of [[-.5, 1.35, .3, .22], [.45, 1.45, -.1, .28], [0, 1.62, .1, .2], [.72, .95, .4, .17]]) b.add(ball(10), '#8fd06a', { top: '#d0f59a', p: [x, y, z], s, gloss: 1 });
  b.add(tube([[-.2, 1.5, -.2], [-.3, 1.95, -.2], [-.05, 2.1, -.2]], .06, 10), '#c8d2e4').add(cyl(.17, .12, 12), '#ff8a5a', { p: [.55, 1.5, .25], r: [.3, 0, -.5], s: [1, .3, 1] });
  for (const x of [-1, 1]) b.add(ball(12), '#fff8d8', { p: [x * .32, .98, .80], s: [.24, .27, .13] }).add(pill(.055, .26), '#3a2452', { p: [x * .32, 1.27, .88], r: [0, 0, Math.PI / 2 - x * .42] }); b.add(ball(12), '#3a1a3f', { p: [0, .53, .88], s: [.36, .16, .09], noink: 1 }); for (const x of [-.2, 0, .2]) b.add(cone(4), '#fff8d8', { p: [x, .62, .95], r: [Math.PI, 0, 0], s: [.06, .12, .04], noink: 1 });
  const g = group(b.mesh(M)), ey = group(); for (const x of [-1, 1]) ey.add(pivot(new Build().add(ball(8), '#2b1436', { s: [.1, .12, .05], noink: 1 }).mesh(M, { ink: false }), x * .3, .96, .92)); g.add(ey); g.userData.ey = ey; return g;
}
export function catbot() { const b = new Build().add(cyl(.42, .46, 24), '#fff3d6', { p: [0, .1, 0], s: [1, .24, 1] }).add(ring(.45, .045), '#ff8a5a', { p: [0, .2, 0], r: [1.57, 0, 0] }).add(ball(14), '#ffffff', { top: '#fff3d6', p: [0, .42, .05], s: [.31, .24, .28] }); for (const x of [-1, 1]) b.add(cone(4), '#ff8a5a', { p: [x * .17, .57, .03], s: [.1, .2, .07] }).add(pill(.03, .05), '#2b1436', { p: [x * .11, .44, .32], noink: 1 }).add(ball(5), '#ffa0a0', { p: [x * .2, .37, .285], s: [.05, .03, .02], noink: 1 }); b.add(tube([[0, .3, -.4], [.05, .55, -.55], [-.06, .78, -.5]], .045, 10), '#ff8a5a').add(ball(6), '#7df5e0', { p: [-.06, .82, -.5], s: .07, glow: 1 }); return b.mesh(M); }
export function goldcat() { const b = new Build(), g = '#ffb52e', t = '#ffe88a'; b.add(ball(14), g, { top: t, p: [0, .26, 0], s: [.25, .28, .22], gloss: 1 }).add(ball(14), g, { top: t, p: [0, .62, .02], s: [.24, .2, .2], gloss: 1 }).add(ring(.17, .035), '#ff4f5e', { p: [0, .47, .02], r: [1.57, 0, 0] }).add(ball(6), '#fff3d6', { p: [0, .42, .2], s: .05 }); for (const x of [-1, 1]) b.add(cone(4), g, { p: [x * .15, .75, .02], s: [.08, .15, .06] }).add(ring(.045, .012, Math.PI), '#2b1436', { p: [x * .09, .63, .21], noink: 1 }); b.add(pill(.065, .16), g, { top: t, p: [.25, .62, .08], r: [0, 0, -.15] }).add(pill(.065, .12), g, { p: [-.2, .3, .16], r: [.9, 0, .4] }); return b.mesh(M); }

// ---------- Loose things that belong on a shelf ----------
const P = ['#ff6b5e', '#35b0a8', '#ffc24a', '#6a7ae0', '#ff9fc0', '#8fd06a'];
const STUFF = {
  book: (b, c) => b.box(0, 0, 0, .15, .5, .36, c, { rad: .03 }).box(0, .05, .03, .1, .4, .34, '#fff3d6', { rad: .01, noink: 1 }).box(0, .34, 0, .16, .05, .37, '#fff3d6', { rad: .01, noink: 1 }),
  can: (b, c) => b.add(cyl(.13, .13, 16), c, { s: [1, .36, 1], gloss: 1 }).add(cyl(.11, .11, 16), '#dfe6f2', { p: [0, .35, 0], s: [1, .03, 1] }).add(cyl(.133, .133, 16), '#fff', { p: [0, .13, 0], s: [1, .1, 1], noink: 1 }),
  tape: (b, c) => b.box(0, 0, 0, .46, .3, .09, c, { rad: .03 }).box(0, .07, .03, .34, .16, .05, '#fff3d6', { rad: .02, noink: 1 }).add(ring(.045, .02), '#2b1436', { p: [-.09, .15, .06], noink: 1 }).add(ring(.045, .02), '#2b1436', { p: [.09, .15, .06], noink: 1 }),
  cup: (b, c) => b.add(cyl(.16, .11, 16), c, { s: [1, .3, 1], gloss: .8 }).add(cyl(.135, .135, 14), '#6a3a2f', { p: [0, .285, 0], s: [1, .02, 1], noink: 1 }).add(ring(.08, .025), c, { p: [.17, .15, 0] }),
  bowl: (b, c) => b.add(cyl(.23, .1, 18), c, { s: [1, .2, 1], gloss: .8 }).add(cyl(.2, .2, 16), '#fff3d6', { p: [0, .19, 0], s: [1, .02, 1], noink: 1 }).add(ball(6), '#ffc24a', { p: [.05, .21, 0], s: [.08, .03, .08], noink: 1 }),
  duck: b => b.add(ball(12), '#ffc93a', { top: '#ffe88a', p: [0, .15, 0], s: [.19, .15, .24], gloss: .7 }).add(ball(10), '#ffd85a', { p: [0, .35, .1], s: .13 }).add(cone(5), '#ff7a3a', { p: [0, .33, .2], r: [1.57, 0, 0], s: [.06, .1, .03] }).add(ball(5), '#2b1436', { p: [.06, .39, .2], s: .025, noink: 1 }).add(ball(5), '#2b1436', { p: [-.06, .39, .2], s: .025, noink: 1 }),
  cart: (b, c) => b.box(0, 0, 0, .4, .36, .1, '#8a90a8', { rad: .03 }).box(0, .1, .03, .3, .2, .06, c, { rad: .02, noink: 1 }),
  bolt: (b, c) => b.add(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, .5, 0), '#b8c4da', { s: [.2, .16, .2], gloss: 1 }).add(cyl(.09, .09, 12), c, { p: [0, .14, 0], s: [1, .28, 1] }),
  bot: (b, c) => b.box(0, .12, 0, .28, .22, .2, c).box(0, .34, 0, .22, .17, .18, '#dfe6f2').add(ball(5), '#7df5e0', { p: [-.05, .43, .09], s: .03, glow: 1, noink: 1 }).add(ball(5), '#7df5e0', { p: [.05, .43, .09], s: .03, glow: 1, noink: 1 }).box(-.08, 0, 0, .09, .13, .12, '#8a90a8').box(.08, 0, 0, .09, .13, .12, '#8a90a8'),
};
export function thing(kind, n) { const b = new Build(); STUFF[kind](b, P[n % P.length]); return b.mesh(M); }

// ---------- The house is a robot ----------
export const WINDOWS = [[-1.25, 2.1], [1.25, 2.1], [-1.25, 4.2], [1.25, 4.2], [0, 6.55]];
export function house() {
  const b = new Build(), wall = '#f6dcb0', wd = '#e8a878';
  b.box(0, .8, 0, 5.2, 5, 3.6, wall, { top: '#fff0cf', rad: .35 }).box(0, 2.95, .03, 5.4, .32, 3.75, '#ff6b5e', { rad: .1 }).box(0, .75, .02, 5.5, .42, 3.85, '#35989a', { rad: .12 }).box(0, 5.6, .02, 5.6, .36, 3.9, '#35989a', { rad: .12 });
  // tiled roof shoulders
  for (let i = 0; i < 13; i++) b.add(cyl(.22, .22, 12), i % 2 ? '#3f6aa8' : '#4f7cba', { p: [-2.58 + i * .43, 6.0, -1.85], r: [Math.PI / 2, 0, 0], s: [1, 3.8, 1], gloss: .5 });
  // windows with awnings
  for (const [x, y] of WINDOWS.slice(0, 4)) { b.box(x, y - .72, 1.72, 1.66, 1.44, .2, '#8a4f3f', { rad: .1 }).box(x, y + .72, 1.95, 1.9, .14, .5, '#ff6b5e', { rad: .05 }).box(x, y - .9, 1.95, 1.8, .16, .5, wd); for (let i = 0; i < 3; i++) b.add(ball(8), ['#4fae6a', '#ff9fc0', '#4fae6a'][i], { p: [x - .5 + i * .5, y - .66, 2.05], s: .17, wob: .05 }); }
  // head: a television with ears
  b.box(0, 6.0, 0, .9, .5, .9, '#8a90b8', { rad: .1 }).box(0, 7.25, 0, 4.1, 2.6, 2.7, '#ffb04a', { top: '#ffd07a', rad: .42 }).box(0, 7.5, 1.22, 3.3, 2.1, .3, '#5a3a4f', { rad: .25 });
  for (const s of [-1, 1]) b.add(cyl(.42, .5, 18), '#35989a', { p: [s * 2.0, 8.5, 0], r: [0, 0, s * -Math.PI / 2], s: [1, .4, 1] }).add(cyl(.05, .05, 8), '#8a90b8', { p: [s * .5, 9.8, 0], r: [0, 0, s * -.45], s: [1, 1.1, 1] }).add(ball(10), '#ff5a4f', { p: [s * .98, 10.8, 0], s: .17, gloss: 1 });
  b.box(0, 5.9, 1.3, 1.5, .9, .5, '#5a3a4f', { rad: .12 }).add(cyl(.5, .5, 16), '#c8d2e4', { p: [-1.7, 6.2, -1.2], s: [1, 1.4, 1], gloss: 1 }).add(cone(16), '#ff6b5e', { p: [-1.7, 7.6, -1.2], s: [.65, .5, .65] });
  // laundry and lanterns
  b.add(tube([[-2.7, 5.45, 1.9], [0, 5.1, 2.1], [2.7, 5.45, 1.9]], .025, 20), '#5a3a4f', { noink: 1 }); ['#ff9fc0', '#fff', '#6ac8e0', '#fff', '#ffc24a'].forEach((c, i) => b.box(-1.8 + i * .9, 4.95 + Math.abs(i - 2) * .05, 2.08, .36, .3, .04, c, { rad: .03 }));
  const door = new Build().box(0, .85, 1.84, .1, .1, .1, '#8a4f3f').mesh(M);
  const arm = s => { const a = new Build().add(ball(14), '#35989a', { s: .48 }).add(tube([[0, 0, 0], [s * .5, -.7, .1], [s * .45, -1.5, .3], [s * .3, -2.1, .5]], .27, 20), '#c8d2e4', { top: '#e8eef8' }).add(ball(14), '#ff6b5e', { p: [s * .28, -2.35, .55], s: [.52, .5, .48], gloss: .6 }).add(ball(10), '#ff6b5e', { p: [s * -.16, -2.2, .78], s: .2 }); for (let i = 0; i < 4; i++) a.add(ring(.29, .045), '#35989a', { p: [s * (.3 + Math.sin(i) * .17), -.45 - i * .42, .08 + i * .09], r: [1.5, 0, 0] }); return pivot(a.mesh(M), s * 2.75, 4.9, .1); };
  const leg = s => pivot(new Build().box(0, -1.25, 0, 1.2, 1.5, 1.4, '#c8d2e4', { top: '#e8eef8' }).box(0, -1.75, .25, 1.7, .75, 2.3, '#ff6b5e', { rad: .25, gloss: .4 }).box(0, -1.85, .25, 1.8, .2, 2.4, '#fff3d6', { rad: .08 }).mesh(M), s * 1.35, .9, 0);
  const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1);
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 320; const ft = tex(fc), fp = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.78), new THREE.MeshBasicMaterial({ map: ft })); fp.position.set(0, 8.55, 1.545);
  const lamps = WINDOWS.map(([x, y], i) => { const m = new THREE.Mesh(i < 4 ? new THREE.PlaneGeometry(1.4, 1.2) : new THREE.PlaneGeometry(1.2, .62), new THREE.MeshBasicMaterial({ color: '#4a4560' })); m.position.set(x, i < 4 ? y : 6.35, i < 4 ? 1.84 : 1.57); return m; });
  const flames = [-1, 1].map(s => { const f = new THREE.Mesh(cone(12), new THREE.MeshBasicMaterial({ color: 0xffb04a })); f.rotation.x = Math.PI; f.position.set(s * 1.35, -.95, .25); f.scale.set(.55, 2, .55); f.visible = false; return f; });
  const g = group(b.mesh(M), aL, aR, lL, lR, fp, ...lamps, ...flames); const draw = (m, t) => { houseFace(fc.getContext('2d'), m, t); ft.needsUpdate = true; }; draw(0); g.userData = { aL, aR, lL, lR, lamps, flames, draw }; return g;
}
