import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TIME, WIND, Build, ball, star, gem, paint } from './paint.js';
import { juno as mkJuno, vega as mkVega, pip as mkPip, hush as mkHush, barrow as mkBarrow, recorder, animatePerson, cropGeo, cropMesh, SOLID as MAT } from './cast.js';
import { R, PLOTS, CENTERS, SOLID, BARROW_AT, TAPE_AT, DECOR, makeIsland, addDecor, makeSky, constellation, flareTex, pylon, Sparks } from './world.js';
import { CROPS, CHAPTERS, INTRO, INTRO2, HEART, FINALE1, FINALE2, SPEAKER } from './story.js';
import * as A from './audio.js';

const $ = i => document.getElementById(i), sfx = A.sfx, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), rand = (a, b) => a + Math.random() * (b - a);
const I = { // icons
  star: '<svg viewBox="0 0 24 24"><path d="M12 1.8l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.1 5.8 20.8l1.6-7L2 9.100l7.100-.7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 2c4 5.500 7 8.700 7 12.500a7 7 0 0 1-14 0C5 10.700 8 7.500 12 2z"/></svg>',
  shop: '<svg viewBox="0 0 24 24"><path d="M3 9l2-5h14l2 5a3 3 0 0 1-4.500 2.500 3 3 0 0 1-4.500 0 3 3 0 0 1-4.500 0A3 3 0 0 1 3 9zm2 4.500V21h14v-7.500h-3V18H8v-4.500z"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M12 2c4 2 6 6 6 10l2.500 3.500V19L16 17.500h-8L3.500 19v-3.500L6 12C6 8 8 4 12 2zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9.500 19h5L12 23z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 5h16v3H4zm0 5.500h16v3H4zM4 16h16v3H4z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  go: '<svg viewBox="0 0 24 24"><path d="M3 9h9V3l10 9-10 9v-6H3z"/></svg>',
  tap: '<svg viewBox="0 0 24 24"><path d="M9 11V4.500a1.700 1.700 0 0 1 3.400 0V10l5 1.200c1.300.3 2 1.400 1.800 2.700L18.300 20a2.500 2.500 0 0 1-2.500 2H11a3 3 0 0 1-2.400-1.200L5 15.500c-1-1.500 1-3 2.300-1.800z"/></svg>',
  boot: '<svg viewBox="0 0 24 24"><path d="M6 2h7v9l6 3c2 1 2.500 2.500 2.500 5H6zm0 18.500h15.500V22H6z"/></svg>',
  soil: '<svg viewBox="0 0 24 24"><path d="M12 12C12 7 8 5 4 5c0 5 3 8 7 8v3H5c-1.500 0-3 2-3 4v1h20v-1c0-2-1.500-4-3-4h-6v-5c4 0 7-3 7-7-4 0-7 2-8 8z"/></svg>',
  bot: '<svg viewBox="0 0 24 24"><path d="M11 1h2v4h5a3 3 0 0 1 3 3v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a3 3 0 0 1 3-3h5zM8.500 10A1.800 1.800 0 1 0 8.500 13.600 1.800 1.800 0 0 0 8.500 10zm7 0a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z"/></svg>',
};

// ---------- Saved state ----------
const KEY = 'starlight-acres-1', fresh = () => ({ v: 1, ch: 0, star: 0, tape: false, isl: 0, light: 0, crop: 0, tut: 0, arr: [1, 0, 0, 0, 0], up: { can: 0, pip: 0, boot: 0, soil: 0 }, decor: [], heart: 0, hb: 0, done: false, mute: false, q: 'auto', grown: 0, pop: 0, plots: CENTERS.map((_, i) => PLOTS.map(() => ({ c: -1, t: 0, w: false, ice: i === 1 ? 3 : 0 }))) });
let S = fresh(), hasSave = false;
try { const d = window.claude?.hot?.data?.S || JSON.parse(localStorage.getItem(KEY)); if (d?.v === 1) { S = { ...fresh(), ...d }; hasSave = S.tut > 0; } } catch (e) {}
const save = () => { try { if (playing) localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
window.claude?.hot?.snapshot?.(() => ({ S }));
let playing = false, busy = 0, paused = false, T = 0;

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, .5, 900); scene.fog = new THREE.Fog(0x1c1450, 38, 210);
const hemi = new THREE.HemisphereLight(0xa9a4ff, 0x5a2f78, 1.9), sun = new THREE.DirectionalLight(0xffd2a0, 3.3); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .36, .6, .92); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());
const DPR = window.devicePixelRatio || 1; let level = 0, W = 1, H = 1;
const LEVELS = [[2, 1, 1], [1.6, 1, 1], [1.3, 1, 1], [1.1, 1, 0], [1, 0, 0]];
function resize() {
  W = innerWidth; H = innerHeight; const [d, b, s] = LEVELS[level], px = Math.min(DPR, d);
  renderer.setPixelRatio(px); renderer.setSize(W, H, false); composer.setPixelRatio(px); composer.setSize(W, H); bloom.enabled = !!b; sun.castShadow = !!s;
  camera.aspect = W / H; camera.fov = 50; camera.updateProjectionMatrix(); sparks.u.uH.value = H * px * 1.07; sky.userData.U.uPx.value = px;
}
const sky = makeSky(renderer), SU = sky.userData.U; scene.add(sky);
const sparks = new Sparks(900); scene.add(sparks.mesh);
const LIFE = [.06, .42, .72, 1], lifeOf = i => (S.done || i < S.ch || S.ch > 4) ? 1 : i === S.ch ? LIFE[S.star] : .06;
const isles = CENTERS.map((_, i) => { const L = makeIsland(i, 1); scene.add(L.g); return L; });
const cons = CHAPTERS.map((_, k) => { const g = constellation(k); g.visible = false; sky.add(g); return g; });
const isl = () => isles[S.isl];

// ---------- Cast ----------
const juno = mkJuno(), pip = mkPip(), hush = mkHush(), vega = mkVega(), cart = mkBarrow(), tape = recorder(); scene.add(juno, pip, hush, vega, cart, tape); vega.visible = hush.visible = tape.visible = false;
const J = { x: 0, z: 3.5, y: 0, vx: 0, vz: 0, face: 0, sp: 0, idle: 0, act: 0, ride: false }, Pp = V3(1, 2, 3), Ppush = { t: 0, job: null };
const HU = { pos: V3(0, 0, -30), to: V3(0, 0, -30), s: 2.2, cuddle: -1, t: 12, blink: 2, held: false };
const pylons = [['#ff5fae', 0], ['#45b8ff', 1]].map(([c, s], k) => { const m = pylon(c, s).mesh(isles[3].mat); m.position.set(k ? 3.3 : -3.3, isles[3].y(k ? 3.3 : -3.3, -5), -5); isles[3].g.add(m); return m; });
const crops = isles.map(L => PLOTS.map(([x, z]) => { const m = cropMesh(); m.position.set(x, .2, z); m.visible = false; m.userData = { k: '', pop: 0 }; L.g.add(m); return m; }));
const arrow = new THREE.Group(); { const m = new Build().add(new THREE.ConeGeometry(.3, .5, 18).rotateX(Math.PI), '#ff9a1e', { top: '#ffe98a', glow: .85 }).add(ball(10), '#ffe98a', { p: [0, .42, 0], s: [.13, .2, .13], glow: .9 }).mesh(MAT, false); arrow.add(m); const r = new THREE.Mesh(new THREE.RingGeometry(.82, .98, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd766, transparent: true, opacity: .9, depthWrite: false, fog: false })); arrow.add(r); arrow.userData = { m, r }; scene.add(arrow); }
const glows = {}; for (const [k, c, s] of [['tape', 0xffb84a, 2.6], ['heart', 0xff9a8a, 5], ['cart', 0xffc46a, 2]]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex(), color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .8 })); m.scale.setScalar(s); m.visible = false; scene.add(m); glows[k] = m; }

// ---------- Little pictures of the 3D models for buttons and dialogue ----------
const thumb = (() => {
  const sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(28, 1, .1, 50), d = new THREE.DirectionalLight(0xffe0b8, 3.4); d.position.set(-2, 3, 4); const b = new THREE.DirectionalLight(0xa08cff, 1.6); b.position.set(3, 1, -2); sc.add(new THREE.HemisphereLight(0xd8d4ff, 0x8a5a9a, 2.4), d, b);
  return (o, w, h, dist, y, tx = 0) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), home = o.parent, vis = o.visible; o.visible = true; sc.add(o); cm.aspect = w / h; cm.updateProjectionMatrix(); cm.position.set(tx, y + dist * .12, dist); cm.lookAt(0, y, 0);
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, cm); const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(null);
    sc.remove(o); if (home) home.add(o); o.visible = vis; rt.dispose();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = ((h - 1 - j) * w + i) * 4, t = (j * w + i) * 4, a = px[s + 3] / 255 || 1; for (let k = 0; k < 3; k++) im.data[t + k] = 255 * Math.min(1, px[s + k] / 255 / a) ** (1 / 2.2); im.data[t + 3] = px[s + 3]; }
    x.putImageData(im, 0, 0); return c.toDataURL();
  };
})();
const FACE = {}, PIC = [], DPIC = [];
function photos() {
  juno.position.set(0, 0, 0); juno.rotation.y = .25; vega.rotation.y = .25; pip.rotation.y = .3; hush.rotation.y = .12; hush.scale.setScalar(1);
  FACE.J = thumb(juno, 264, 312, 3.9, 1.12); FACE.V = thumb(vega, 264, 312, 3.9, 1.16); FACE.P = thumb(pip, 264, 312, 3.0, .03); FACE.H = thumb(hush, 264, 312, 6.2, -.05);
  CROPS.forEach((_, c) => { const m = cropMesh(); m.geometry = cropGeo(c, 3); m.rotation.y = .4; const top = [1.7, 1.1, 2.5, 1.9, 1.2, 1.9][c]; PIC[c] = thumb(m, 160, 160, top * 2.6 + .9, top * .5); });
  DECOR.forEach((D, k) => { const b = new Build(); D.draw(b); const g = new THREE.Group(); g.add(b.mesh(MAT)); if (D.part) { const p = new Build(); D.part(p); const q = p.mesh(MAT); q.position.set(...(D.spin || D.swing)); g.add(q); } g.rotation.y = .3; DPIC[k] = thumb(g, 160, 160, k === 2 ? 8 : 6.4, k === 5 ? .7 : k === 2 ? 1.7 : 1.2); });
}

// ---------- Timing helpers ----------
const jobs = new Set();
const tween = (d, f, e = ease) => new Promise(r => { const j = { t: 0, d, f: k => f(e(k)), r }; jobs.add(j); f(0); });
const wait = d => tween(d, () => {});

// ---------- Talking ----------
let talk = null;
function say(lines) { return new Promise(r => { talk = { lines, i: -1, r, n: 0, full: '' }; busy++; $('talk').classList.remove('hide'); hud(); next(); }); }
function next() {
  const t = talk; if (!t) return; if (t.n < t.full.length) { t.n = t.full.length; $('say').textContent = t.full; return; }
  if (++t.i >= t.lines.length) { talk = null; busy--; $('talk').classList.add('hide'); hud(); t.r(); return; }
  const [w, s] = t.lines[t.i]; t.w = w; t.full = s; t.n = 0; t.c = 0; $('who').textContent = SPEAKER[w]; $('say').textContent = ''; $('talk').classList.toggle('narr', w === 'N'); $('face').classList.toggle('hide', w === 'N'); if (w !== 'N') $('face').src = FACE[w];
}
$('talk').addEventListener('pointerdown', e => { e.preventDefault(); A.start(); sfx.tap(); next(); }); $('talk').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') next(); });
function card(a, b) { document.getElementById('card')?.remove(); const d = document.createElement('div'); d.id = 'card'; const p = document.createElement('p'), h = document.createElement('h2'); p.textContent = a; h.textContent = b; d.append(p, h); document.body.append(d); setTimeout(() => d.remove(), 3000); }

// ---------- Rules ----------
const cost = () => CHAPTERS[Math.min(S.ch, 4)].cost[S.star] ?? 0;
const growT = c => CROPS[c].grow * (1 - .22 * S.up.soil);
const stage = p => p.c < 0 ? -1 : Math.min(3, Math.floor(p.t / growT(p.c) * 3 + 1e-6));
const crest = (i, p, h = .5) => V3(...CENTERS[i].toArray()).add(V3(PLOTS[p][0], h, PLOTS[p][1]));
const unlocked = c => c < 5 ? c <= Math.min(4, S.arr.lastIndexOf(1)) : S.done || S.heart === 1;
const canLight = () => S.ch < 5 && S.isl === S.ch && S.tut > 4 && S.star < 3 && !S.heart && (S.star < 2 || S.tape) && S.light >= cost();
function goal() {
  const P = S.plots[S.isl], find = f => P.findIndex(f);
  if (S.done) return { t: 'The farm is glowing. Grow anything you like!' };
  if (S.ch === 0 && S.tut < 5) {
    if (S.tut === 0) return { t: 'Tap the glowing ring to walk', at: crest(0, 2).set(0, 0, 1.3), now: 1 };
    if (S.tut === 1) return { t: 'Tap the soil to plant a Glowbean', at: crest(0, 2), now: 1 };
    const k = find(p => p.c >= 0);
    if (S.tut === 2) return { t: 'Tap it again to water it', at: crest(0, Math.max(k, 0), 1), now: 1 };
    if (S.tut === 3) return { t: 'Watch it grow! Plant some more', at: null };
    return { t: 'It\'s ready! Tap to harvest', at: crest(0, Math.max(0, find(p => stage(p) === 3)), 1.8), now: 1 };
  }
  if (S.heart === 3) return { t: '' };
  if (S.isl !== S.ch) return { t: `Fly to ${CHAPTERS[S.ch].island}`, at: cart.position.clone().setY(cart.position.y + 1) };
  if (S.heart === 1) { const k = find(p => p.c < 0 && !p.ice); return { t: k < 0 ? 'Harvest a plot to make room' : 'Plant the Heartbloom', at: k < 0 ? null : crest(4, k), now: 1 }; }
  if (S.heart === 2) { const k = find(p => p.c === 5), p = P[k]; return p && !p.w ? { t: 'Water the Heartbloom', at: crest(4, k, 1), now: 1 } : p && stage(p) === 3 ? { t: 'Tap the Heartbloom!', at: crest(4, k, 2), now: 1 } : { t: 'Stay close while the Heartbloom grows' }; }
  if (S.star === 2 && !S.tape) return S.ch === 4 ? { t: 'Something is beeping inside the Hush. Tap it!', at: hush.position.clone().setY(hush.position.y + 2.4), now: 1 } : { t: "Find Grandma's hidden recorder", at: tape.position.clone().setY(tape.position.y + .5), slow: 1 };
  if (canLight()) return { t: S.ch === 4 ? 'You have enough to share!' : 'You have enough to light a star!' };
  const ice = S.isl === 1 && P.every(p => p.ice > 0 || p.c >= 0) && find(p => p.ice > 0), k = [find(p => stage(p) === 3), find(p => p.c >= 0 && !p.w), find(p => p.c < 0 && !p.ice)].find(x => x >= 0);
  return { t: `${S.ch === 4 ? 'Grow light to share' : 'Grow starlight'}: ${Math.min(S.light, cost())} of ${cost()}`, at: k >= 0 ? crest(S.isl, k, 1) : ice > -1 && ice !== false ? crest(1, ice, 1) : null };
}
const tut = n => { if (S.tut === n - 1) { S.tut = n; idle = 0; hud(); } };
let idle = 0, lastHud = '';
function hud() {
  const g = goal(), show = playing && !busy && !flight;
  $('hud').classList.toggle('off', !show);
  const key = JSON.stringify([g.t, S.light, S.star, S.ch, S.isl, S.crop, S.arr, S.heart, S.done, canLight(), S.tut > 4]); if (key === lastHud) return g; lastHud = key;
  $('light').innerHTML = I.star + S.light; $('gtx').textContent = g.t;
  $('pips').innerHTML = S.done || S.tut < 5 ? '' : [0, 1, 2].map(i => I.star.replace('<svg', `<svg class="${i < S.star ? 'on' : ''}"`)).join('');
  const c = $('cta'); c.classList.toggle('hide', !(canLight() || (S.isl !== S.ch && S.ch < 5))); c.innerHTML = S.isl !== S.ch && S.ch < 5 ? I.map + 'Fly to ' + CHAPTERS[S.ch].island : I.star + (S.ch === 4 ? 'Share light with the Hush' : 'Light a star');
  $('packs').innerHTML = CROPS.map((C, k) => unlocked(k) ? `<button class="pack${k === S.crop ? ' on' : ''}" data-k="${k}" style="--h:${C.hue}" aria-label="${C.name} seeds"><i></i><img src="${PIC[k]}" alt=""><b>${C.name}</b></button>` : '').join('');
  if (S.tut < 3) $('packs').innerHTML = '';
  for (const b of ['bShop', 'bMap']) $(b).classList.toggle('hide', S.tut < 5);
  return g;
}
function gain(n, at, c = '#ffe2a0') { S.light += n; const q = proj(at); const d = document.createElement('div'); d.className = 'pts'; d.textContent = '+' + n; d.style.left = clamp(q.x, 40, W - 40) + 'px'; d.style.top = q.y - 30 + 'px'; $('marks').append(d); setTimeout(() => d.remove(), 1100); const l = $('light'); l.classList.remove('pop'); void l.offsetWidth; l.classList.add('pop'); hud(); }

function act(i, k, byPip) {
  const p = S.plots[i][k], at = crest(i, k, .6), C = CROPS[p.c];
  if (HU.cuddle === k && i === 4) { sfx.nope(); return; }
  if (p.ice > 0) { p.ice--; sfx.ice(); sparks.burst(at, p.ice ? 12 : 34, { c: ['#bff0ff', '#ffffff', '#7fc8ff'], v: p.ice ? 3 : 5, gr: 7, s: .35 }); const m = isles[1].ices[k]; m.userData.hit = 1; }
  else if (p.c < 0) {
    if (byPip) return; if (S.heart === 1) S.crop = 5; if (S.heart === 1 && i !== 4) S.crop = 0; if (!unlocked(S.crop)) S.crop = 0;
    if (S.crop === 5 && S.heart === 1) { S.heart = 2; S.hb = 0; }
    Object.assign(p, { c: S.crop, t: 0, w: false }); if (S.heart === 2) S.crop = 4; sfx.plant(); sparks.burst(at, 10, { c: ['#b98150', '#7a4a3a'], v: 2, gr: 6, s: .25 }); crops[i][k].userData.pop = 1; tut(2);
  } else if (!p.w) {
    const near = S.up.can >= 2 ? [0, 1, 2, 3, 4, 5] : S.up.can ? [k, k ^ 1, k + 2 < 6 ? k + 2 : k - 2] : [k]; sfx.water();
    for (const q of near) { const o = S.plots[i][q]; if (o.c >= 0 && !o.w) { o.w = true; const a = crest(i, q, 1.5); for (let n = 0; n < 16; n++) sparks.add(a.x + rand(-.5, .5), a.y + rand(0, .5), a.z + rand(-.4, .4), { c: n % 3 ? '#6fd0ff' : '#e0fbff', vy: -1.5, gr: 7, l: .6, s: .2 }); crops[i][q].userData.pop = .7; } } tut(3);
  } else if (stage(p) === 3) {
    if (p.c === 5 && S.heart === 2) { finale(k); return; }
    const c = p.c; sfx.harvest(c); sparks.burst(at.clone().setY(at.y + .5), 30, { c: [C.hue, '#ffffff', '#ffe27a'], v: 4.2, s: .42, gr: 2 }); for (let n = 0; n < 9; n++) sparks.add(at.x, at.y + .6, at.z, { c: C.hue, vx: rand(-3, 3), vy: rand(2, 5), vz: rand(-3, 3), l: .9, s: .5, to: V3(J.x + CENTERS[i].x, CENTERS[i].y + 1.2, J.z + CENTERS[i].z) });
    Object.assign(p, { c: -1, t: 0, w: false, ice: i === 1 ? 1 : 0 }); S.grown++; gain(C.pay, at); if (i === 0 && S.tut > 4 || S.tut === 4) bubble(at); if (S.up.pip >= 3 && !S.heart) { p.c = c; p.ice = 0; crops[i][k].userData.pop = 1; } tut(5);
  } else if (!byPip) { crops[i][k].userData.pop = .5; sfx.tap(); }
  save(); hud();
}

// ---------- Things in the sky to tap ----------
const things = []; // bubbles and meteors
const bubMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v;void main(){float f=pow(clamp(1.-abs(dot(n,v)),0.,1.),2.);float h=pow(max(dot(reflect(-v,n),normalize(vec3(-.4,.7,.6))),0.),40.);gl_FragColor=vec4(mix(vec3(.3,.9,1.),vec3(1.,.5,.9),n.y*.5+.5)*f*1.1+h,1.);}' });
function bubble(at) { const g = new THREE.Group(); g.add(new THREE.Mesh(ball(14), bubMat), new Build().add(star(.42, .16), '#ffb52e', { top: '#fff3a0', glow: .9 }).mesh(MAT, false)); g.scale.setScalar(.01); g.position.copy(at); scene.add(g); things.push({ k: 'bub', o: g, t: 0, L: 6, x: at.x, z: at.z, r: 60 }); }
function meteor() {
  const C = isl().C, a = rand(0, 6.28), d = rand(1, 5), to = V3(C.x + Math.sin(a) * d, C.y + .3, C.z + Math.cos(a) * d), from = to.clone().add(V3(rand(-5, 5), 15, -13));
  const o = new Build().add(new THREE.IcosahedronGeometry(1, 2), '#5a2238', { top: '#ff9a4a', wob: .3, seed: a, glow: .35 }).mesh(MAT, false); o.scale.setScalar(.45); const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex(), color: 0xff8a3a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); fl.scale.setScalar(6); o.add(fl); scene.add(o); things.push({ k: 'met', o, t: 0, L: 3.4, from, to, r: 74 });
}
function popThing(t, tapped) { scene.remove(t.o); things.splice(things.indexOf(t), 1); const at = t.o.position; if (t.k === 'bub') { if (tapped) { sfx.coin(); S.pop++; gain(2 + Math.floor(S.ch * 1.5), at); sparks.burst(at, 18, { c: ['#8ff5ff', '#ffe27a', '#ff9ae8'], s: .35 }); } } else { sfx.boom(); sparks.burst(at, tapped ? 44 : 20, { c: ['#ffb04a', '#ff6a3a', '#fff0b0'], v: tapped ? 6 : 3, s: .55, gr: 3 }); if (tapped) { S.pop++; gain(9, at); } shake = tapped ? .25 : .12; } }
const storm = { t: 14, on: 0, col: 0, done: false }; let metT = 4, shake = 0;
function alertBar(html, bg) { const a = $('alert'); a.classList.toggle('hide', !html); if (html) { a.innerHTML = html; a.style.background = bg; } }
function weather(dt) {
  if (busy || flight || !S.arr[S.isl]) return;
  if (S.isl === 2) { metT -= dt; if (metT < 0) { meteor(); metT = Math.random() < .3 ? .7 : rand(2.8, 5.5); } }
  if (S.isl === 3) {
    storm.t -= dt;
    if (!storm.on && storm.t < 0) { storm.on = 1; storm.t = 11; storm.col = Math.random() < .5 ? 0 : 1; storm.done = false; sfx.zap(); alertBar(storm.col ? 'Blue storm! Tap the blue ball tower' : 'Pink storm! Tap the pink cone tower', storm.col ? '#1f6fc0' : '#c2307f'); }
    else if (storm.on && storm.t < 0) { storm.on = 0; storm.t = rand(16, 24); alertBar(''); }
    if (storm.on && Math.random() < dt * 5) { const C = isl().C, a = rand(0, 6.28), x = C.x + Math.sin(a) * 6.5, z = C.z + Math.cos(a) * 6.5; let y = C.y + 6, px = x, pz = z; for (let i = 0; i < 16; i++) { px += rand(-.25, .25); pz += rand(-.25, .25); sparks.add(px, y -= .38, pz, { c: storm.col ? '#6fd0ff' : '#ff8ad0', l: .28, s: .6 }); } }
  }
  if (S.isl === 4 && S.ch === 4 && S.heart === 0 && HU.cuddle < 0) { HU.t -= dt; if (HU.t < 0) { const o = S.plots[4].map((p, k) => p.c >= 0 && p.w && stage(p) < 3 ? k : -1).filter(k => k >= 0); if (o.length) { HU.cuddle = o[Math.floor(Math.random() * o.length)]; alertBar('Zzz. Tap the Hush to tickle it awake!', '#4a358f'); } HU.t = rand(13, 20); } }
}
function zapTower(k) { const m = pylons[k]; m.userData.pop = 1; if (!storm.on || storm.done) { sfx.tap(); return; } if (k !== storm.col) { sfx.nope(); return; } storm.done = true; storm.t = .2; sfx.zap(); shake = .2; const C = isl().C; S.plots[3].forEach((p, q) => { if (p.c >= 0) { p.w = true; p.t += growT(p.c) / 2.9; const a = crest(3, q, .8); sparks.burst(a, 16, { c: [k ? '#6fd0ff' : '#ff8ad0', '#ffffff'], s: .4 }); for (let i = 0; i < 12; i++) { const u = i / 12; sparks.add(lerp(C.x + m.position.x, a.x, u), lerp(C.y + 2.4, a.y, u) + rand(-.2, .2), lerp(C.z - 5, a.z, u), { c: '#dff8ff', l: .35, s: .5 }); } } }); gain(12, V3(C.x + m.position.x, C.y + 2.6, C.z - 5)); }
function tickle() { sfx.giggle(); HU.cuddle = -1; alertBar(''); gain(15, hush.position); sparks.burst(hush.position, 24, { c: ['#b89aff', '#ffcf8a'], v: 5, s: .5 }); HU.wob = 1; }

// ---------- Big moments ----------
const conPos = () => V3(-13, -49, -200);
function flyLight(from, to, n = 90, c = ['#ffe2a0', '#fff6d8', '#8ff5e0']) { for (let i = 0; i < n; i++) setTimeout(() => sparks.add(from.x + rand(-.5, .5), from.y + rand(0, 1.5), from.z + rand(-.5, .5), { c: c[i % 3], vx: rand(-4, 4), vy: rand(4, 12), vz: rand(-4, 2), l: 1.5, s: .7, dr: 1.2, to }), i * 13); }
async function relight() {
  if (!canLight() || busy) return; busy++; const k = S.star, last = k === 2, me = isl(); S.light -= cost(); hud(); queue.length = 0;
  const jp = juno.position.clone().add(V3(0, 1, 0)), toHush = S.ch === 4, tgt = toHush ? hush.position.clone() : camera.position.clone().add(conPos().setLength(70));
  juno.userData.wave = 1; sfx.relight(); view.zoom = 1; flyLight(jp, tgt); await wait(1.5);
  sparks.burst(tgt, 60, { c: ['#fff6d8', '#ffc46a'], v: toHush ? 6 : 16, s: toHush ? .8 : 3, l: 1.5 }); shake = .18; S.star++;
  me.life.b.value = me.life.a.value; me.life.a.value = lifeOf(S.ch); me.life.r.value = 0; me.life.c.value.set(juno.position.x, juno.position.z); cons[S.ch].userData.set(S.star); cons[S.ch].userData.flash = 1; tween(1, () => {}); if (toHush) { HU.wob = 1; sfx.giggle(); }
  await tween(2.6, q => { me.life.r.value = q * 19; if (toHush) hush.userData.u.uWarm.value = lerp(k / 3, (k + 1) / 3, q); }, x => x); me.life.r.value = 99; me.life.b.value = me.life.a.value;
  juno.userData.wave = 0; if (last) { card('You relit', CHAPTERS[S.ch].shape); await wait(2.9); } view.zoom = 0; busy--;
  await say(CHAPTERS[S.ch].stars[k]);
  if (last) { if (S.ch === 4) { S.heart = 1; S.crop = 5; } else { S.ch++; S.star = 0; S.tape = false; } } else if (k === 1) sfx.tape();
  save(); hud();
}
async function foundTape() { busy++; sfx.tape(); sparks.burst(tape.position, 30, { c: '#ffc46a', s: .45 }); await wait(.5); busy--; S.tape = true; await say(CHAPTERS[S.ch].tape); save(); hud(); }

let flight = null;
async function fly(to) {
  if (busy || flight || to === S.isl) return; closeSheet(); queue.length = 0; flight = { k: 0 }; alertBar(''); storm.on = 0; storm.t = 12; [...things].forEach(t => { scene.remove(t.o); }); things.length = 0; HU.cuddle = -1; hud();
  const a = cart.position.clone(), C = CENTERS[to], b = V3(C.x + BARROW_AT[0], isles[to].y(...BARROW_AT) + C.y, C.z + BARROW_AT[1]), mid = a.clone().lerp(b, .5).add(V3(a.x < b.x ? -9 : 9, 15, 0)), curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  J.ride = true; cart.userData.fl.forEach(f => f.visible = true); sfx.rocket(); isles[to].g.visible = true; await wait(.45);
  const p = V3(), q = V3(), from = S.isl; await tween(3.8, k => { curve.getPoint(k, p); curve.getPoint(Math.min(1, k + .02), q); cart.position.copy(p); if (k < .97) { const d = q.sub(p); cart.rotation.set(-Math.asin(clamp(d.y / (d.length() || 1), -1, 1)) * .7, Math.atan2(d.x, d.z), 0, 'YXZ'); } flight.k = k; if (k > .5 && S.isl === from) { S.isl = to; refresh(); } });
  cart.rotation.set(0, Math.PI + .5, 0); cart.userData.fl.forEach(f => f.visible = false); sparks.burst(b, 26, { c: ['#fff0d0', '#c8a8ff'], v: 4, s: .5 }); shake = .2; J.ride = false; J.x = 2.9; J.z = 4.3; J.face = -1.5; queue.push({ x: 0, z: 4 }); flight = null; Pp.copy(b); A.setMood(to);
  if (!S.arr[to]) { S.arr[to] = 1; S.crop = to; busy++; hud(); card('Chapter ' + (to + 1), CHAPTERS[to].title); await wait(2.8); busy--; await say(CHAPTERS[to].arrive); } save(); lastHud = ''; hud();
}
async function finale(k) {
  busy++; hud(); const C = CENTERS[4], P = S.plots[4][k], at = crest(4, k, 1.2), u = hush.userData; HU.held = true; S.heart = 3; queue.length = 0; alertBar('');
  view.cut = { p: C.clone().add(V3(0, 5.5, 13.5)), l: C.clone().add(V3(0, 1.8, -3)) }; juno.userData.wave = 1; await wait(1.4); HU.to.set(at.x * .5 + C.x * .5, C.y + 1.6, C.z - 4.6); await say([FINALE1[0]]);
  sfx.relight(); for (let i = 0; i < 3; i++) { flyLight(at, hush.position.clone(), 60, ['#ffb0a0', '#ffe6b0', '#fff']); await wait(.7); }
  await tween(3.2, q => { u.u.uWarm.value = 1; u.u.uBright.value = q; HU.s = 1.9 + q * .5; u.eyes.visible = q < .55; u.happy.visible = q >= .55; glows.heart.visible = true; glows.heart.position.copy(hush.position); glows.heart.scale.setScalar(4 + q * 18); glows.heart.material.opacity = .8 - q * .45; });
  sparks.burst(hush.position, 120, { c: ['#fff6d8', '#ffc46a', '#ff9a8a'], v: 11, s: 1, l: 2 }); shake = .35; await say([FINALE1[1]]);
  sfx.relight(); P.c = -1; P.t = 0; P.w = false; isles.forEach(L => { L.life.a.value = L.life.b.value = 1; }); A.setMood(5); vega.visible = true; VG.x = HU.pos.x - C.x; VG.z = -4.6; view.cut.l = C.clone().add(V3(0, 3.2, -6)); sfx.giggle();
  await tween(5, q => { dawn = q; SU.uStars.value = 1; HU.s = 2.4 + q * 2; HU.pos.lerpVectors(V3(VG.x + C.x, C.y + 1.6, C.z - 4.6), C.clone().add(V3(-5, .8, -36)), q); HU.to.copy(HU.pos); glows.heart.position.copy(HU.pos); glows.heart.scale.setScalar(26 + q * 18); });
  view.cut = { p: C.clone().add(V3(0, 4.2, 9.5)), l: C.clone().add(V3(0, 1.4, -3)) }; J.x = .9; J.z = .2; J.vx = J.vz = 0; VG.tx = -.55; VG.tz = -.2; await wait(2.6); S.done = true; S.ch = 5; S.star = 0; HU.held = false;
  await say(FINALE2); juno.userData.wave = vega.userData.wave = 1; card('The End', 'Good morning, Hush'); await wait(3.4); juno.userData.wave = vega.userData.wave = 0; view.cut = null; busy--; save(); lastHud = ''; hud();
  sheet('You did it!', `<p style="margin-bottom:12px">You grew <b>${S.grown}</b> crops, popped <b>${S.pop}</b> bubbles and meteors, and relit <b>15</b> stars.</p><p>The farm is yours now. Keep growing, decorate all five islands, or just say hi to the sun.</p><button class="big" style="width:100%;margin-top:18px" data-close>Keep farming</button>`);
}
const VG = { x: .9, z: -5, tx: .9, tz: -5 }; let dawn = 0;

// ---------- Shop, map, menu ----------
const UP = [
  ['can', 'Watering can', I.drop, ['Waters 3 plots at once', 'Waters every plot at once'], [45, 260]], ['pip', "Pip's upgrades", I.bot, ['Pip waters for you', 'Pip harvests too, and he moves faster', 'Pip replants what he picks'], [60, 240, 700]],
  ['boot', 'Moon boots', I.boot, ['Juno walks faster', 'Juno zooms'], [50, 200]], ['soil', 'Rich soil', I.soil, ['Crops grow faster', 'Crops grow even faster'], [90, 480]],
];
function sheet(t, html) { const el = $('sheet').firstElementChild; el.innerHTML = `<header><h2>${t}</h2><button class="x" data-close aria-label="Close">${I.x}</button></header>${html}`; if ($('sheet').classList.contains('hide')) { busy++; el.scrollTop = 0; } $('sheet').classList.remove('hide'); hud(); }
function closeSheet() { if (!$('sheet').classList.contains('hide')) { $('sheet').classList.add('hide'); busy--; lastHud = ''; hud(); } }
const price = (c, d) => `<button class="buy" ${d} ${S.light < c ? 'disabled' : ''}>${I.star}${c}</button>`, owned = t => `<button class="buy" disabled>${t}</button>`;
function shop() { sheet(`Shop <span style="color:#b06a12;font-size:22px">${S.light} starlight</span>`, UP.map(([k, n, ic, tx, c]) => { const l = S.up[k]; return `<div class="row"><span class="ic">${ic}</span><div class="tx"><b>${n}</b><small>${tx[Math.min(l, tx.length - 1)]}</small></div>${l >= c.length ? owned('Full') : price(c[l], `data-up="${k}" data-c="${c[l]}"`)}</div>`; }).join('') + '<h3>Decorations</h3>' + DECOR.map((D, k) => `<div class="row"><span class="ic"><img src="${DPIC[k]}" alt=""></span><div class="tx"><b>${D.name}</b><small>Shows up on every island</small></div>${S.decor.includes(k) ? owned('Yours') : price(D.cost, `data-dec="${k}" data-c="${D.cost}"`)}</div>`).join('')); }
function map() { sheet('Where to?', CHAPTERS.map((C, k) => { const ok = S.arr[k] || k === S.ch; return `<div class="row"><span class="ic">${ok ? `<img src="${PIC[k]}" alt="">` : I.star}</span><div class="tx"><b>${ok ? C.island : 'Too dark to see'}</b><small>${ok ? k < S.ch || S.done ? `Lit by ${C.shape}` : 'Needs your help' : 'Light more stars first'}</small></div>${k === S.isl ? owned('Here') : ok ? `<button class="buy" data-fly="${k}">Fly</button>` : ''}</div>`; }).join('')); }
function menu() { sheet('Menu', `<h3>Sound</h3><div class="opts"><button data-mute="0" class="${S.mute ? '' : 'on'}">On</button><button data-mute="1" class="${S.mute ? 'on' : ''}">Off</button></div><p style="font-size:14px;margin-top:8px;color:#5d4a7f">No sound on iPhone? Check the silent switch.</p><h3>Graphics</h3><div class="opts">${[['auto', 'Auto'], ['hi', 'Prettiest'], ['lo', 'Smoothest']].map(([k, n]) => `<button data-q="${k}" class="${S.q === k ? 'on' : ''}">${n}</button>`).join('')}</div><h3>How to play</h3><p>Tap soil to plant, tap again to water, tap a glowing crop to harvest. Slide your thumb across plots to do several. Spend starlight to light stars.</p><h3>Skip to a chapter</h3><p style="font-size:14px;margin-bottom:8px;color:#5d4a7f">For grown-ups who want a look around. This replaces the saved game.</p><div class="opts">${CHAPTERS.map((_, k) => `<button data-jump="${k}">${k + 1}</button>`).join('')}<button data-jump="5">Ending</button></div><h3>Start over</h3><div class="opts"><button data-reset>Erase this farm</button></div>`); }
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (e.target === $('sheet')) closeSheet(); return; } const d = b.dataset; sfx.tap();
  if ('close' in d) closeSheet(); else if (d.fly) { closeSheet(); fly(+d.fly); }
  else if (d.up || d.dec) { if (S.light < +d.c) return; S.light -= +d.c; sfx.buy(); if (d.up) S.up[d.up]++; else { const k = +d.dec; S.decor.push(k); isles.forEach(L => addDecor(L, k)); closeSheet(); const g = isl().decor.children.at(-1); sparks.burst(g.getWorldPosition(V3()).add(V3(0, 1.2, 0)), 50, { c: ['#ffe27a', '#ff9ad0', '#8ff5ff'], v: 5, s: .5 }); view.peek = { p: g.getWorldPosition(V3()), t: 2.2 }; save(); return; } save(); shop(); }
  else if (d.mute) { S.mute = d.mute === '1'; A.setMuted(S.mute); save(); menu(); } else if (d.q) { S.q = d.q; level = S.q === 'lo' ? 3 : S.q === 'hi' ? 0 : level; resize(); save(); menu(); }
  else if (d.jump) jump(+d.jump); else if ('reset' in d) { b.outerHTML = '<button data-reset2 class="on" style="background:#c2452f">Yes, erase it</button>'; } else if ('reset2' in d) { try { localStorage.removeItem(KEY); } catch (e) {} const m = S.mute; S = fresh(); S.mute = m; closeSheet(); sync(); begin(true); }
});
function jump(k) { const m = S.mute, q = S.q; S = fresh(); Object.assign(S, { mute: m, q, tut: 9, ch: Math.min(k, 4), isl: Math.max(0, Math.min(k, 4) - (k === 5 ? 0 : 1)), light: [0, 30, 90, 220, 420, 900][k], crop: Math.max(0, k - 1) }); S.arr = S.arr.map((_, i) => i <= S.isl ? 1 : 0); S.up = { can: k > 1 ? 1 : 0, pip: k > 2 ? 1 : 0, boot: k > 1 ? 1 : 0, soil: k > 3 ? 1 : 0 }; if (k === 5) { S.star = 3; S.heart = 1; S.tape = true; S.crop = 5; } closeSheet(); $('title').classList.add('hide'); sync(); playing = true; save(); hud(); if (k && k < 5) fly(k); else if (!k) { S.tut = 0; hud(); } }

// Put the whole world in line with the saved state
function sync() {
  isles.forEach((L, i) => { const v = lifeOf(i); L.life.a.value = L.life.b.value = v; L.life.r.value = 99; L.decor.clear(); L.have.clear(); S.decor.forEach(k => addDecor(L, k)); });
  cons.forEach((c, k) => c.userData.set(k < S.ch || S.done ? 3 : k === S.ch ? S.star : 0)); dawn = S.done ? 1 : 0; const u = hush.userData; u.u.uBright.value = dawn; u.u.uWarm.value = S.done ? 1 : S.ch === 4 ? S.star / 3 : 0; u.eyes.visible = !S.done; u.happy.visible = S.done; HU.s = 2.2; HU.cuddle = -1; if (!S.done && S.heart === 3) S.heart = 2;
  vega.visible = S.done; Object.assign(VG, { x: .9, z: -5, tx: .9, tz: -5 }); queue.length = 0; J.x = 0; J.z = 3.6; J.ride = false; things.forEach(t => scene.remove(t.o)); things.length = 0; A.setMuted(S.mute); A.setMood(S.done ? 5 : S.isl); refresh(); hushSpot(); HU.pos.copy(HU.to); placeCart(); Pp.copy(isl().C).add(V3(1, 2, 3)); lastHud = '';
}
function placeCart() { const C = isl().C; cart.position.set(C.x + BARROW_AT[0], C.y + isl().y(...BARROW_AT), C.z + BARROW_AT[1]); cart.rotation.set(0, Math.PI + .5, 0); }
function refresh() { isles.forEach((L, i) => { const d = Math.abs(i - S.isl); L.g.visible = i >= S.isl && d < 4; L.grass.visible = d < 2; }); cons.forEach((c, k) => c.visible = k === Math.min(S.ch, 4) || S.done && k === S.isl); }
function hushSpot() {
  const C = isl().C, n = S.ch + S.star / 3; hush.visible = S.done || n > .3 || HU.held; if (HU.held) return;
  if (S.done) { HU.to.copy(C).add(V3(-5, .8, -36)); HU.s = 4.4; return; }
  if (S.ch === 4 && S.isl === 4) { if (HU.cuddle >= 0) { const [x, z] = PLOTS[HU.cuddle]; HU.to.set(C.x + x * 1.25, C.y + 1.35, C.z + z - 1.15); HU.s = 1.25; } else { HU.to.set(C.x, C.y + 1.55, C.z - 6.2); HU.s = 1.9; } return; }
  const [x, y, z, s] = S.ch === 0 ? [S.star > 1 ? -6 : -8, -.5, S.star > 1 ? -21 : -27, 2] : S.ch === 1 ? [6.5, 1, -19, 2.1] : S.ch === 2 ? [-6, 1.5, -16, 2.1] : S.ch === 3 ? [5.5, 1.8, -14.5, 2.1] : [0, 2, -16, 2.1]; HU.to.copy(C).add(V3(x, y, z)); HU.s = s;
}

// ---------- Touch ----------
const queue = [], ray = new THREE.Raycaster(), proj = v => { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z }; };
const ground = (x, y) => { ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const C = isl().C, t = (C.y + .15 - ray.ray.origin.y) / ray.ray.direction.y; return t > 0 ? ray.ray.at(t, V3()).sub(C) : null; };
function plotAt(x, y) { let best = -1, bd = 1e9; const g = ground(x, y); PLOTS.forEach((p, k) => { const c = S.plots[S.isl][k], h = c.c >= 0 ? [.3, .7, 1.1, 1.3][stage(c)] : .2, a = proj(crest(S.isl, k, h)), d = Math.hypot(a.x - x, a.y - y); const on = g && Math.hypot((g.x - p[0]) / 1.35, (g.z - p[1]) / 1.25) < 1; if ((on || d < 40) && d < bd) { bd = d; best = k; } }); return best; }
function doPlot(k) { const p = S.plots[S.isl][k]; if (S.tut < 1) return; if (!p.ice && queue.some(q => q.k === k)) return; if (queue.length < 12) queue.push({ k }); idle = 0; }
let drag = null;
$('c').addEventListener('pointerdown', e => {
  e.preventDefault(); A.start(); if (!playing || busy || flight) return; const x = e.clientX, y = e.clientY, near = (v, r) => { const p = proj(v); return Math.hypot(p.x - x, p.y - y) < r; }; idle = 0;
  for (const t of [...things].reverse()) if (near(t.o.position, t.r)) return popThing(t, true);
  const beep = S.ch === 4 && S.star === 2 && !S.tape; if (S.isl === 4 && hush.visible && !S.done && near(hush.position, HU.cuddle >= 0 ? 78 : 95) && (beep || HU.cuddle >= 0 || plotAt(x, y) < 0)) { if (beep) return foundTape(); if (HU.cuddle >= 0) return tickle(); HU.wob = 1; sfx.hum(); return; }
  if (tape.visible && near(tape.position.clone().add(V3(0, .4, 0)), 52)) return foundTape();
  if (S.isl === 3) for (const k of [0, 1]) if (near(pylons[k].getWorldPosition(V3()).add(V3(0, 1.5, 0)), 62)) return zapTower(k);
  const k = plotAt(x, y); if (k >= 0) { doPlot(k); drag = new Set([k]); return; }
  if (S.tut > 4 && near(cart.position.clone().add(V3(0, .6, 0)), 52)) { sfx.tap(); return map(); }
  if (near(pip.position, 42)) { Ppush.spin = 1; sfx.blip('P'); sfx.giggle(); return; }
  const g = ground(x, y); if (g) { const d = Math.hypot(g.x, g.z), q = Math.min(1, (R * .84) / d); queue.length = 0; queue.push({ x: g.x * q, z: g.z * q }); const v = V3(g.x * q, .15, g.z * q).add(isl().C); sparks.burst(v, 8, { c: '#fff0c0', v: 1.6, s: .22, l: .5 }); sfx.tap(); }
});
addEventListener('pointermove', e => { if (!drag || busy || flight) return; const k = plotAt(e.clientX, e.clientY); if (k >= 0 && !drag.has(k)) { drag.add(k); doPlot(k); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => drag = null);
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.in')) e.preventDefault(); }, { passive: false });
$('packs').addEventListener('click', e => { const b = e.target.closest('.pack'); if (b) { S.crop = +b.dataset.k; sfx.tap(); hud(); } });
$('cta').onclick = () => { A.start(); S.isl !== S.ch ? fly(S.ch) : relight(); }; $('bShop').innerHTML = I.shop + 'Shop'; $('bMap').innerHTML = I.map + 'Fly'; $('bMenu').innerHTML = I.menu + 'Menu'; $('bShop').onclick = () => { sfx.tap(); shop(); }; $('bMap').onclick = () => { sfx.tap(); map(); }; $('bMenu').onclick = () => { sfx.tap(); menu(); };
document.addEventListener('visibilitychange', () => { paused = document.hidden; A.pause(paused); if (paused) save(); last = performance.now(); }); addEventListener('pagehide', save); addEventListener('resize', resize);

// ---------- Badges over the plots ----------
const badges = PLOTS.map(() => { const d = document.createElement('div'); d.className = 'badge hide'; $('marks').append(d); return d; });
function drawBadges() {
  PLOTS.forEach((_, k) => { const b = badges[k], p = S.plots[S.isl][k], s = stage(p); let kind = ''; if (playing && !busy && !flight) kind = HU.cuddle === k && S.isl === 4 ? 'zz' : p.ice ? 'ice' : p.c < 0 ? '' : !p.w ? 'need' : s === 3 ? 'ready' : 'grow';
    if (b.dataset.s !== kind) { b.dataset.s = kind; b.className = 'badge ' + (kind || 'hide'); b.innerHTML = { need: I.drop, ready: I.star, ice: I.tap, zz: 'Zzz' }[kind] || ''; } if (!kind) return;
    if (kind === 'grow') b.style.setProperty('--p', clamp(p.t / growT(p.c)) * 100 + '%'); const top = p.c < 0 ? 1 : [.9, [1.4, 1.1, 1.5, 1.3, .9, 1.1], [2, 1.5, 2.4, 2, 1.1, 1.9], [2.35, 1.7, 2.9, 2.35, 1.75, 2.5]][s]; const q = proj(crest(S.isl, k, Array.isArray(top) ? top[p.c] : top)); b.style.transform = `translate(${q.x}px,${q.y}px)`; });
}

// When the next thing to do is off the side of the screen, a button points to it and walks Juno over.
$('edge').innerHTML = 'This way' + I.go; let edgeAt = null;
$('edge').onclick = () => { if (!edgeAt || busy) return; sfx.tap(); queue.length = 0; queue.push({ x: edgeAt.x * .78, z: edgeAt.z + .9 }); };
function drawEdge(at) { const q = at && proj(at), side = !q ? 0 : q.x > W - 24 ? 1 : q.x < 24 ? -1 : 0, e = $('edge'); e.classList.toggle('hide', !side); e.classList.toggle('l', side < 0); edgeAt = side ? at.clone().sub(isl().C) : null; }

// ---------- Every frame ----------
const view = { p: V3(0, 8, 20), l: V3(), zoom: 0, cut: null, peek: null, init: false }, cp = V3(), cl = V3();
function update(dt) {
  T += dt; TIME.value = T; idle += dt; WIND.value = storm.on ? 2.6 : 1;
  for (const j of [...jobs]) { j.t += dt; const k = Math.min(1, j.t / j.d); j.f(k); if (k >= 1) { jobs.delete(j); j.r(); } }
  if (talk) { talk.c += dt * 48; const n = Math.min(talk.full.length, Math.floor(talk.c)); if (n > talk.n) { if (Math.floor(n / 3) > Math.floor(talk.n / 3)) sfx.blip(talk.w); talk.n = n; $('say').textContent = talk.full.slice(0, n); } }
  const L = isl(), C = L.C, me = L;
  // crops grow on every island, as long as the game is open
  if (playing && !(busy && !talk && !S.heart)) S.plots.forEach((row, i) => row.forEach((p, k) => { if (p.c < 0 || !p.w || i === 4 && HU.cuddle === k) return; const a = stage(p); if (a === 3) return; p.t += dt * (p.c === 5 && S.heart === 2 ? 1.5 : 1); const b = stage(p); if (b > a) { crops[i][k].userData.pop = 1; if (i === S.isl) { sfx.grow(b); sparks.burst(crest(i, k, .8 + b * .3), b === 3 ? 26 : 12, { c: [CROPS[p.c].hue, '#ffffff'], v: 2.6, s: .34 }); } if (b === 3 && S.tut === 3) { S.tut = 4; idle = 0; } hud(); if (p.c === 5 && S.heart === 2 && S.hb < b) { S.hb = b; if (!busy && S.isl === 4) say(HEART[b - 1]); } } }));
  crops.forEach((row, i) => row.forEach((m, k) => { const p = S.plots[i][k], s = stage(p); m.visible = s >= 0; if (s < 0) return; const key = p.c + '_' + s, u = m.userData; if (u.k !== key) { u.k = key; m.geometry = cropGeo(p.c, s); } u.pop = Math.max(0, (u.pop || 0) - dt * 2); const fr = p.t / growT(p.c) * 3 % 1, base = (s === 3 ? 1.12 : .82 + fr * .24), w = Math.sin(u.pop * 11) * u.pop * .28, sl = i === 4 && HU.cuddle === k ? .75 : 1; m.scale.set(base * (1 - w), base * (1 + w) * sl, base * (1 - w)); m.rotation.y = k * 1.3; if (s === 3 && i === S.isl && Math.random() < dt * 2.2) { const a = crest(i, k, rand(.6, 1.8)); sparks.add(a.x + rand(-.6, .6), a.y, a.z + rand(-.5, .5), { c: CROPS[p.c].hue, vy: .6, l: 1.4, s: .26, dr: .2 }); } }));
  me.soils.forEach((m, k) => m.material.color.setScalar(S.plots[S.isl][k].w ? .52 : 1));
  if (S.isl === 1) me.ices.forEach((m, k) => { const n = S.plots[1][k].ice; m.visible = n > 0; const h = m.userData.hit = Math.max(0, (m.userData.hit || 0) - dt * 4); m.scale.setScalar([0, .8, .92, 1.05][n] * (1 + h * .12)); });
  weather(dt);
  for (const t of [...things]) { t.t += dt; const k = t.t / t.L; if (t.k === 'bub') { t.o.scale.setScalar(Math.min(1, t.t * 3) * .42 * (1 + Math.sin(T * 5) * .04)); t.o.position.y += dt * .75; t.o.position.x = t.x + Math.sin(T * 1.4) * .35; t.o.rotation.y += dt * 1.5; } else { t.o.position.lerpVectors(t.from, t.to, k ** 1.15); t.o.rotation.x += dt * 5; for (let i = 0; i < 2; i++) sparks.add(t.o.position.x + rand(-.2, .2), t.o.position.y + .2, t.o.position.z - .2, { c: i ? '#ff7a3a' : '#ffd07a', vy: 1.6, vz: -1.5, l: .7, s: .75 }); } if (k >= 1) popThing(t, false); }
  // Juno
  const q = queue[0], sp = (3.9 + S.up.boot * 1.7) * (S.isl === 0 ? .92 : 1); let tx = J.x, tz = J.z, stop = .12; if (q) { if (q.k !== undefined) { tx = Math.sign(PLOTS[q.k][0]) * .22; tz = PLOTS[q.k][1] + .25; } else { tx = q.x; tz = q.z; } }
  let dx = tx - J.x, dz = tz - J.z, d = Math.hypot(dx, dz); J.act = Math.max(0, J.act - dt);
  if (q && !J.ride) { q.t = (q.t || 0) + dt; if (d < stop || q.t > 4.5) { if (q.k !== undefined) { J.face = Math.atan2(PLOTS[q.k][0] - J.x, PLOTS[q.k][1] - J.z); if (!q.go) { q.go = .17; juno.userData.act = 1; } else if ((q.go -= dt) <= 0) { queue.shift(); act(S.isl, q.k); } } else { queue.shift(); tut(1); } J.idle = 0; } } else J.idle += dt;
  const go = q && d > stop && !J.ride ? Math.min(sp, d * 9) : 0, slide = S.isl === 1 ? 4 : 13, ux = d ? dx / d * go : 0, uz = d ? dz / d * go : 0; J.vx = lerp(J.vx, ux, 1 - Math.exp(-slide * dt)); J.vz = lerp(J.vz, uz, 1 - Math.exp(-slide * dt)); J.x += J.vx * dt; J.z += J.vz * dt; J.sp = Math.hypot(J.vx, J.vz);
  for (const [x, z, r] of SOLID[S.isl]) { const ex = J.x - x, ez = J.z - z, e = Math.hypot(ex, ez), m = r + .3; if (e < m) { J.x = x + ex / (e || 1) * m; J.z = z + ez / (e || 1) * m; if (q && q.k === undefined && Math.hypot(tx - x, tz - z) < m + .15) { queue.shift(); tut(1); } } }
  if (J.sp > .4) J.face = Math.atan2(J.vx, J.vz); else if (J.idle > 1.6 && !J.ride) J.face = .35; let df = ((J.face - juno.rotation.y + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; juno.rotation.y += df * (1 - Math.exp(-10 * dt));
  if (!J.ride) { juno.position.set(C.x + J.x, C.y + L.y(J.x, J.z), C.z + J.z); juno.rotation.x = 0; } else { juno.position.copy(V3(0, .62, -.1).applyQuaternion(cart.quaternion).add(cart.position)); juno.rotation.copy(cart.rotation); cart.userData.fl.forEach(f => f.scale.set(.16, rand(.7, 1.3), .16)); for (let i = 0; i < 2; i++) { const v = V3(i ? .62 : -.62, .5, -1.4).applyQuaternion(cart.quaternion).add(cart.position); sparks.add(v.x, v.y, v.z, { c: i ? '#c8701a' : '#b8407a', l: .8, s: .6, vx: rand(-.5, .5), vy: rand(-.5, .5) }); } }
  animatePerson(juno, dt, T, { speed: J.ride ? 0 : J.sp, float: S.isl === 0 || J.ride ? 1 : 0 });
  if (J.sp > 1 && Math.random() < dt * 9) sparks.add(juno.position.x, juno.position.y + .1, juno.position.z, { c: S.isl === 1 ? '#dff8ff' : '#ffe8c0', vy: .5, l: .6, s: .22 });
  // Pip: follows Juno, points at what to do next, and helps once upgraded
  const g = playing && !busy && !flight ? goal() : {}, hint = g.at && (g.now || idle > (g.slow ? 11 : 6)); Ppush.t += dt;
  if (S.up.pip && !busy && !flight && !Ppush.job && Ppush.t > [0, 4.2, 2, 1.5][S.up.pip]) { const P = S.plots[S.isl]; let k = P.findIndex((p, k) => p.c >= 0 && !p.w && HU.cuddle !== k); if (k < 0 && S.up.pip > 1) k = P.findIndex((p, k) => stage(p) === 3 && p.c < 5 && HU.cuddle !== k); if (k >= 0) Ppush.job = { k, t: 0 }; Ppush.t = 0; }
  const to = V3(); if (J.ride) to.copy(V3(.2, 1.9, -.9).applyQuaternion(cart.quaternion)).add(cart.position); else if (Ppush.job) { to.copy(crest(S.isl, Ppush.job.k, 2.1)); Ppush.job.t += dt; if (Pp.distanceTo(to) < .6 || Ppush.job.t > 3) { act(S.isl, Ppush.job.k, true); Ppush.job = null; } } else if (hint) to.copy(g.at).add(V3(g.at.x > C.x + .5 ? -1 : 1, 1.35, .2)); else to.copy(juno.position).add(V3(.95, 1.75, .25));
  Pp.lerp(to, 1 - Math.exp(-(J.ride ? 14 : 4.5) * dt)); pip.position.copy(Pp).y += Math.sin(T * 2.6) * .1; const look = hint ? g.at : juno.position, pdx = look.x - Pp.x, pdz = look.z - Pp.z; Ppush.spin = Math.max(0, (Ppush.spin || 0) - dt * 1.3); pip.rotation.y = lerp(pip.rotation.y, clamp(Math.atan2(pdx, pdz), -1, 1), 1 - Math.exp(-6 * dt)) + Ppush.spin * dt * 22; pip.rotation.z = Math.sin(T * 1.7) * .07; pip.userData.eyes.scale.y = T % 3.7 < .13 ? .1 : 1; pip.userData.jet.scale.y = .28 + Math.sin(T * 30) * .05;
  arrow.visible = !!hint; if (hint) { arrow.position.copy(g.at); arrow.userData.m.position.y = 1.25 + Math.abs(Math.sin(T * 3.6)) * .4; arrow.userData.m.rotation.y = T * 2; const r = arrow.userData.r; r.position.y = C.y + .32 - g.at.y; r.scale.setScalar(1 + Math.sin(T * 4) * .07); r.visible = Math.hypot(g.at.x - C.x, g.at.z - C.z) < 5; }
  // recorder
  tape.visible = playing && S.ch < 4 && S.isl === S.ch && S.star === 2 && !S.tape; if (S.ch < 4) { const [x, z] = TAPE_AT[S.ch]; tape.position.set(CENTERS[S.ch].x + x, CENTERS[S.ch].y + isles[S.ch].y(x, z) + .05 + Math.abs(Math.sin(T * 3)) * .1, CENTERS[S.ch].z + z); tape.rotation.y = Math.sin(T * 2) * .4; } glows.tape.visible = tape.visible; glows.tape.position.copy(tape.position).y += .5; glows.tape.material.opacity = .35 + .35 * Math.sin(T * 4); if (tape.visible && Math.random() < dt * 3) sparks.add(tape.position.x, tape.position.y + .6, tape.position.z, { c: '#ffd07a', vy: 1.4, l: 1.5, s: .3, dr: .1 });
  // the Hush
  hushSpot(); HU.pos.lerp(HU.to, 1 - Math.exp(-(S.isl === 4 ? 1.8 : .7) * dt)); HU.wob = Math.max(0, (HU.wob || 0) - dt); const hs = lerp(hush.scale.x, HU.s, 1 - Math.exp(-2 * dt)), wb = Math.sin(HU.wob * 20) * HU.wob * .12, shiver = S.ch < 4 && !S.done ? Math.sin(T * 38) * .012 * (Math.sin(T * .8) > .3 ? 1 : 0) : 0; hush.scale.setScalar(hs); hush.scale.y *= 1 + wb; hush.position.copy(HU.pos); hush.position.y += Math.sin(T * 1.1) * .18; hush.position.x += shiver * hs; hush.rotation.y = S.done ? 0 : clamp(Math.atan2(juno.position.x - hush.position.x, juno.position.z - hush.position.z), -.7, .7); hush.rotation.x = S.done ? .1 : .16;
  HU.blink -= dt; if (HU.blink < 0) HU.blink = rand(2, 5); hush.userData.lidded.forEach(e => e.scale.y = HU.blink < .14 ? .08 : HU.cuddle >= 0 ? .3 : 1); if (S.done) { glows.heart.visible = true; glows.heart.position.copy(hush.position).z -= 2; glows.heart.scale.setScalar(40); glows.heart.material.opacity = .32; } else if (!HU.held) glows.heart.visible = false;
  // Grandma
  if (vega.visible) { if (S.done && !busy) { VG.tx = .9; VG.tz = -5; } const ex = VG.tx - VG.x, ez = VG.tz - VG.z, e = Math.hypot(ex, ez), v = e > .1 ? 2 : 0; if (v) { VG.x += ex / e * v * dt; VG.z += ez / e * v * dt; } vega.position.set(C.x + VG.x, C.y + L.y(VG.x, VG.z), C.z + VG.z); const f = v ? Math.atan2(ex, ez) : busy ? .9 : .15; vega.rotation.y = lerp(vega.rotation.y, f, 1 - Math.exp(-7 * dt)); animatePerson(vega, dt, T, { speed: v }); }
  // decorations, rocks, towers
  for (const o of me.decor.children) { const u = o.userData; if (u.spin) u.spin.rotation.z = T * .9; if (u.swing) u.swing.rotation.x = Math.sin(T * 1.6) * .35; if (u.bubbles && Math.random() < dt * 7) { const w = o.getWorldPosition(V3()); sparks.add(w.x + rand(-.2, .2), w.y + 1.4, w.z, { c: '#a8f5ff', vx: rand(-.9, .9), vy: rand(2, 3), vz: rand(-.9, .9), gr: 4, l: 1.2, s: .28, dr: .3 }); } }
  isles.forEach(o => { if (o.g.visible) o.drift.children.forEach(m => { m.rotation.y += dt * .12; m.position.y += Math.cos(T * .5 + m.userData.p) * dt * .12; }); }); pylons.forEach((m, k) => { const u = m.userData; u.pop = Math.max(0, (u.pop || 0) - dt * 2.5); m.scale.setScalar(1 + Math.sin(u.pop * 9) * u.pop * .2 + (storm.on && storm.col === k ? Math.abs(Math.sin(T * 5)) * .14 : 0)); });
  // drifting pollen
  if (Math.random() < dt * 9) { const a = rand(0, 6.28), e = rand(1, 8); sparks.add(C.x + Math.sin(a) * e, C.y + rand(.2, 3), C.z + Math.cos(a) * e, { c: ['#fff0b0', '#a8ffe8', '#ffc8ec'][Math.floor(rand(0, 3))], vx: rand(-.3, .5), vy: rand(.1, .4), l: 3.5, s: .2, dr: .05 }); }
  sparks.update(dt);
  // constellation
  cons.forEach(c => { if (!c.visible) return; c.position.copy(conPos()); const u = c.userData; u.flash = Math.max(0, (u.flash || 0) - dt * .5); u.stars.forEach((m, i) => m.scale.setScalar(m.userData.base * (1 + .14 * Math.sin(T * 2.3 + i * 1.9) + (m.userData.on ? u.flash * 1.6 : 0)))); });
  // light and mood
  const prog = S.done || !playing ? 1 : clamp((S.ch + S.star / 3) / 5), amb = me.life.a.value, kk = 1 - Math.exp(-1.5 * dt), TN = [[1, 1, 1], [.72, 1.02, 1.25], [1.35, .82, .72], [1.15, .85, 1.35], [.72, .9, 1.15]][S.isl]; SU.uBright.value = lerp(SU.uBright.value, lerp(.34, 1.05, Math.max(amb, prog * .6)), kk); SU.uDawn.value = dawn * .9; SU.uStars.value = lerp(SU.uStars.value, .12 + .88 * prog, kk); SU.uTint.value.lerp(new THREE.Color(...TN), kk); if (storm.on) SU.uTint.value.lerp(new THREE.Color(...(storm.col ? [.5, 1.1, 2.1] : [2, .6, 1.4])), .05);
  const ic = S.isl === 1 ? .72 : 1; hemi.intensity = (lerp(1.35, 1.25, amb) + dawn * .25) * ic; sun.intensity = (lerp(2.3, 3.1, amb) + dawn * .4) * ic; sun.color.setRGB(1, lerp(.72, .64, dawn), lerp(.42, .34, dawn)); scene.fog.color.setRGB(lerp(.022, .32, dawn), lerp(.014, .13, dawn), lerp(.085, .22, dawn)); sun.position.copy(C).add(V3(-8, 14, 7)); sun.target.position.copy(C);
  // camera
  const asp = clamp(W / H, .42, 1.9), dist = Math.max(15, 8.7 / asp) * (view.zoom ? 1.16 : 1); if (!playing) { cp.copy(C).add(V3(Math.sin(T * .11) * 4.5, 5.2, lerp(21, 15, clamp(asp - .4)))); cl.copy(C).add(V3(0, 3.4 + (asp < .8 ? 1.5 : 0), -5)); } else if (flight && J.ride) { const k = flight.k, to = cart.position; cp.copy(to).add(V3(lerp(1.5, 0, k), lerp(4.5, 8, ease(clamp(k * 2 - 1))), lerp(11.5, dist * .85, k))); cl.copy(to).add(V3(0, 1, -5)); } else if (view.cut) { cp.copy(view.cut.p); cp.z += Math.max(0, .6 - asp) * 16; cl.copy(view.cut.l); } else { const fx = J.x * .62, fz = J.z * .42; cp.copy(C).add(V3(fx, dist * .53, dist * .86 + fz)); cl.copy(C).add(V3(fx, .4 + (view.zoom ? 2.2 : 0), -2.9 + fz)); if (view.peek) { view.peek.t -= dt; cl.lerp(view.peek.p, .6); cp.lerp(view.peek.p, .25); if (view.peek.t < 0) view.peek = null; } }
  const ck = view.init ? 1 - Math.exp(-(flight ? 5 : view.cut || !playing ? 1.6 : 3.2) * dt) : 1; view.init = true; view.p.lerp(cp, ck); view.l.lerp(cl, ck); camera.position.copy(view.p); shake = Math.max(0, shake - dt * .6); if (shake) camera.position.add(V3(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(shake * .5)); camera.lookAt(view.l); camera.updateMatrixWorld(); sky.position.copy(camera.position); const PLp = sky.userData.PL.position; PLp.lerp(playing ? V3(66, -52, -290) : V3(34, -2, -290), T < .1 ? 1 : 1 - Math.exp(-.8 * dt));
  drawBadges(); drawEdge(tape.visible && !busy ? tape.position : g.now ? g.at : null);
}
const draw = () => composer.render();
let last = performance.now(), acc = 0, cnt = 0, warm = 0;
function frame(now) {
  requestAnimationFrame(frame); if (paused || window.starlight?.hold) { last = now; return; } const raw = (now - last) / 1000; last = now; update(Math.min(.05, raw)); draw();
  // turn effects down by itself when the phone can't keep up
  if (S.q === 'auto' && (warm += raw) > 4 && raw < .5) { acc += raw; if (++cnt === 70) { if (acc / cnt > .024 && level < 4) { level++; resize(); } acc = cnt = 0; } }
}

// ---------- Start ----------
async function begin(isNew) {
  $('title').classList.add('hide'); A.start(); if (!isNew) { playing = true; hud(); return; }
  isles.forEach(L => { L.life.a.value = L.life.b.value = 1; }); hush.visible = false; await say(INTRO); busy++; sfx.drain(); shake = .25; playing = true; SU.uStars.value = 1; const me = isles[0].life; me.b.value = 1; me.a.value = .06; me.c.value.set(0, -9);
  isles.forEach((L, i) => { if (i) L.life.a.value = L.life.b.value = .06; }); await tween(3.2, k => { me.r.value = k * 26; }, x => x); me.r.value = 99; me.b.value = .06; busy--; await say(INTRO2); card('Chapter 1', CHAPTERS[0].title); save(); lastHud = ''; hud();
}
$('play').onclick = () => { if (hasSave) begin(false); else { S = { ...fresh(), mute: S.mute, q: S.q }; sync(); begin(true); } };
$('fresh').onclick = () => { const k = $('fresh'); if (k.dataset.sure) { S = fresh(); sync(); begin(true); } else { k.dataset.sure = 1; k.textContent = 'Erase the old farm and start?'; } };
photos(); if (S.q === 'lo') level = 3; resize(); sync(); if (!hasSave) { S.plots[0].forEach((p, k) => { p.c = [0, 2, 3, 4, 1, 0][k]; p.t = 99; p.w = true; }); isles.forEach(L => { L.life.a.value = L.life.b.value = 1; }); } if (hasSave) { $('play').textContent = 'Keep playing'; $('fresh').classList.remove('hide'); }
setInterval(save, 5000); update(.016);
window.starlight = { get S() { return S; }, jump, sync, fly, relight, next, hud, goal, act, queue, view, things, storm, HU, J, isBusy: () => busy, talking: () => !!talk, flying: () => !!flight, proj, crest, draw, async step(sec, d = .033) { for (let t = 0; t < sec; t += d) { update(d); await null; await null; } }, hold: false, level: n => { level = n; resize(); } };
draw(); $('title').classList.remove('hide'); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 650); requestAnimationFrame(frame);
