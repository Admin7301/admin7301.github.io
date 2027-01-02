// The painterly look: one shared material plus a small shape builder.
import * as THREE from 'three';

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v;
}
export const TIME = { value: 0 }, WIND = { value: 1 };

const ramp = new THREE.DataTexture(new Uint8Array([52, 70, 104, 168, 222, 246, 255, 255]), 8, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;

// "Life" is how much color a place has. 0 is moonlit gray, 1 is full color. A glowing wave carries the change outward.
export const newLife = (x = 0, z = 0, v = 1) => ({ c: { value: new THREE.Vector2(x, z) }, r: { value: 99 }, a: { value: v }, b: { value: v } });
export const ALIVE = newLife();

export function paint(life = ALIVE, opts = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...opts });
  m.userData.rim = { value: new THREE.Color(0x9a8cff) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: TIME, uWind: WIND, uC: life.c, uR: life.r, uA: life.a, uB: life.b, uRim: m.userData.rim });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aux; varying vec2 vAux; varying vec3 vW; uniform float uTime, uWind;`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vAux = aux;
        vec4 w0 = vec4(position, 1.);
        #ifdef USE_INSTANCING
          w0 = instanceMatrix * w0;
        #endif
        w0 = modelMatrix * w0;
        float sw = aux.y * uWind;
        transformed.x += sw * .09 * sin(uTime * 1.5 + w0.x * .6 + w0.z * .45);
        transformed.z += sw * .06 * cos(uTime * 1.9 + w0.x * .5);`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 w1 = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          w1 = instanceMatrix * w1;
        #endif
        vW = (modelMatrix * w1).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vAux; varying vec3 vW; uniform vec2 uC; uniform float uR, uA, uB; uniform vec3 uRim;
        float ph(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float pn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float brush = pn(vW * vec3(1.3, 2.6, 1.3)) * .6 + pn(vW * vec3(5., 9., 3.)) * .4;
        diffuseColor.rgb *= .80 + .40 * brush;`)
      .replace('#include <opaque_fragment>', `
        float fr = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
        outgoingLight += uRim * fr * .42 * (1. - clamp(vAux.x, 0., 1.));
        outgoingLight = mix(outgoingLight, pow(diffuseColor.rgb, vec3(1.55)) * (.95 + .55 * vAux.x), clamp(vAux.x, 0., 1.));
        outgoingLight = max(vec3(0.), mix(vec3(dot(outgoingLight, vec3(.3, .55, .15))), outgoingLight, 1.28));
        float dW = distance(vW.xz, uC) + (pn(vW * .9) - .5) * 1.6;
        float live = mix(uB, uA, 1. - smoothstep(uR - 1.2, uR + .6, dW));
        float lum = dot(outgoingLight, vec3(.3, .55, .15));
        vec3 dead = (lum * vec3(.50, .60, .92) + vec3(.008, .012, .03)) * .8;
        outgoingLight = mix(dead, outgoingLight, live);
        outgoingLight += vec3(1., .78, .35) * exp(-pow((dW - uR) * 1.3, 2.)) * 1.6 * step(uR, 40.);
        #include <opaque_fragment>`);
  };
  return m;
}

// Collects primitives and bakes them into one mesh with colors, glow and sway stored per vertex.
export class Build {
  constructor() { this.P = []; this.N = []; this.C = []; this.A = []; this.I = []; }
  add(geo, col, o = {}) {
    const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = g.boundingBox.max.y - y0 || 1;
    const c0 = new THREE.Color(col), c1 = new THREE.Color(o.top ?? col), c = new THREE.Color(), base = this.P.length / 3;
    const ts = []; for (let i = 0; i < p.count; i++) ts.push((p.getY(i) - y0) / yh);
    if (o.wob) for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (noise(x * 3.1 + 7 + (o.seed || 0), y * 3.1 + z * 2.3) - .5) * 2 * o.wob;
      p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
    }
    const s = o.s ?? 1, m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]), o.order || 'XYZ')),
      Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    if (o.m) m.premultiply(o.m);
    g.applyMatrix4(m);
    for (let i = 0; i < p.count; i++) {
      this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i));
      c.copy(c0).lerp(c1, ts[i]); this.C.push(c.r, c.g, c.b);
      this.A.push(o.glow || 0, (o.sway || 0) * Math.max(0, p.getY(i)));
    }
    if (g.index) for (const i of g.index.array) this.I.push(base + i); else for (let i = 0; i < p.count; i++) this.I.push(base + i);
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(this.A, 2));
    g.setIndex(this.I); return g;
  }
  mesh(mat, shadow = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
}
// Shape shorthand
export const ball = (d = 14) => BALL[d] ??= new THREE.SphereGeometry(1, d * 2, d);
const BALL = {};
export const cone = (n = 10) => CONE[n] ??= new THREE.ConeGeometry(1, 1, n, 3).translate(0, .5, 0);
const CONE = {};
export const cyl = (top = 1, bot = 1, n = 16) => new THREE.CylinderGeometry(top, bot, 1, n, 3).translate(0, .5, 0);
export const pill = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
export const ring = (r, t, a = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, 28, a);
export const tube = (pts, r, seg = 20) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8);
export const gem = () => new THREE.OctahedronGeometry(1, 0);
export const star = (r = 1, d = .35) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * .5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .08 * r, bevelThickness: .08 * r, bevelSegments: 2, steps: 1 }).translate(0, 0, -d / 2); };
// A curved leaf that starts at the origin and points along +y
export const leaf = (w = .3, l = 1, bend = .4) => { const g = new THREE.PlaneGeometry(1, 1, 4, 8).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); const k = Math.sin(Math.PI * Math.min(1, y * .92 + .06)) ** .8; p.setXYZ(i, x * 2 * w * k, y * l * (1 - bend * y * .3), bend * y * y * l - Math.abs(x) * w * k * .5); } g.computeVertexNormals(); return g; };
