// The anime look: flat two-tone shading, ink outlines, and a small shape builder.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; }
export const TIME = { value: 0 }, INK = { value: 1 };
const ramp = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 255, 255, 255]), 8, 1, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;

// "Shine" is how clean a place looks: 0 is dusty and dull, 1 is bright. A wave of light carries the change outward.
export const newShine = v => ({ r: { value: 99 }, a: { value: v }, b: { value: v }, c: { value: new THREE.Vector2() } });
export const CLEAN = newShine(1);
export function toon(sh = CLEAN, opts = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...opts });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: TIME, uR: sh.r, uA: sh.a, uB: sh.b, uC: sh.c });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux; varying vec2 vAux; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux = aux;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vAux; varying vec3 vW; uniform float uR, uA, uB, uTime; uniform vec2 uC;
      float ph(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float pn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <opaque_fragment>', `
      vec3 V = normalize(vViewPosition);
      #if NUM_DIR_LIGHTS > 0
        float sp = step(.955, dot(normalize(directionalLights[0].direction + V), normal)) * vAux.y; outgoingLight = mix(outgoingLight, vec3(1.), sp * .8);
      #endif
      outgoingLight = mix(outgoingLight, diffuseColor.rgb * (1. + .35 * vAux.x), clamp(vAux.x, 0., 1.));
      float dW = distance(vW.xz, uC), live = mix(uB, uA, 1. - step(uR, dW));
      float gr = step(.56, pn(vW * vec3(1.1, 1.5, 1.1)) * .65 + pn(vW * 3.7) * .35);
      float lum = dot(outgoingLight, vec3(.32, .52, .16)); vec3 dull = mix(vec3(lum), outgoingLight, .42) * vec3(.74, .66, .62) * (1. - gr * .24);
      outgoingLight = mix(dull, outgoingLight, live);
      outgoingLight += vec3(1., .95, .7) * smoothstep(.9, 0., abs(dW - uR)) * step(uR, 40.);
      #include <opaque_fragment>`);
  };
  return m;
}
const inkMat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: INK, c: { value: new THREE.Color('#2b1436') } }, vertexShader: 'attribute vec3 sn;uniform float w;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize((modelViewMatrix*vec4(sn,0.)).xyz);vec2 o=normalize(vec2(projectionMatrix[0][0]*n.x,projectionMatrix[1][1]*n.y)+1e-5);p.xy+=o*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*w*p.w;gl_Position=p;}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' });

export class Build {
  constructor() { this.P = []; this.N = []; this.C = []; this.A = []; this.I = []; this.S = []; }
  add(geo, col, o = {}) {
    const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = g.boundingBox.max.y - y0 || 1;
    const c0 = new THREE.Color(col), c1 = new THREE.Color(o.top ?? col), c = new THREE.Color(), base = this.P.length / 3, ts = []; for (let i = 0; i < p.count; i++) ts.push((p.getY(i) - y0) / yh);
    // soft normals so ink lines stay closed at corners
    const sm = {}; const key = i => p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); for (let i = 0; i < p.count; i++) { const k = key(i), q = sm[k] ??= [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); }
    const sn = new THREE.Float32BufferAttribute(p.count * 3, 3); for (let i = 0; i < p.count; i++) { const q = sm[key(i)], l = Math.hypot(...q) || 1; sn.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
    if (o.wob) for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (noise(x * 2.7 + 7 + (o.seed || 0), y * 2.7 + z * 2.1) - .5) * 2 * o.wob; p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k); }
    const s = o.s ?? 1, m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]), o.order || 'XYZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    if (o.m) m.premultiply(o.m); g.applyMatrix4(m); const nm = new THREE.Matrix3().getNormalMatrix(m); sn.applyNormalMatrix(nm);
    for (let i = 0; i < p.count; i++) { this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); const nk = o.noink ? 0 : 1; this.S.push(sn.getX(i) * nk, sn.getY(i) * nk, sn.getZ(i) * nk); c.copy(c0).lerp(c1, ts[i]); this.C.push(c.r, c.g, c.b); this.A.push(o.glow || 0, o.gloss || 0); }
    if (g.index) for (const i of g.index.array) this.I.push(base + i); else for (let i = 0; i < p.count; i++) this.I.push(base + i); return this;
  }
  box(x, y, z, w, h, d, col, o = {}) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(o.rad ?? .06, w / 2.1, h / 2.1, d / 2.1)), col, { ...o, p: [x, y + h / 2, z] }); }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['aux', this.A, 2], ['sn', this.S, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.I); return g; }
  mesh(mat, o = {}) { const g = this.geo(), m = new THREE.Mesh(g, mat); m.castShadow = o.shadow !== false; m.receiveShadow = o.recv !== false; if (o.ink !== false) { const k = new THREE.Mesh(g, inkMat); k.userData.ink = 1; m.add(k); } return m; }
}
const B = {}, Cn = {};
export const ball = (d = 14) => B[d] ??= new THREE.SphereGeometry(1, d * 2, d);
export const cone = (n = 12) => Cn[n] ??= new THREE.ConeGeometry(1, 1, n, 1).translate(0, .5, 0);
export const cyl = (t = 1, b = 1, n = 20) => new THREE.CylinderGeometry(t, b, 1, n, 1).translate(0, .5, 0);
export const pill = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
export const ring = (r, t, a = Math.PI * 2, n = 32) => new THREE.TorusGeometry(r, t, 8, n, a);
export const tube = (pts, r, seg = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8);
export const star = (r = 1, d = .3, n = 5, q = .5) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + Math.PI / 2, k = i % 2 ? r * q : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .07 * r, bevelThickness: .07 * r, bevelSegments: 1, steps: 1 }).translate(0, 0, -d / 2); };
// A flat spike of hair: wide at the root, pointed at the tip, along -y
export const lock = (w, l, d = .5, bend = 0) => { const g = new THREE.SphereGeometry(1, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = (1 - y) / 2, k = t < .3 ? 1 : 1 - ((t - .3) / .7) ** 1.25; p.setXYZ(i, p.getX(i) * w * Math.max(k, .02) + bend * t * t, -t * l, p.getZ(i) * w * d * Math.max(k, .02) + t * t * .06); } g.computeVertexNormals(); return g; };
