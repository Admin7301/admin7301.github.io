// Juno, Pip, Grandma Vega, the Hush, the Barrow and every crop.
import * as THREE from 'three';
import { Build, paint, ball, cone, cyl, pill, ring, tube, gem, star, leaf, rng, TIME } from './paint.js';

const M = paint();                                   // full color, always
const M2 = paint(undefined, { side: THREE.DoubleSide });
const group = (...k) => { const g = new THREE.Group(); k.forEach(x => g.add(x)); return g; };
const pivot = (mesh, x, y, z) => { const g = group(mesh); g.position.set(x, y, z); return g; };

export function person(k) {
  const body = new Build()
    .add(pill(.27, .22), k.suit, { top: k.suitTop, p: [0, .62, 0], s: [1, 1, .86] })
    .add(ring(.265, .045), k.trim, { p: [0, .5, 0], r: [Math.PI / 2, 0, 0], s: [1, .86, 1] })
    .add(ring(.17, .06), k.trim, { p: [0, .9, 0], r: [Math.PI / 2, 0, 0] })
    .add(star(.09, .03), '#ffe27a', { p: [.11, .72, .235], r: [-.1, .3, 0], glow: .6 })
    .add(new THREE.BoxGeometry(.36, .4, .2, 2, 2, 2), k.pack, { top: k.packTop, p: [0, .68, -.3] })
    .add(cyl(.05, .05, 8), k.trim, { p: [-.1, .86, -.3], s: [1, .16, 1] })
    .add(ball(8), '#7ff5e0', { p: [-.1, 1.05, -.3], s: .06, glow: 1 });
  if (k.shawl) body.add(cone(14), k.shawl, { p: [0, .5, 0], s: [.46, .5, .42], top: k.shawlTop });
  const head = new Build()
    .add(ball(16), k.skin, { top: k.skinTop, p: [0, .36, 0], s: [.40, .37, .37] })
    .add(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, 1.45), k.hair, { top: k.hairTop, p: [0, .41, -.05], s: [.44, .40, .41], r: [-.42, 0, 0], wob: .05 })
    .add(ball(8), k.skin, { p: [.40, .33, 0], s: [.07, .09, .07] }).add(ball(8), k.skin, { p: [-.40, .33, 0], s: [.07, .09, .07] });
  for (const x of [-1, 1]) {
    head.add(ball(10), '#2a1733', { p: [x * .145, .36, .335], s: [.062, .088, .04] })
      .add(ball(6), '#ffffff', { p: [x * .145 + .02, .395, .372], s: [.022, .026, .012], glow: .8 })
      .add(ball(8), k.blush, { p: [x * .245, .265, .285], s: [.062, .036, .03] })
      .add(pill(.014, .07), k.hair, { p: [x * .15, .487, .335], r: [0, 0, Math.PI / 2 + x * -.15] });
    if (k.glasses) head.add(ring(.105, .014), '#ffcf6b', { p: [x * .145, .36, .372], glow: .25 });
  }
  head.add(ring(.07, .014, Math.PI), '#7a2b3c', { p: [0, .265, .352], r: [-.15, 0, Math.PI] });
  if (k.bun) head.add(ball(12), k.hair, { top: k.hairTop, p: [0, .86, -.1], s: [.2, .17, .2], wob: .08 }).add(pill(.02, .4), '#ffcf6b', { p: [0, .86, -.1], r: [0, 0, 1.2] });
  else for (const x of [-1, 1]) head.add(ball(12), k.hair, { top: k.hairTop, p: [x * .37, .70, -.09], s: .2, wob: .14, seed: x }).add(ring(.09, .035), '#ffcf5a', { p: [x * .285, .60, -.07], r: [0, .6 * x, x * .8] });
  const arm = () => new Build().add(pill(.085, .2), k.suit, { top: k.suitTop, p: [0, -.16, 0] }).add(ball(8), k.glove, { p: [0, -.35, 0], s: .105 }).mesh(M);
  const leg = () => new Build().add(pill(.1, .14), k.suit, { p: [0, -.12, 0] }).add(ball(8), k.boot, { top: k.bootTop, p: [0, -.29, .04], s: [.125, .1, .17] }).mesh(M);
  const g = new THREE.Group(), rig = group(body.mesh(M));
  const H = pivot(head.mesh(M), 0, .95, 0), aL = pivot(arm(), -.3, .83, 0), aR = pivot(arm(), .3, .83, 0), lL = pivot(leg(), -.13, .38, 0), lR = pivot(leg(), .13, .38, 0);
  const scarf = []; if (!k.shawl) { let par = rig; for (let i = 0; i < 4; i++) { const s = pivot(new Build().add(new THREE.BoxGeometry(.15 - i * .012, .035, .2), i % 2 ? '#ffcf5a' : '#ff6b5e', { p: [0, 0, -.1] }).mesh(M), i ? 0 : .12, i ? 0 : .93, i ? -.19 : -.14); par.add(s); par = s; scarf.push(s); } }
  rig.add(H, aL, aR, lL, lR); g.add(rig);
  g.userData = { rig, H, aL, aR, lL, lR, scarf, act: 0, wave: 0 };
  return g;
}
export const juno = () => person({ skin: '#a8643c', skinTop: '#c98252', hair: '#2b1838', hairTop: '#56306b', blush: '#e0705a', suit: '#e8932f', suitTop: '#ffc453', trim: '#fff1d0', pack: '#2f7f86', packTop: '#57c4b8', glove: '#fff1d0', boot: '#6a3a86', bootTop: '#9a62b8' });
export const vega = () => person({ skin: '#a8643c', skinTop: '#c98252', hair: '#c9c3e6', hairTop: '#ffffff', blush: '#e0705a', suit: '#3f7f8f', suitTop: '#67b9b4', trim: '#fff1d0', pack: '#8a5a3a', packTop: '#b98150', glove: '#a8643c', boot: '#7a4630', bootTop: '#a5684a', shawl: '#a9497f', shawlTop: '#ff9fb0', glasses: true, bun: true });

export function animatePerson(g, dt, t, { speed = 0, float = 0 } = {}) {
  const u = g.userData, w = u.walk = (u.walk || 0) + dt * (4 + speed * 1.7) * (float ? .5 : 1), k = Math.min(1, speed / 2);
  const swing = Math.sin(w * 1.6) * k;
  u.lL.rotation.x = swing * .95; u.lR.rotation.x = -swing * .95;
  u.act = Math.max(0, u.act - dt * 2.6);
  const reach = Math.sin(Math.min(1, u.act) * Math.PI);
  u.aL.rotation.x = -swing * .8 - reach * 1.7; u.aR.rotation.x = swing * .8 - reach * 1.9 - u.wave * 2.7;
  u.aL.rotation.z = -.22 - float * .4; u.aR.rotation.z = .22 + float * .4 + u.wave * (.25 + Math.sin(t * 9) * .25);
  const hop = Math.abs(Math.sin(w * (float ? 1.1 : 1.6))) * k;
  u.rig.position.y = hop * (.1 + float * .55) + Math.sin(t * 2.1) * .012;
  const sq = 1 + (hop - .5) * .07 * k + Math.sin(t * 2.1) * .012 - reach * .07; u.rig.scale.set(2 - sq, sq, 2 - sq).multiplyScalar(1);
  u.H.rotation.x = Math.sin(t * 1.3) * .03 + reach * .25; u.H.rotation.z = Math.sin(t * .9) * .04 + swing * .05;
  u.scarf.forEach((s, i) => { s.rotation.x = -(.55 - k * .62) * (i ? .55 : 1.5) + Math.sin(t * 5 - i) * (.07 + k * .16); s.rotation.y = Math.sin(t * 3.3 - i * .9) * (.1 + k * .15); });
}

export function pip() {
  const b = new Build()
    .add(ball(18), '#d9cfe8', { top: '#fffaf0', s: [.37, .34, .35] })
    .add(ring(.355, .03), '#ff8f5e', { r: [Math.PI / 2, 0, 0], p: [0, -.05, 0] })
    .add(ball(16), '#241a44', { top: '#3b2f6e', p: [0, .04, .13], s: [.285, .21, .25] })
    .add(cyl(.02, .02, 6), '#8a7fb0', { p: [0, .32, 0], s: [1, .2, 1] })
    .add(leaf(.11, .28, .6), '#3fbf7f', { top: '#a8f57e', p: [0, .5, 0], r: [-.4, .9, 0] }).add(leaf(.11, .28, .6), '#3fbf7f', { top: '#a8f57e', p: [0, .5, 0], r: [-.4, -2.1, 0] })
    .add(ball(8), '#ffd766', { p: [0, .53, 0], s: .05, glow: 1 })
    .add(cyl(.13, .08, 12), '#8a7fb0', { p: [0, -.43, 0], s: [1, .12, 1] });
  for (const x of [-1, 1]) b.add(ball(8), '#ff8f5e', { top: '#ffc07a', p: [x * .39, -.02, 0], s: [.07, .13, .1] });
  const eyes = new THREE.Group();
  for (const x of [-1, 1]) { const e = new Build().add(pill(.042, .05), '#7dfff0', { glow: 1 }).mesh(M, false); e.position.set(x * .1, .06, .365); eyes.add(e); }
  const jet = new THREE.Mesh(cone(10), new THREE.MeshBasicMaterial({ color: 0x7dfff0, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); jet.rotation.x = Math.PI; jet.position.y = -.42; jet.scale.set(.09, .3, .09);
  const g = group(b.mesh(M2), eyes, jet); g.userData = { eyes, jet }; return g;
}

const hushV = `uniform float uTime,uFur,uBright; varying vec3 vN,vV; varying float vD; varying vec3 vP;
 float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);} float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){ float d=n(normal*2.6+vec3(0.,-uTime*.55,0.))*.7+n(normal*6.+vec3(uTime*.4))*.3; vD=d; vP=position; vec3 p=position*vec3(1.,.95,1.)+normal*(d-.4)*uFur; vec3 q=p; if(p.y<0.)p.xz*=1.+.22*-p.y; p.y=max(p.y,-.82+d*.1); p=mix(p,q,uBright);
 vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const hushF = `uniform float uTime,uBright,uWarm; varying vec3 vN,vV,vP; varying float vD; void main(){ float f=pow(clamp(1.-dot(vN,vV),0.,1.),2.2);
 vec3 dark=mix(vec3(.018,.010,.055),vec3(.07,.035,.17),vD)+f*mix(vec3(.28,.18,.75),vec3(.95,.45,.4),uWarm)*.9;
 float l=exp(-dot(vP.xy-vec2(.0,-.28),vP.xy-vec2(.0,-.28))*16.)*step(0.,vP.z); dark=mix(dark,vec3(1.,.42,.07),clamp(l*(.75+.2*sin(uTime*3.)+uWarm*.3),0.,1.));
 vec3 lit=mix(vec3(.95,.36,.03),vec3(1.25,.80,.16),vD)+f*vec3(.9,.30,.10); gl_FragColor=vec4(mix(dark,lit,uBright),1.); }`;
export function hush() {
  const u = { uTime: TIME, uBright: { value: 0 }, uWarm: { value: 0 }, uFur: { value: .5 } };
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 24), new THREE.ShaderMaterial({ vertexShader: hushV, fragmentShader: hushF, uniforms: u }));
  const eyes = new THREE.Group(), happy = new THREE.Group(), lidded = [];
  for (const x of [-1, 1]) {
    const e = group(new Build().add(ball(14), '#fff6df', { s: [.2, .25, .1], glow: .75 }).mesh(M, false), new Build().add(ball(10), '#241040', { p: [x * -.03, -.01, .075], s: [.115, .15, .05] }).add(ball(6), '#ffffff', { p: [x * -.03 + .045, .06, .125], s: .04, glow: 1 }).mesh(M, false));
    e.position.set(x * .34, .2, .96); e.rotation.y = x * .3; eyes.add(e); lidded.push(e);
    const a = new Build().add(ring(.16, .038, Math.PI), '#8a3a1c').mesh(M, false); a.position.set(x * .36, .12, 1.12); happy.add(a);
    const c = new Build().add(ball(8), '#ff7a6a', { s: [.11, .06, .03], glow: .3 }).mesh(M, false); c.position.set(x * .58, -.06, 1.0); happy.add(c);
  }
  const sm = new Build().add(ring(.13, .032, Math.PI), '#8a3a1c').mesh(M, false); sm.rotation.z = Math.PI; sm.position.set(0, -.02, 1.16); happy.add(sm); happy.visible = false;
  const g = group(body, eyes, happy); g.userData = { u, eyes, happy, lidded }; return g;
}

export function barrow() {
  const b = new Build(), wood = '#8a5433', wt = '#c98750';
  b.add(new THREE.BoxGeometry(1, .5, 1.3, 2, 2, 2), wood, { top: wt, p: [0, .62, 0], s: [1, 1, 1] }).add(new THREE.BoxGeometry(.84, .1, 1.14), '#4a2a3a', { p: [0, .86, 0] })
    .add(ring(.27, .075), '#3b2f6e', { p: [0, .28, .78], r: [0, Math.PI / 2, 0] }).add(ball(8), '#ffcf5a', { p: [0, .28, .78], s: .09, glow: .4 })
    .add(star(.2, .06), '#ffe27a', { p: [0, .64, .68], glow: .5 });
  for (const x of [-1, 1]) b.add(tube([[x * .4, .3, .8], [x * .46, .55, 0], [x * .42, .85, -1.2]], .045), '#5a3326', { top: wt }).add(cyl(.13, .2, 12), '#b9b2d6', { top: '#f2ecff', p: [x * .62, .5, -.75], r: [1.45, 0, 0], s: [1, .8, 1] }).add(ring(.19, .035), '#ff8f5e', { p: [x * .62, .5, -.72] }).add(cone(10), '#ff6b5e', { p: [x * .62, .58, .05], r: [1.5, 0, 0], s: [.14, .3, .14] });
  const g = group(b.mesh(M)), fl = []; for (const x of [-1, 1]) { const f = new THREE.Mesh(cone(10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(x * .62, .5, -.8); f.visible = false; g.add(f); fl.push(f); } g.userData = { fl }; return g;
}

export function recorder() {
  const g = group(new Build().add(new THREE.BoxGeometry(.62, .44, .24, 2, 2, 2), '#d1553f', { top: '#ff9a62', p: [0, .24, 0] }).add(ring(.1, .03), '#fff1d0', { p: [-.15, .26, .13] }).add(ring(.1, .03), '#fff1d0', { p: [.15, .26, .13] }).add(star(.12, .04), '#ffe27a', { p: [0, .55, 0], glow: 1 }).add(cyl(.015, .015, 6), '#fff1d0', { p: [.24, .44, 0], s: [1, .4, 1], r: [0, 0, -.3] }).add(ball(6), '#7dfff0', { p: [.36, .84, 0], s: .05, glow: 1 }).mesh(M)); return g;
}

// ---------- Crops. Each has its own silhouette and four stages ----------
const P2 = Math.PI * 2, cache = {};
function sprout(b, a, c) { b.add(cyl(.03, .05, 6), a, { s: [1, .25, 1], sway: .5 }); for (let i = 0; i < 2; i++) b.add(leaf(.12, .34, .8), a, { top: c, p: [0, .2, 0], r: [.5, i * Math.PI + .5, 0], order: 'YXZ', sway: .8 }); b.add(ball(6), c, { p: [0, .32, 0], s: .06, glow: 1, sway: 1 }); }
const DRAW = [
  (b, s) => { // Glowbean: curly vine with hanging lanterns
    const H = [0, .8, 1.35, 1.6][s], r = rng(4), pts = []; for (let i = 0; i <= 9; i++) { const k = i / 9; pts.push([Math.sin(k * 8) * .17 * (1 + k), k * H, Math.cos(k * 8) * .17]); } pts.push([.3, H * 1.02, .1], [.42, H * .9, .1]);
    b.add(tube(pts, .045, 50), '#1f7a5c', { top: '#6fe08a', sway: 1 });
    for (let i = 0; i < 5 + s * 2; i++) { const k = (i + 1) / (6 + s * 2); b.add(leaf(.16, .42, .7), '#178064', { top: '#9df57c', p: [Math.sin(k * 8) * .17, k * H, Math.cos(k * 8) * .17], r: [1.0, i * 2.4, 0], order: 'YXZ', sway: 1 }); }
    if (s > 1) for (let i = 0; i < 7; i++) { const a = i * 2.4, y = H * (.42 + i * .085), q = .36 + r() * .1, z = s > 2 ? 1 : .5; b.add(tube([[Math.sin(a) * .15, y + .14, Math.cos(a) * .15], [Math.sin(a) * q * .8, y + .18, Math.cos(a) * q * .8], [Math.sin(a) * q, y, Math.cos(a) * q]], .014, 8), '#3fae7a', { sway: 1 }); b.add(pill(.085 * z, .15 * z), s > 2 ? '#28d9b4' : '#4fae8a', { top: s > 2 ? '#c8fff0' : '#7fd0a0', p: [Math.sin(a) * q, y - .1, Math.cos(a) * q], r: [0, 0, .25], glow: s > 2 ? .9 : .1, sway: 1 }); }
  },
  (b, s) => { // Frostberry: icy spikes and round berries
    const r = rng(9), n = [0, 6, 10, 12][s], z = [0, .6, .85, 1][s];
    for (let i = 0; i < n; i++) { const a = i * 2.4, t = .35 + (i % 3) * .28; b.add(gem(), '#3c6fc4', { top: '#e6fbff', p: [Math.sin(a) * .2 * z, .34 * z, Math.cos(a) * .2 * z], r: [t, a, 0], order: 'YXZ', s: [.1 * z, .62 * z, .05], sway: .25, glow: .12 }); }
    if (s > 1) for (let i = 0; i < 9; i++) { const a = i * 2.4 + .6, q = .2 + (i % 3) * .13, y = .5 + (2 - i % 3) * .2 + r() * .08, k = s > 2 ? .145 : .08; b.add(ball(10), s > 2 ? '#4a8dff' : '#7d9fd0', { top: '#dff6ff', p: [Math.sin(a) * q, y, Math.cos(a) * q], s: k, glow: s > 2 ? .75 : .1, sway: .3 }).add(cone(5), '#ffffff', { p: [Math.sin(a) * q, y + k * .8, Math.cos(a) * q], s: [.06, .07, .06], sway: .3 }); }
  },
  (b, s) => { // Cometcorn: tall stalk, cob with a blazing tail
    const H = [0, .9, 1.5, 1.7][s]; b.add(tube([[0, 0, 0], [.05, H * .5, 0], [0, H, 0]], .06), '#7a7a24', { top: '#c9d24a', sway: .8 });
    for (let i = 0; i < 4 + s; i++) b.add(leaf(.12, .85, 1.1), '#6c8f2a', { top: '#f0e05a', p: [0, .15 + i * H * .12, 0], r: [.45, i * 2.4, 0], order: 'YXZ', sway: 1 });
    if (s > 1) { const z = s > 2 ? 1 : .6; b.add(ball(12), '#ff8a1e', { top: '#fff0a0', p: [0, H + .2, 0], s: [.2 * z, .42 * z, .2 * z], glow: s > 2 ? .75 : .1, sway: .8 }); if (s > 2) { for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const a = i / 9 * P2 + j * .35, y = H - .05 + j * .13, q = .2 * Math.cos((j - 2) * .42); b.add(ball(5), '#ffb52e', { top: '#fff7c8', p: [Math.sin(a) * q, y, Math.cos(a) * q], s: .05, glow: .9, sway: .8 }); } for (let i = 0; i < 7; i++) b.add(leaf(.07, .85, .9), '#ff5a2a', { top: '#ffe27a', p: [0, H + .45, 0], r: [-.1 - (i % 3) * .2, i * .9, 0], order: 'YXZ', glow: .9, sway: 1.5 }); } }
  },
  (b, s) => { // Zapple: bonsai tree crackling with charge
    const z = [0, .6, .85, 1][s]; b.add(tube([[0, 0, 0], [.16 * z, .35 * z, 0], [-.1 * z, .75 * z, .05], [.05, 1.15 * z, 0]], .085 * z), '#4a2452', { top: '#9a5a8a' }).add(tube([[-.05 * z, .65 * z, 0], [-.35 * z, .95 * z, .1]], .05 * z, 8), '#6a3a6a');
    for (const [x, y, w, q] of [[.1, 1.35, 0, .46], [-.38, 1.1, .12, .33], [.42, 1.12, -.05, .32], [0, 1.1, .32, .3]]) b.add(ball(12), '#6a2a9a', { top: '#ff8ad0', p: [x * z, y * z, w * z], s: q * z, wob: .16, seed: x, sway: .35 });
    if (s > 1) for (let i = 0; i < 7; i++) { const a = i * 2.4, q = .42, y = 1 + (i % 3) * .24, k = s > 2 ? .125 : .07; b.add(ball(10), s > 2 ? '#ff2f8f' : '#b04a8a', { top: '#ffd0ee', p: [Math.sin(a) * q, y * z, Math.cos(a) * q], s: k, glow: s > 2 ? .85 : .1, sway: .35 }); }
    if (s > 2) for (let i = 0; i < 4; i++) { const a = i * 1.6 + .4, q = .68; b.add(tube([[Math.sin(a) * q, 1.55, Math.cos(a) * q], [Math.sin(a + .15) * q, 1.38, Math.cos(a + .15) * q], [Math.sin(a - .08) * q, 1.3, Math.cos(a - .08) * q], [Math.sin(a + .1) * q, 1.08, Math.cos(a + .1) * q]], .022, 12), '#9ff6ff', { glow: 1.4 }); }
  },
  (b, s) => { // Moonmelon: a glowing striped moon on a vine
    for (let i = 0; i < 3 + s * 2; i++) b.add(leaf(.27, .62, .9), '#2a6f5a', { top: '#bfeb7a', p: [0, .05, 0], r: [1.15 - (i % 2) * .4, i * 2.4, 0], order: 'YXZ', sway: .8 });
    b.add(tube([[-.5, .04, .3], [-.2, .2, .35], [.2, .06, .45], [.5, .18, .2], [.62, .45, .1], [.5, .5, .2]], .035, 30), '#3f8f5a', { sway: .5 });
    if (s > 1) { const z = s > 2 ? .6 : .3, y = z * .85 + .03; b.add(ball(18), s > 2 ? '#a9d85a' : '#6f9a5a', { top: s > 2 ? '#fffbd0' : '#a8c880', p: [0, y, 0], s: [z * 1.08, z * .92, z], glow: s > 2 ? .55 : .05 }); for (let i = 0; i < 7; i++) b.add(ring(1, .035, Math.PI), '#5b9a4a', { p: [0, y, 0], r: [0, i / 7 * P2, Math.PI / 2], order: 'YXZ', s: [z * .93, z * 1.09, z * 1.0], glow: .2 }); if (s > 2) for (const [a, e, q] of [[.3, .2, .13], [-.5, .5, .09], [.9, .7, .1], [-.2, -.15, .08], [2.5, .4, .12]]) b.add(ring(1, .25), '#fff7c0', { p: [Math.sin(a) * Math.cos(e) * z * 1.06, y + Math.sin(e) * z * .9, Math.cos(a) * Math.cos(e) * z], r: [-e, a, 0], order: 'YXZ', s: q, glow: 1.1 }); }
  },
  (b, s) => { // Heartbloom: a great layered lotus
    const H = [0, .5, .8, 1][s]; b.add(tube([[0, 0, 0], [.08, H * .5, 0], [0, H, 0]], .08), '#3a8f6a', { top: '#a8e07a', sway: .4 });
    for (let i = 0; i < 6; i++) b.add(leaf(.3, .95, .6), '#1f6f66', { top: '#7fe0a0', p: [0, .05, 0], r: [1.2, i * 1.05, 0], order: 'YXZ', sway: .5 });
    if (s > 1) for (let j = 0; j < (s > 2 ? 4 : 2); j++) for (let i = 0; i < 9; i++) b.add(leaf(.24 - j * .025, .95 - j * .13, .5), '#ff4f78', { top: '#ffe6b8', p: [0, H, 0], r: [(s > 2 ? 1.15 : .35) - j * .3, i / 9 * P2 + j * .35, 0], order: 'YXZ', glow: s > 2 ? .6 + j * .1 : .25, sway: .4 });
    if (s > 2) b.add(ball(14), '#ffc24a', { top: '#fffbe0', p: [0, H + .22, 0], s: .21, glow: 1.5, sway: .4 });
  },
];
const LOOK = [['#1f7a5c', '#8ff5d0'], ['#3c6fc4', '#cfeeff'], ['#7a7a24', '#ffe27a'], ['#6a2a7a', '#ff9ad8'], ['#2a6f5a', '#e2f59a'], ['#3a8f6a', '#ff9a9a']];
export function cropGeo(c, s) { return cache[c + '_' + s] ??= (() => { const b = new Build(); s ? DRAW[c](b, s) : sprout(b, ...LOOK[c]); return b.geo(); })(); }
export function cropMesh() { const m = new THREE.Mesh(cropGeo(0, 0), M2); m.castShadow = true; return m; }
export { M as SOLID, M2 as SOLID2 };
