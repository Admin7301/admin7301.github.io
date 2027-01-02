// Floating islands, sky, particles.
import * as THREE from 'three';
import { Build, paint, newLife, noise, rng, ball, cone, cyl, pill, ring, tube, gem, star, leaf, TIME } from './paint.js';

export const R = 8;
export const PLOTS = [[-1.55, -2.7], [1.55, -2.7], [-1.55, 0], [1.55, 0], [-1.55, 2.7], [1.55, 2.7]];
export const CENTERS = [[0, 0, 0], [19, 4, -44], [-15, 9, -88], [18, 15, -132], [0, 22, -180]].map(a => new THREE.Vector3(...a));
const LOOKS = [
  { grass: ['#1f8f6a', '#7be07a'], blade: ['#1a7f66', '#b9f57a'], rock: ['#3a2a66', '#8a5f8f'], bloom: ['#ff9ad0', '#ffe27a', '#8ff5ff'], n: 2400 },
  { grass: ['#3f7fc8', '#b8e2fa'], blade: ['#3a80c8', '#c8f4ff'], rock: ['#1f3678', '#6f9fdc'], bloom: ['#bff4ff', '#ffffff', '#b8a8ff'], n: 900 },
  { grass: ['#8f3a3a', '#f0934a'], blade: ['#a83f3a', '#ffc45a'], rock: ['#3a1a33', '#9a3f3a'], bloom: ['#ffdc6a', '#ff7a4a', '#ffb0a0'], n: 1900 },
  { grass: ['#4a3a9a', '#b07ae0'], blade: ['#4a3fb0', '#ff9ae0'], rock: ['#1f2450', '#5a5fa8'], bloom: ['#7df5ff', '#ff7ac8', '#fff0a0'], n: 2000 },
  { grass: ['#2a5a6a', '#8fd0a8'], blade: ['#2a6a7a', '#d8f5b0'], rock: ['#2a2048', '#6a5a8a'], bloom: ['#fff3c0', '#ffc0d8', '#c0ffe8'], n: 2400 },
];
// Spots with things on them: [x, z, radius]. Juno walks around these.
export const SOLID = [
  [[-4.7, -4.2, 2.1], [4.8, -4.3, 1.1], [-5.9, 1.5, .8], [5, -.2, 1.2]],
  [[-4.9, -3.8, 1.5], [4.9, -4, 1.5], [-5.6, 1.8, 1], [5.6, -.4, .9]],
  [[-4.9, -4, 1.7], [4.9, -3.6, 1.3], [-5.7, 1.4, 1], [5.5, -.2, .8]],
  [[-3.3, -5, .6], [3.3, -5, .6], [-5.8, 1.9, .8], [5.6, .4, .8]],
  [[-5, -4.2, 1.1], [5, -4.2, 1.1], [-5.7, 1.5, .8], [5.6, .2, .8]],
];
export const BARROW_AT = [4.7, 3.3], TAPE_AT = [[-5.2, -1.3], [-4.9, .3], [-5, -1.2], [5, -1.5], [-5, -1.1]], DECOR_AT = [[-3.4, 5.4], [0, -5.9], [-6.2, 3.9], [3.1, 5.6], [0, 6.3], [6.5, 1.5]];

const edge = (i, a) => R * (1 + .09 * Math.sin(a * 3 + i * 2) + .05 * Math.sin(a * 7 + i) + .03 * Math.sin(a * 13 + i * 5));
export function height(i, x, z) {
  const d = Math.hypot(x, z), k = Math.min(1, Math.max(0, (d - 4.3) / 2.4)), a = Math.atan2(x, z);
  const lip = Math.min(1, Math.max(0, (d / edge(i, a) - .86) / .14));
  return (noise(x * .55 + i * 9, z * .55) - .32) * 1.0 * k - lip * lip * .55 + (noise(x * 1.3, z * 1.3 + i) - .5) * .08;
}

function terrain(i, L, life) {
  const S = 88, pos = [], col = [], aux = [], idx = [], g0 = new THREE.Color(L.grass[0]), g1 = new THREE.Color(L.grass[1]), r0 = new THREE.Color(L.rock[0]), r1 = new THREE.Color(L.rock[1]), path = new THREE.Color(L.rock[1]).lerp(new THREE.Color('#d9a070'), .3), c = new THREE.Color();
  const top = 22, bot = 15;
  for (let k = 0; k <= top + bot; k++) for (let s = 0; s <= S; s++) {
    const a = s / S * Math.PI * 2, E = edge(i, a); let x, y, z;
    if (k <= top) {
      const r = E * (k / top) ** .85; x = Math.sin(a) * r; z = Math.cos(a) * r; y = height(i, x, z);
      const n = noise(x * .8 + 3, z * .8) * .6 + noise(x * 2.6, z * 2.6 + 8) * .4; c.copy(g0).lerp(g1, Math.min(1, n * 1.15));
      const pw = Math.max(0, 1 - Math.abs(x + Math.sin(z * .9) * .25) / (.55 + noise(z * 2, x * 3) * .25)) * (Math.abs(z) < 5.5 ? 1 : 0); c.lerp(path, Math.min(.85, pw * 1.7));
      if (k > top - 2) c.lerp(r1, .35);
    } else {
      const d = (k - top) / bot, q = noise(a * 2.2 + i * 4 + (a > 3.14 ? Math.PI * 2 - a : a) * 1.5, d * 4), r = E * (1 - d) ** .62 * (1 + (noise(Math.sin(a) * 4 + 9, Math.cos(a) * 4 + d * 7) - .5) * .5);
      x = Math.sin(a) * r; z = Math.cos(a) * r; y = -.5 - d * 6.6 - (noise(Math.sin(a) * 3, Math.cos(a) * 3 + 5) - .4) * d * 6;
      const band = Math.floor((d * 8 + q * 1.5)) % 2; c.copy(r1).lerp(r0, Math.min(1, d * 1.4 + band * .22));
    }
    pos.push(x, y, z); col.push(c.r, c.g, c.b); aux.push(0, 0);
  }
  for (let k = 0; k < top + bot; k++) for (let s = 0; s < S; s++) { const p = k * (S + 1) + s, q = p + S + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(aux, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, paint(life)); m.receiveShadow = true; return m;
}

function plants(i, L, mat, r, matG = mat) {
  const geo = new Build().add(leaf(.05, .5, .6), L.blade[0], { top: L.blade[1], sway: 1.6 }).geo(), n = geo.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, .1, 1, .1);
  mat = matG; const im = new THREE.InstancedMesh(geo, mat, L.n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let k = 0, guard = 0;
  while (k < L.n && guard++ < 40000) {
    const a = r() * 6.283, d = Math.sqrt(r()) * edge(i, a) * .95, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (Math.abs(x) < .8 && Math.abs(z) < 5.6 || PLOTS.some(p => Math.hypot(x - p[0], z - p[1]) < 1.14) || noise(x * .9 + 4, z * .9) < .30) continue;
    const s = .45 + r() * .75; e.set((r() - .5) * .5, r() * 6.28, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(x, height(i, x, z) - .03, z), q, new THREE.Vector3(s, s * (.8 + noise(x, z) * .8), s)); im.setMatrixAt(k, m); im.setColorAt(k, c.setScalar(.75 + r() * .5)); k++;
  }
  im.count = k; im.receiveShadow = true;
  const fg = new Build().add(cyl(.012, .018, 5), L.blade[0], { s: [1, .34, 1], sway: 1.6 }); for (let p = 0; p < 5; p++) fg.add(ball(5), '#ffffff', { p: [Math.sin(p * 1.257) * .075, .36, Math.cos(p * 1.257) * .075], s: [.06, .025, .06], glow: .55, sway: 1.6 }); fg.add(ball(5), '#ffd54a', { p: [0, .375, 0], s: .04, glow: .9, sway: 1.6 });
  const fm = new THREE.InstancedMesh(fg.geo(), mat, 130); k = 0;
  while (k < 130) { const a = r() * 6.283, d = (.55 + r() * .4) * edge(i, a), x = Math.sin(a) * d, z = Math.cos(a) * d; if (PLOTS.some(p => Math.hypot(x - p[0], z - p[1]) < 1.3)) continue; const s = .7 + r() * .9; q.setFromEuler(e.set(0, r() * 6, 0)); m.compose(new THREE.Vector3(x, height(i, x, z) - .03, z), q, new THREE.Vector3(s, s, s)); fm.setMatrixAt(k, m); fm.setColorAt(k++, c.set(L.bloom[Math.floor(r() * 3)])); }
  return [im, fm];
}

const CRYSTAL = () => new THREE.LatheGeometry([[0, 0], [.72, 0], [1, .72], [0, 1]].map(p => new THREE.Vector2(...p)), 6).toNonIndexed();
const SCENERY = [
  (b, y, r) => { // cottage, puff trees, pond
    const h = y(-4.7, -4.2); const at = (x, yy, z) => [-4.7 + x, h + yy, -4.2 + z];
    b.add(cyl(1.35, 1.5, 26), '#e0b48a', { top: '#fff0d2', p: at(0, -.1, 0), s: [1, 1.9, 1] });
    b.add(new THREE.SphereGeometry(1, 30, 14, 0, 6.283, 0, 1.62), '#c93f5a', { top: '#ffa06a', p: at(0, 1.55, 0), s: [2.05, 1.75, 2.05], wob: .08 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .45 + (i % 4) * .22; b.add(ball(8), '#fff3da', { p: at(Math.sin(a) * Math.sin(e) * 2.02, 1.55 + Math.cos(e) * 1.73, Math.cos(a) * Math.sin(e) * 2.02), s: [.19, .07, .19], r: [Math.cos(a) * e, 0, -Math.sin(a) * e] }); }
    b.add(pill(.36, .62), '#6a3a2a', { top: '#a5644a', p: at(.55, .55, 1.28), s: [1, 1, .4], r: [0, .4, 0] }).add(ball(6), '#ffe27a', { p: at(.82, .55, 1.36), s: .05, glow: 1 });
    for (const [x, z, a] of [[-.55, 1.33, -.4], [1.4, .3, 1.3]]) b.add(ball(12), '#ffcf6a', { top: '#fff0b0', p: at(x, 1.05, z), s: [.3, .3, .1], r: [0, a, 0], glow: 1 }).add(ring(.31, .05), '#8a5433', { p: at(x, 1.05, z), r: [0, a, 0] }).add(new THREE.BoxGeometry(.56, .04, .05), '#8a5433', { p: at(x * 1.06, 1.05, z * 1.06), r: [0, a, 0] });
    b.add(cyl(.17, .2, 10), '#b98a8f', { p: at(-.9, 2.5, -.5), s: [1, 1, 1] }).add(star(.3, .1), '#ffe27a', { p: at(0, 3.65, 0), glow: 1 });
    tree(b, 4.8, y(4.8, -4.3), -4.3, 1.25, '#5a3a5a', '#1f8f7a', '#c8f57a'); tree(b, -5.9, y(-5.9, 1.5), 1.5, .85, '#5a3a5a', '#d14f8a', '#ffd0c0'); tree(b, 2.8, y(2.8, -6.4), -6.4, .8, '#5a3a5a', '#d14f8a', '#ffc0b8');
    const py = .06; b.add(cyl(1, 1, 30), '#2a8fd0', { top: '#3fc8e8', p: [5, py - .28, -.2], s: [1.25, .3, .95], glow: .5 }); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.28; b.add(ball(6), '#6a5a8f', { top: '#c8b8e0', p: [5 + Math.sin(a) * 1.28, py, -.2 + Math.cos(a) * .98], s: [.2 + r() * .1, .15, .18], wob: .1, seed: i }); }
    b.add(ball(8), '#1f9f7a', { p: [5.3, .1, -.1], s: [.25, .02, .22] }).add(ball(8), '#ff9ad0', { p: [5.3, .16, -.1], s: .09, glow: .8 });
    fence(b, y, '#b98150', '#ffe0b0');
  },
  (b, y, r) => { // ice crystals and snowy pines
    for (const [x, z, s] of [[-4.9, -3.8, 1.5], [4.9, -4, 1.2], [1.2, -6.6, .7]]) for (let i = 0; i < 8; i++) { const a = i * 2.4, t = i ? .3 + r() * .45 : .05, k = s * (i ? .55 + r() * .5 : 1.35); b.add(CRYSTAL(), '#2456c8', { top: '#a8f0ff', p: [x + Math.sin(a) * (i ? .35 : 0) * s, y(x, z) - .15, z + Math.cos(a) * (i ? .35 : 0) * s], r: [t, a, 0], order: 'YXZ', s: [.36 * k, 2.1 * k, .36 * k], glow: .28 }); }
    for (const [x, z, s] of [[-5.6, 1.8, 1], [5.6, -.4, .9], [-2.6, -6.3, .8], [3.3, -6, .9], [-6.5, -.6, .6]]) { b.add(cyl(.1, .14, 8), '#5a4a6a', { p: [x, y(x, z) - .1, z], s: [s, .7 * s, s] }); for (let j = 0; j < 4; j++) b.add(cone(14), '#1f6a9a', { top: '#d2f0fa', p: [x, y(x, z) + (.45 + j * .48) * s, z], s: [(.95 - j * .2) * s, .85 * s, (.95 - j * .2) * s], wob: .1, seed: j, sway: .05 }); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 4.6 + r() * 2.6, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - 4.7, z - 3.3) < 1.3) continue; b.add(ball(8), '#7fb2e6', { top: '#e2f4ff', p: [x, y(x, z), z], s: [.35 + r() * .4, .2 + r() * .12, .35 + r() * .3], wob: .08, seed: i }); }
  },
  (b, y, r) => { // volcano, coral trees, glowing cracks
    const vx = -4.9, vz = -4; b.add(cyl(.5, 1.9, 22), '#4a2040', { top: '#c05a44', p: [vx, y(vx, vz) - .2, vz], s: [1, 2.7, 1], wob: .1 }).add(cyl(.42, .42, 16), '#ff8a2a', { top: '#ffe07a', p: [vx, y(vx, vz) + 2.36, vz], s: [1, .18, 1], glow: 1.3 });
    for (let i = 0; i < 4; i++) { const a = .1 + i * .8; b.add(tube([[vx + Math.sin(a) * .5, y(vx, vz) + 2.5, vz + Math.cos(a) * .5], [vx + Math.sin(a + .15) * .98, y(vx, vz) + 1.5, vz + Math.cos(a + .15) * .98], [vx + Math.sin(a - .05) * 1.5, y(vx, vz) + .6, vz + Math.cos(a - .05) * 1.5], [vx + Math.sin(a) * 1.95, y(vx, vz) + .05, vz + Math.cos(a) * 1.95]], .1), '#ff5a1e', { top: '#ffd75a', glow: 1.1 }); }
    for (const [x, z, s] of [[4.9, -3.6, 1.1], [-5.7, 1.4, .8], [5.5, -.2, .7], [2.2, -6.2, .8]]) for (let i = 0; i < 6; i++) { const a = i * 1.05 + x, q = s * (.5 + r() * .3); b.add(tube([[x, y(x, z) - .1, z], [x + Math.sin(a) * q * .5, y(x, z) + .8 * s, z + Math.cos(a) * q * .5], [x + Math.sin(a) * q, y(x, z) + (1.5 + r() * .8) * s, z + Math.cos(a) * q]], .1 * s, 12), '#a8324a', { top: '#ffa85a', sway: .12 }).add(ball(9), '#ff7a3a', { top: '#ffe0a0', p: [x + Math.sin(a) * q, y(x, z) + (1.6 + i * .1) * s, z + Math.cos(a) * q], s: .2 * s, glow: .6, sway: .12 }); }
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + .5, d = 5 + r() * 2, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - 4.7, z - 3.3) < 1.3) continue; b.add(new THREE.DodecahedronGeometry(1, 1), '#3a1f3f', { top: '#b85a4a', p: [x, y(x, z), z], s: [.25 + r() * .3, .2 + r() * .25, .28], wob: .12, seed: i }); }
  },
  (b, y, r) => { // floating slabs and hoops
    for (const [x, z, s] of [[-5.8, 1.9, .8], [5.6, .4, .8], [1.6, -6.3, 1], [-2, -6.2, .7]]) { const h = y(x, z); b.add(new THREE.DodecahedronGeometry(1, 1), '#2f3470', { top: '#9a8fe0', p: [x, h + .1, z], s: [.7 * s, .45 * s, .7 * s], wob: .12, seed: x }); for (let j = 0; j < 3; j++) b.add(new THREE.DodecahedronGeometry(1, 0), '#3a3f8f', { top: '#d0b0ff', p: [x + Math.sin(j * 2 + x) * .12, h + (1 + j * .72) * s, z], s: [(.5 - j * .12) * s, .24 * s, (.5 - j * .12) * s], r: [.1 * j, j, .15] }).add(ring((.56 - j * .12) * s, .025), '#7df5ff', { p: [x, h + (1.34 + j * .72) * s, z], r: [1.5, .2, 0], glow: 1.2 }); }
    for (let i = 0; i < 10; i++) { const a = i * 2.4 + 1, d = 5.2 + r() * 1.8, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - 4.7, z - 3.3) < 1.4) continue; for (let j = 0; j < 4; j++) b.add(gem(), '#5a3fb0', { top: '#ff9ae8', p: [x + Math.sin(j * 2) * .15, y(x, z) + .2, z + Math.cos(j * 2) * .15], r: [.3, j * 1.6, 0], order: 'YXZ', s: [.1, .4 + r() * .25, .1], glow: .45 }); }
  },
  (b, y, r) => { // willows and sleeping lantern flowers
    for (const [x, z, s] of [[-5, -4.2, 1.35], [5, -4.2, 1.2], [-2.3, -6.3, .75]]) { const h = y(x, z); b.add(tube([[x, h - .1, z], [x + .2 * s, h + 1 * s, z], [x - .1 * s, h + 2.2 * s, z]], .2 * s), '#3a2a4a', { top: '#8a6a9a' }); for (let i = 0; i < 18; i++) { const a = i * 2.4, q = (.5 + (i % 3) * .42) * s, l = (1.3 + r() * .7) * s; b.add(tube([[x - .1 * s, h + 2.2 * s, z], [x + Math.sin(a) * q * .7, h + 2.65 * s, z + Math.cos(a) * q * .7], [x + Math.sin(a) * q, h + 2.1 * s, z + Math.cos(a) * q], [x + Math.sin(a) * q * 1.12, h + 2.3 * s - l, z + Math.cos(a) * q * 1.12]], .045 * s, 14), '#8fe0a8', { top: '#3a8f7f', sway: .25 }).add(ball(6), '#fff0b0', { p: [x + Math.sin(a) * q * 1.12, h + 2.3 * s - l, z + Math.cos(a) * q * 1.12], s: .07 * s, glow: 1, sway: .25 }); } }
    for (const [x, z, s] of [[-5.7, 1.5, 1], [5.6, .2, 1], [3.4, -6, .9], [-6.3, -1.8, .7], [-4, 5.2, .7]]) { const h = y(x, z); b.add(tube([[x, h - .1, z], [x, h + 1.2 * s, z], [x + .3 * s, h + 1.75 * s, z + .1], [x + .62 * s, h + 1.5 * s, z + .2]], .045 * s), '#3a7f6a', { top: '#a8e0a0', sway: .2 }); for (let i = 0; i < 6; i++) b.add(leaf(.16, .6, .3), '#ffd9a0', { top: '#ff8fb8', p: [x + .62 * s, h + 1.52 * s, z + .2], r: [2.55, i * 1.05, 0], order: 'YXZ', s, glow: .55, sway: .2 }); b.add(ball(8), '#fff3c0', { p: [x + .62 * s, h + 1.2 * s, z + .2], s: .12 * s, glow: 1.4, sway: .2 }); }
  },
];
function tree(b, x, y, z, s, bark, c0, c1) { b.add(tube([[x, y - .1, z], [x + .18 * s, y + .8 * s, z], [x - .08 * s, y + 1.7 * s, z]], .17 * s), bark, { top: '#a87a9a' }); for (const [a, h, d, q] of [[0, 2.2, 0, .95], [-.72, 1.75, .2, .62], [.75, 1.8, .1, .66], [.1, 1.75, .65, .6], [.15, 2.85, -.1, .62]]) b.add(ball(13), c0, { top: c1, p: [x + a * s, y + h * s, z + d * s], s: q * s, wob: .14, seed: a * 3 + x, sway: .1 }); for (let i = 0; i < 9; i++) { const a = i * 2.4; b.add(ball(6), '#fff3b0', { p: [x + Math.sin(a) * .9 * s, y + (1.6 + (i % 4) * .32) * s, z + .15 + Math.cos(a) * .8 * s], s: .07 * s, glow: 1, sway: .1 }); } }
function fence(b, y, c0, c1) { let prev; for (let i = 0; i <= 15; i++) { const a = Math.PI * .62 + i / 15 * Math.PI * .76, x = Math.sin(a) * 7.0, z = Math.cos(a) * 7.0, h = y(x, z); b.add(pill(.07, .5), c0, { top: c1, p: [x, h + .25, z], r: [0, 0, (noise(i, 2) - .5) * .25] }); if (prev) b.add(tube([[prev[0], prev[1] + .38, prev[2]], [x, h + .38, z]], .035, 4), c0, { top: c1 }); prev = [x, h, z]; } }

export function pylon(col, shape) {
  const b = new Build().add(cyl(.28, .5, 14), '#2f3470', { top: '#8a8fe0', s: [1, 1.7, 1], wob: .03 }).add(ring(.42, .06), col, { p: [0, .7, 0], r: [1.57, 0, 0], glow: 1.1 }).add(ring(.34, .05), col, { p: [0, 1.15, 0], r: [1.57, 0, 0], glow: 1.1 });
  b.add(shape ? ball(16) : new THREE.ConeGeometry(1, 1.6, 4).rotateY(.78), col, { top: '#ffffff', p: [0, 2.25, 0], s: .42, glow: .9 }); return b;
}
export const DECOR = [
  { name: 'Paper lanterns', cost: 35, draw: b => { b.add(tube([[-1.2, 0, 0], [-1.25, 1.9, 0]], .05, 6), '#8a5433').add(tube([[1.2, 0, 0], [1.25, 1.9, 0]], .05, 6), '#8a5433').add(tube([[-1.25, 1.9, 0], [0, 1.5, 0], [1.25, 1.9, 0]], .015), '#fff1d0'); ['#ff8f7a', '#ffd766', '#8ff5d0', '#ff9ad8'].forEach((c, i) => b.add(ball(10), c, { top: '#fff6d8', p: [-.8 + i * .53, 1.42 - (i % 3 ? .1 : 0), 0], s: [.19, .22, .19], glow: .8, sway: .1 })); } },
  { name: 'Flower arch', cost: 70, draw: b => { b.add(tube([[-1, 0, 0], [-1, 1.6, 0], [0, 2.5, 0], [1, 1.6, 0], [1, 0, 0]], .08), '#2a8f6a', { top: '#9df57c' }); for (let i = 0; i < 24; i++) { const a = i / 23 * Math.PI, x = -Math.cos(a), y = i < 4 || i > 19 ? .3 + Math.min(i, 23 - i) * .35 : 1.5 + Math.sin(a) * .95; b.add(ball(7), ['#ff7ab0', '#ffe27a', '#ffffff', '#b89aff'][i % 4], { p: [x + Math.sin(i * 5) * .1, y, Math.cos(i * 3) * .13], s: .14 + (i % 3) * .03, glow: .35, wob: .15, seed: i }); } } },
  { name: 'Windmill', cost: 130, spin: [0, 2.35, .5], draw: b => { b.add(cyl(.32, .58, 16), '#d9a06a', { top: '#fff0d2', s: [1, 2.3, 1] }).add(cone(16), '#c93f5a', { top: '#ffa06a', p: [0, 2.25, 0], s: [.52, .7, .52] }).add(pill(.14, .25), '#6a3a2a', { p: [0, .35, .5], s: [1, 1, .4] }); }, part: b => { b.add(ball(8), '#ffe27a', { s: .1, glow: .6 }); for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(.3, 1, .03).translate(.1, .6, 0), '#ff8f5e', { top: '#fff1d0', r: [0, .25, i * Math.PI / 2], order: 'ZYX' }); } },
  { name: 'Moon swing', cost: 190, swing: [0, 2.5, 0], draw: b => { for (const x of [-1, 1]) b.add(tube([[x * 1.1, 0, .5], [x * .9, 2.5, 0], [x * 1.1, 0, -.5]], .06), '#6a5a9a', { top: '#d8c8ff' }); b.add(tube([[-.95, 2.5, 0], [.95, 2.5, 0]], .06, 4), '#d8c8ff'); }, part: b => { b.add(ring(.55, .15, 4), '#ffe08a', { top: '#fffbe0', p: [0, -1.3, 0], r: [0, 0, 3.7], glow: .7 }); for (const x of [-.45, .45]) b.add(tube([[x, 0, 0], [x, -1.1, 0]], .018, 4), '#fff1d0'); } },
  { name: 'Star flags', cost: 110, draw: b => { for (let i = 0; i < 3; i++) { const x = -1 + i; b.add(cyl(.03, .04, 6), '#fff1d0', { p: [x, 0, 0], s: [1, 1.5 + (i % 2) * .4, 1] }).add(star(.25, .06), ['#ffd766', '#ff8fb8', '#7df5e0'][i], { p: [x, 1.7 + (i % 2) * .4, 0], glow: .8, r: [0, 0, i * .2] }); } } },
  { name: 'Bubble fountain', cost: 260, bubbles: 1, draw: b => { b.add(cyl(.9, .7, 22), '#7a6ab0', { top: '#e0d0ff', s: [1, .4, 1] }).add(cyl(.8, .8, 22), '#3fc8e8', { p: [0, .33, 0], s: [1, .1, 1], glow: .6 }).add(cyl(.12, .2, 10), '#7a6ab0', { top: '#e0d0ff', p: [0, .3, 0], s: [1, .8, 1] }).add(cyl(.45, .2, 18), '#7a6ab0', { top: '#e0d0ff', p: [0, 1.05, 0], s: [1, .2, 1] }).add(ball(10), '#8ff5ff', { p: [0, 1.4, 0], s: .2, glow: .9 }); } },
];

export function makeIsland(i, lifeV) {
  const C = CENTERS[i], L = LOOKS[i], g = new THREE.Group(), life = newLife(C.x, C.z, lifeV), mat = paint(life), mat2 = paint(life, { side: THREE.DoubleSide }), r = rng(i * 77 + 5), y = (x, z) => height(i, x, z);
  g.position.copy(C);
  const matG = paint(life, { side: THREE.DoubleSide }); matG.userData.rim.value.setRGB(.02, .03, .05);
  const b = new Build(); SCENERY[i](b, y, r);
  // stones around the plots, drifting pebbles below
  PLOTS.forEach(([x, z], p) => { for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283 + p; b.add(ball(6), L.rock[1], { top: '#f0e0e8', p: [x + Math.sin(a) * 1.08, .05, z + Math.cos(a) * .98], s: [.15 + r() * .07, .11 + r() * .05, .15], wob: .15, seed: k + p * 9 }); } });
  const drift = new THREE.Group(); for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, d = 9.5 + r() * 3.5, s = .25 + r() * .75; const m = new Build().add(new THREE.DodecahedronGeometry(1, 1), L.rock[0], { top: L.grass[1], s: [s, s * .8, s], wob: .25, seed: k }).mesh(mat, false); m.position.set(Math.sin(a) * d, -1.5 + r() * 2.5 - s, Math.cos(a) * d); m.userData.p = r() * 6; drift.add(m); }
  const scenery = b.mesh(mat2), land = terrain(i, L, life), [grass, flowers] = plants(i, L, mat2, r, matG);
  g.add(land, scenery, grass, flowers, drift);
  // soil
  const soils = PLOTS.map(([x, z]) => { const m = new Build().add(ball(16), '#3b2038', { top: '#7a4a4f', s: [1, .24, .9], wob: .07, seed: x + z }); for (let k = -2; k <= 2; k++) m.add(pill(.07, 1.1 - Math.abs(k) * .22), '#5a3242', { top: '#9a645f', p: [0, .2 - Math.abs(k) * .025, k * .3], r: [0, 0, Math.PI / 2] }); const s = m.mesh(paint(life)); s.castShadow = false; s.position.set(x, 0, z); g.add(s); return s; });
  const ices = i === 1 ? PLOTS.map(([x, z], k) => { const m = new Build().add(new THREE.IcosahedronGeometry(1, 2), '#5fb0f0', { top: '#f0ffff', s: [1.02, .62, .92], wob: .14, seed: k, glow: .3 }); for (let j = 0; j < 5; j++) m.add(gem(), '#bff0ff', { top: '#ffffff', p: [Math.sin(j * 2.4) * .6, .35, Math.cos(j * 2.4) * .5], r: [.4, j * 2.4, 0], order: 'YXZ', s: [.14, .5, .14], glow: .5 }); const s = m.mesh(paint(undefined, { transparent: true, opacity: .8 }), false); s.position.set(x, .1, z); g.add(s); return s; }) : null;
  const decor = new THREE.Group(); g.add(decor);
  return { i, g, C, life, mat, mat2, grass, soils, ices, decor, drift, y, have: new Set() };
}
export function addDecor(isl, k) {
  if (isl.have.has(k)) return; isl.have.add(k);
  const D = DECOR[k], [x, z] = DECOR_AT[k], b = new Build(); D.draw(b); const m = b.mesh(isl.mat2), g = new THREE.Group(); g.add(m); g.position.set(x, isl.y(x, z), z); g.rotation.y = k === 0 || k === 2 ? .35 : 0; g.scale.setScalar(.95);
  if (D.part) { const p = new Build(); D.part(p); const q = p.mesh(isl.mat2); q.position.set(...(D.spin || D.swing)); g.add(q); g.userData[D.spin ? 'spin' : 'swing'] = q; }
  g.userData.bubbles = D.bubbles; isl.decor.add(g); return g;
}

// ---------- Sky ----------
const N3 = `float hsh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);} float nse(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*nse(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
export function makeSky(renderer) {
  const rt = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false }); rt.texture.wrapS = THREE.RepeatWrapping;
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: N3 + `varying vec2 u; void main(){ float a=(u.x-.5)*6.28318,e=(u.y-.5)*3.14159; vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
    vec3 w=vec3(fb(d*2.2),fb(d*2.2+5.),fb(d*2.2+9.)); float c=fb(d*2.6+w*1.9), v=fb(d*4.2+w*2.6+3.), dust=fb(d*7.+w*3.);
    float band=exp(-pow((d.y+.12+d.x*.42-(w.x-.5)*.5)*2.3,2.)); float m=smoothstep(.36,.82,c)*(.35+band*1.25);
    vec3 col=mix(vec3(.016,.012,.06),vec3(.055,.03,.16),smoothstep(-.9,.5,-d.y)); col+=vec3(.50,.14,.62)*m*m*1.25; col+=vec3(.08,.42,.62)*smoothstep(.45,.85,v)*band*.75; col+=vec3(1.,.48,.30)*pow(m*v,2.2)*2.1;
    col*=1.-.55*smoothstep(.5,.72,dust)*band; gl_FragColor=vec4(col,1.);}` }));
  const sc = new THREE.Scene(); sc.add(q); renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(null);
  const U = { uTime: TIME, tex: { value: rt.texture }, uBright: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uDawn: { value: 0 }, uStars: { value: 1 }, uPx: { value: 2 } };
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D tex;uniform float uBright,uDawn,uTime;uniform vec3 uTint;varying vec3 d;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.x,-n.z)/6.28318+.5+uTime*.0006,asin(n.y)/3.14159+.5);vec3 c=textureLod(tex,u,0.).rgb*uBright*uTint;
    float y=n.y+.42; vec3 dawn=mix(vec3(1.,.50,.30),vec3(.42,.22,.55),smoothstep(0.,.5,y));dawn=mix(dawn,vec3(.10,.10,.34),smoothstep(.35,1.,y));dawn=mix(vec3(.34,.14,.36),dawn,smoothstep(-.35,.1,y)); gl_FragColor=vec4(mix(c,dawn*.85+c*.5,uDawn),1.);}` }));
  dome.renderOrder = -10; dome.frustumCulled = false; g.add(dome);
  const r = rng(3), n = 1500, p = [], s = [], cc = [], c = new THREE.Color(); for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection(); v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(380); p.push(v.x, v.y, v.z); s.push(r() ** 7 * 5 + 1.1, r()); c.set(['#ffffff', '#ffe2b8', '#c0d0ff', '#ffc8e0'][i % 4]); cc.push(c.r, c.g, c.b); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sg.setAttribute('k', new THREE.Float32BufferAttribute(s, 2)); sg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  const pts = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute vec2 k;attribute vec3 color;uniform float uTime,uStars,uPx;varying vec3 c;void main(){float on=step(k.y,uStars);c=color*on*(.55+.45*sin(uTime*(1.+k.y*3.)+k.y*40.));gl_PointSize=k.x*uPx*1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=exp(-d*d*26.)+.35*exp(-abs(q.x)*22.-abs(q.y)*5.)+.35*exp(-abs(q.y)*22.-abs(q.x)*5.);gl_FragColor=vec4(c*a*1.3*smoothstep(.5,.3,d),1.);}' })); pts.frustumCulled = false; pts.renderOrder = -9; g.add(pts);
  // the great ringed planet
  const PL = new THREE.Group(), sun = new THREE.Vector3(-.75, .5, .42).normalize(), pu = { uTime: TIME, uSun: { value: sun }, uBright: U.uBright, uTint: U.uTint };
  const ball_ = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 48), new THREE.ShaderMaterial({ uniforms: pu, vertexShader: 'varying vec3 n,o,v;void main(){o=normal;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: N3 + `uniform float uTime,uBright;uniform vec3 uSun,uTint;varying vec3 n,o,v;void main(){vec3 p=o*vec3(1.5,6.,1.5)+vec3(uTime*.008,0.,0.);float w=fb(p+fb(p*1.6)*1.5),b=.5+.5*sin(o.y*15.+w*7.);
    vec3 c=mix(vec3(.50,.17,.42),vec3(1.,.62,.42),b);c=mix(c,vec3(1.,.86,.66),smoothstep(.55,.8,w));c=mix(c,vec3(.22,.34,.62),smoothstep(.45,.95,abs(o.y))*.75);float st=length((o-normalize(vec3(-.35,-.25,.9)))*vec3(1.,1.9,1.));c=mix(vec3(1.,.38,.30),c,smoothstep(.10,.24,st+w*.05));
    float l=dot(n,uSun),d=smoothstep(-.15,1.05,l);vec3 k=c*c*(d*1.15+.02);float f=pow(clamp(1.-dot(n,v),0.,1.),2.6);k+=vec3(.95,.55,.85)*f*(d*.6+.08);gl_FragColor=vec4(k*mix(.45,1.,uBright)*mix(vec3(1.),uTint,.5),1.);}` }));
  const rg = new THREE.Mesh(new THREE.RingGeometry(62, 112, 160, 1), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: pu, vertexShader: 'varying vec3 o,w;void main(){o=position;w=(modelMatrix*vec4(position,1.)).xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: N3 + `uniform float uBright;uniform vec3 uSun;varying vec3 o,w;void main(){float r=length(o.xy),t=(r-62.)/50.;float a=(.35+.65*nse(vec3(r*.55,1.,2.)))*(.55+.45*nse(vec3(r*2.3,4.,2.)));a*=smoothstep(0.,.06,t)*smoothstep(1.,.86,t)*(1.-.85*smoothstep(.025,.0,abs(t-.56)));
    float along=dot(w,uSun);float perp=length(w-uSun*along);float sh=along<0.?smoothstep(44.,54.,perp):1.;vec3 c=mix(vec3(1.,.72,.58),vec3(.66,.62,1.),t);gl_FragColor=vec4(c*c*(.08+sh*.72)*mix(.45,1.,uBright),a*.8);}` }));
  rg.rotation.set(-1.28, .30, 0); PL.add(ball_, rg); PL.position.set(62, -74, -290); ball_.rotation.z = .3; g.add(PL);
  const moonM = (x, y, z, s, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 28, 20), new THREE.ShaderMaterial({ uniforms: { ...pu, c: { value: new THREE.Color(c) } }, vertexShader: 'varying vec3 n,o;void main(){o=normal;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: N3 + 'uniform vec3 uSun,c;uniform float uBright;varying vec3 n,o;void main(){float d=smoothstep(-.1,.7,dot(n,uSun));gl_FragColor=vec4(c*(.7+.6*fb(o*4.))*(d+.04)*mix(.45,1.,uBright),1.);}' })); m.position.set(x, y, z); g.add(m); return m; };
  moonM(-52, -18, -300, 9, '#8fd8d0'); moonM(-95, 20, -280, 5, '#ffc89a'); moonM(120, 50, -250, 12, '#c8a8ff');
  g.userData = { U, PL }; return g;
}

// Constellations that Juno relights. Five shapes of six stars, two stars per relight.
const SHAPES = [
  [[-8, 2], [-3, 5], [4, 4], [5, -3], [-3, -4], [10, 1]], [[-5, -5], [-6, 2], [-2, 7], [3, 5], [4, -4], [8, 1]], [[0, 8], [6, 1], [0, -5], [-6, 1], [3, -9], [8, -11]],
  [[-6, 5], [-7, -1], [-3, -6], [3, -6], [7, -1], [6, 5]], [[0, -7], [-7, 0], [-4, 6], [0, 3], [4, 6], [7, 0]],
];
const LINKS = [[[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]];
const starTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), id = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const u = (i - 63.5) / 64, v = (j - 63.5) / 64, d = Math.hypot(u, v), a = Math.min(1, Math.exp(-d * d * 30) * 1.2 + .55 * Math.exp(-Math.abs(u) * 26 - Math.abs(v) * 4.2) + .55 * Math.exp(-Math.abs(v) * 26 - Math.abs(u) * 4.2) + .2 * Math.exp(-d * 7)) * Math.max(0, 1 - d) ** .6; id.data.set([255, 255, 255, a * 255], (j * 128 + i) * 4); } x.putImageData(id, 0, 0); return new THREE.CanvasTexture(c); };
let TX; export const flareTex = () => TX ??= starTex();
export function constellation(k) {
  const g = new THREE.Group(), s = 1.5, pts = SHAPES[k].map(([x, y]) => new THREE.Vector3(x * s, y * s, 0));
  const stars = pts.map(p => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex(), color: 0xb8c4ff, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.copy(p); m.scale.setScalar(5); g.add(m); return m; });
  const lines = LINKS[k].map(([a, b]) => { const d = pts[b].clone().sub(pts[a]), m = new THREE.Mesh(new THREE.PlaneGeometry(d.length(), .34), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.position.copy(pts[a]).add(pts[b]).multiplyScalar(.5); m.rotation.z = Math.atan2(d.y, d.x); m.userData = { a, b }; g.add(m); return m; });
  const set = n => { stars.forEach((m, i) => { const on = i < n * 2; m.userData.on = on; m.material.color.set(on ? 0xffe0a0 : 0xb8c4ff); m.material.opacity = on ? 1 : .7; m.userData.base = on ? 15 : 6; m.scale.setScalar(m.userData.base); }); lines.forEach(m => m.material.opacity = m.userData.a < n * 2 && m.userData.b < n * 2 ? .8 : .16); };
  set(0); g.userData = { stars, lines, set }; return g;
}

// ---------- Particles ----------
export class Sparks {
  constructor(n = 900) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0 }));
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(35048)); g.setAttribute('c', new THREE.BufferAttribute(this.c, 4).setUsage(35048)); g.setAttribute('s', new THREE.BufferAttribute(this.s, 1).setUsage(35048));
    this.u = { uH: { value: 800 } };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute vec4 c;attribute float s;uniform float uH;varying vec4 k;void main(){k=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=s*uH/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 k;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=exp(-d*d*22.)+.5*exp(-abs(q.x)*24.-abs(q.y)*6.)+.5*exp(-abs(q.y)*24.-abs(q.x)*6.);gl_FragColor=vec4(k.rgb*a*k.a*smoothstep(.5,.25,d),1.);}' }));
    this.mesh.frustumCulled = false; this.col = new THREE.Color();
  }
  add(x, y, z, o = {}) { const q = this.d[this.i = (this.i + 1) % this.n]; const c = this.col.set(o.c || '#ffe2a0'); Object.assign(q, { x, y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, l: o.l || 1, L: o.l || 1, s: o.s || .3, gr: o.gr || 0, dr: o.dr ?? 1.5, r: c.r, g: c.g, b: c.b, to: o.to }); }
  burst(v, n, o = {}) { const w = o.v || 3; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.acos(Math.random() * 1.6 - .6), k = w * (.4 + Math.random() * .8); this.add(v.x, v.y, v.z, { ...o, c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c, vx: Math.sin(e) * Math.cos(a) * k, vy: Math.cos(e) * k, vz: Math.sin(e) * Math.sin(a) * k, l: (o.l || .9) * (.6 + Math.random() * .7), s: (o.s || .3) * (.6 + Math.random() * .8) }); } }
  update(dt) {
    for (let i = 0; i < this.n; i++) { const q = this.d[i], j = i * 3; if (q.l > 0) { q.l -= dt; if (q.to) { const k = 1 - Math.max(0, q.l / q.L); q.vx += (q.to.x - q.x) * dt * 30 * k; q.vy += (q.to.y - q.y) * dt * 30 * k; q.vz += (q.to.z - q.z) * dt * 30 * k; } const f = Math.exp(-q.dr * dt); q.vx *= f; q.vy = q.vy * f - q.gr * dt; q.vz *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const a = Math.max(0, q.l / q.L); this.p[j] = q.x; this.p[j + 1] = q.y; this.p[j + 2] = q.z; this.c.set([q.r, q.g, q.b, Math.min(1, a * 2.2)], i * 4); this.s[i] = q.s * (.35 + .65 * a); } else this.s[i] = 0; }
    for (const k of ['position', 'c', 's']) this.g.attributes[k].needsUpdate = true;
  }
}
