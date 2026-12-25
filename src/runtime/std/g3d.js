// g3d: VelloScript's own 3D library, written from scratch (no three.js).
// Scenes, cameras, meshes, materials, lights, orbit controls and an animation loop.
// Draws with WebGL; when WebGL is missing it falls back to a software renderer on a 2D canvas.
import { R, str, toList, Named } from "../core.js";
import { cleanupLater } from "./ui.js";

const opts = (args) => (args.length && args[args.length - 1] instanceof Named ? args.pop().o : {});

// ---------------- math ----------------
export class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { if (Array.isArray(x)) [x, y, z] = x; this.x = x; this.y = y ?? x; this.z = z ?? x; return this; }
  op_add(o) { return new Vec3(this.x + o.x, this.y + o.y, this.z + o.z); }
  op_sub(o) { return new Vec3(this.x - o.x, this.y - o.y, this.z - o.z); }
  op_mul(k) { return new Vec3(this.x * k, this.y * k, this.z * k); }
  len() { return Math.hypot(this.x, this.y, this.z); }
  to_list() { return [this.x, this.y, this.z]; }
  to_str() { return `Vec3(${+this.x.toFixed(3)}, ${+this.y.toFixed(3)}, ${+this.z.toFixed(3)})`; }
}
const v3 = (a) => (a instanceof Vec3 ? a : Array.isArray(a) ? new Vec3(a[0], a[1], a[2]) : new Vec3());
const M = {
  ident: () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  },
  perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far), m = new Float32Array(16);
    m[0] = f / aspect; m[5] = f; m[10] = (far + near) * nf; m[11] = -1; m[14] = 2 * far * near * nf;
    return m;
  },
  lookAt(eye, target, up = [0, 1, 0]) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    const m = new Float32Array(16);
    m[0] = xx; m[1] = yx; m[2] = zx; m[4] = xy; m[5] = yy; m[6] = zy; m[8] = xz; m[9] = yz; m[10] = zz;
    m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    m[15] = 1;
    return m;
  },
  // translation * rotation (Y, X, Z order) * scale
  trs(p, r, s) {
    const cx = Math.cos(r.x), sx = Math.sin(r.x), cy = Math.cos(r.y), sy = Math.sin(r.y), cz = Math.cos(r.z), sz = Math.sin(r.z);
    const m00 = cy * cz + sy * sx * sz, m01 = -cy * sz + sy * sx * cz, m02 = sy * cx;
    const m10 = cx * sz, m11 = cx * cz, m12 = -sx;
    const m20 = -sy * cz + cy * sx * sz, m21 = sy * sz + cy * sx * cz, m22 = cy * cx;
    const m = new Float32Array(16);
    m[0] = m00 * s.x; m[1] = m10 * s.x; m[2] = m20 * s.x;
    m[4] = m01 * s.y; m[5] = m11 * s.y; m[6] = m21 * s.y;
    m[8] = m02 * s.z; m[9] = m12 * s.z; m[10] = m22 * s.z;
    m[12] = p.x; m[13] = p.y; m[14] = p.z; m[15] = 1;
    return m;
  },
  apply(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; },
  normal(m) {
    // inverse-transpose of the upper 3x3, good enough for uniform and non-uniform scale
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
    const det = a * A + b * B + c * C || 1;
    return new Float32Array([A / det, B / det, C / det, -(b * i - c * h) / det, (a * i - c * g) / det, -(a * h - b * g) / det, (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det]);
  },
};

function color(c) {
  if (Array.isArray(c)) return c.map((x) => (x > 1 ? x / 255 : x));
  if (typeof c === "number") return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  const s = String(c || "#ffffff").replace("#", "");
  const n = parseInt(s.length === 3 ? [...s].map((x) => x + x).join("") : s, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// ---------------- geometry ----------------
class Geometry {
  constructor(positions, normals, indices) { this.positions = Float32Array.from(positions); this.normals = Float32Array.from(normals); this.indices = Uint32Array.from(indices); this.gl = null; }
}
function boxGeo(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2, P = [], N = [], I = [];
  const faces = [[[1, 0, 0], [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]]], [[-1, 0, 0], [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]], [[0, 1, 0], [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]], [[0, -1, 0], [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]], [[0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]], [[0, 0, -1], [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]]];
  for (const [n, vs] of faces) { const b = P.length / 3; for (const v of vs) { P.push(...v); N.push(...n); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  return new Geometry(P, N, I);
}
function sphereGeo(r, seg = 32, rings = 18) {
  const P = [], N = [], I = [];
  for (let i = 0; i <= rings; i++) {
    const th = (i / rings) * Math.PI;
    for (let j = 0; j <= seg; j++) {
      const ph = (j / seg) * Math.PI * 2;
      const nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph);
      P.push(r * nx, r * ny, r * nz); N.push(nx, ny, nz);
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  return new Geometry(P, N, I);
}
function planeGeo(w, d) { const x = w / 2, z = d / 2; return new Geometry([-x, 0, z, x, 0, z, x, 0, -z, -x, 0, -z], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3]); }
function cylinderGeo(rt, rb, h, seg = 32) {
  const P = [], N = [], I = [], hy = h / 2, slope = (rb - rt) / h;
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(1, slope);
    P.push(rt * c, hy, rt * s, rb * c, -hy, rb * s); N.push(c / l, slope / l, s / l, c / l, slope / l, s / l);
  }
  for (let i = 0; i < seg; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  for (const [y, r, ny] of [[hy, rt, 1], [-hy, rb, -1]]) {
    if (r <= 0) continue;
    const c0 = P.length / 3; P.push(0, y, 0); N.push(0, ny, 0);
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; P.push(r * Math.cos(a), y, r * Math.sin(a)); N.push(0, ny, 0); }
    for (let i = 1; i <= seg; i++) ny > 0 ? I.push(c0, c0 + i + 1, c0 + i) : I.push(c0, c0 + i, c0 + i + 1);
  }
  return new Geometry(P, N, I);
}
function torusGeo(R0, r, seg = 48, tube = 16) {
  const P = [], N = [], I = [];
  for (let i = 0; i <= seg; i++) {
    const u = (i / seg) * Math.PI * 2;
    for (let j = 0; j <= tube; j++) {
      const v = (j / tube) * Math.PI * 2, cx = Math.cos(u), sx = Math.sin(u);
      P.push((R0 + r * Math.cos(v)) * cx, r * Math.sin(v), (R0 + r * Math.cos(v)) * sx);
      N.push(Math.cos(v) * cx, Math.sin(v), Math.cos(v) * sx);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) { const a = i * (tube + 1) + j, b = a + tube + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  return new Geometry(P, N, I);
}
function parseObj(text) {
  const vs = [], ns = [], P = [], N = [], I = [];
  for (const line of String(text).split("\n")) {
    const p = line.trim().split(/\s+/);
    if (p[0] === "v") vs.push(p.slice(1, 4).map(Number));
    else if (p[0] === "vn") ns.push(p.slice(1, 4).map(Number));
    else if (p[0] === "f") {
      const idx = p.slice(1).map((t) => { const [vi, , ni] = t.split("/"); return [(+vi > 0 ? +vi - 1 : vs.length + +vi), ni ? (+ni > 0 ? +ni - 1 : ns.length + +ni) : -1]; });
      for (let k = 1; k + 1 < idx.length; k++) {
        const tri = [idx[0], idx[k], idx[k + 1]];
        const [a, b, c] = tri.map(([vi]) => vs[vi]);
        const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        const l = Math.hypot(...fn) || 1; fn = fn.map((x) => x / l);
        for (const [vi, ni] of tri) { I.push(P.length / 3); P.push(...vs[vi]); N.push(...(ni >= 0 && ns[ni] ? ns[ni] : fn)); }
      }
    }
  }
  return new Geometry(P, N, I);
}

// ---------------- scene graph ----------------
let ids = 0;
class Object3D {
  constructor() { this.id = ++ids; this.position = new Vec3(); this.rotation = new Vec3(); this.scale = new Vec3(1, 1, 1); this.children = []; this.visible = true; this.parent = null; this.name = ""; }
  add(...objs) { for (const o of objs.flat()) { if (!o) continue; o.parent = this; this.children.push(o); } return this; }
  remove(o) { this.children = this.children.filter((c) => c !== o); return this; }
  move(x, y, z) { this.position.x += x; this.position.y += y; this.position.z += z; return this; }
  rotate(x, y, z) { this.rotation.x += x; this.rotation.y += y; this.rotation.z += z; return this; }
  at(x, y, z) { if (Array.isArray(x)) [x, y, z] = x; this.position.set(x, y, z); return this; }
  scaled(k) { this.scale.set(k, k, k); return this; }
  world() { const m = M.trs(this.position, this.rotation, this.scale); return this.parent && this.parent.world ? M.mul(this.parent.world(), m) : m; }
}
class Mesh extends Object3D {
  constructor(geo, o = {}) {
    super();
    this.geometry = geo;
    this.material = { color: color(o.color ?? "#7c5cff"), shading: o.shading || "phong", shininess: o.shininess ?? 32, opacity: o.opacity ?? 1, emissive: color(o.emissive ?? "#000000"), wireframe: !!o.wireframe };
    if (o.position) this.at(o.position);
  }
  set_color(c) { this.material.color = color(c); return this; }
  to_str() { return `Mesh(${this.geometry.indices.length / 3} triangles)`; }
}
class Group extends Object3D { to_str() { return `Group(${this.children.length})`; } }
class Light {
  constructor(kind, o = {}) {
    this.kind = kind; this.color = color(o.color ?? "#ffffff"); this.intensity = o.intensity ?? (kind === "ambient" ? 0.35 : 1);
    this.direction = v3(o.direction || [-1, -2, -1.5]); this.position = v3(o.position || [3, 4, 3]);
  }
  to_str() { return `Light(${this.kind})`; }
}
class Scene extends Object3D {
  constructor(o = {}) { super(); this.background = color(o.background ?? "#0b0d12"); this.lights = []; this.fog = o.fog ?? 0; }
  add(...objs) { for (const o of objs.flat()) { if (o instanceof Light) this.lights.push(o); else super.add(o); } return this; }
  to_str() { return `Scene(${this.children.length} objects, ${this.lights.length} lights)`; }
}
class Camera {
  constructor(o = {}) { this.fov = o.fov ?? 60; this.position = v3(o.position || [0, 2, 6]); this.target = v3(o.target || [0, 0, 0]); this.near = o.near ?? 0.1; this.far = o.far ?? 500; }
  look_at(x, y, z) { if (Array.isArray(x)) [x, y, z] = x; this.target.set(x, y, z); return this; }
  view() { return M.lookAt(this.position.to_list(), this.target.to_list()); }
  to_str() { return `Camera(fov ${this.fov})`; }
}

// ---------------- WebGL renderer ----------------
const VS = `attribute vec3 p;attribute vec3 n;uniform mat4 uM,uV,uP;uniform mat3 uN;varying vec3 vN;varying vec3 vW;
void main(){vec4 w=uM*vec4(p,1.0);vW=w.xyz;vN=normalize(uN*n);gl_Position=uP*uV*w;}`;
const FS = `precision mediump float;varying vec3 vN;varying vec3 vW;uniform vec3 uC,uE,uCam,uBg;uniform float uShin,uOp,uFog;uniform int uMode;
uniform int uLn;uniform int uLk[8];uniform vec3 uLc[8];uniform vec3 uLv[8];uniform float uLi[8];
void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);if(dot(N,V)<0.0)N=-N;vec3 col=uE;
if(uMode==0){col+=uC;}else{
for(int i=0;i<8;i++){if(i>=uLn)break;vec3 lc=uLc[i]*uLi[i];
if(uLk[i]==0){col+=uC*lc;}else{vec3 L=uLk[i]==1?normalize(-uLv[i]):normalize(uLv[i]-vW);float att=uLk[i]==2?1.0/(1.0+0.05*dot(uLv[i]-vW,uLv[i]-vW)):1.0;
float d=max(dot(N,L),0.0);col+=uC*lc*d*att;if(uMode==2){vec3 H=normalize(L+V);col+=lc*pow(max(dot(N,H),0.0),uShin)*0.5*att;}}}}
if(uFog>0.0){float f=1.0-exp(-uFog*length(uCam-vW));col=mix(col,uBg,clamp(f,0.0,1.0));}
gl_FragColor=vec4(col,uOp);}`;
class GLRenderer {
  constructor(canvas) {
    const gl = canvas.getContext("webgl", { antialias: true }) || canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("no webgl");
    this.gl = gl; this.kind = "webgl";
    this.uint = !!gl.getExtension("OES_element_index_uint");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    this.pr = pr; gl.useProgram(pr);
    this.a = { p: gl.getAttribLocation(pr, "p"), n: gl.getAttribLocation(pr, "n") };
    this.u = {};
    for (const n of ["uM", "uV", "uP", "uN", "uC", "uE", "uCam", "uBg", "uShin", "uOp", "uFog", "uMode", "uLn"]) this.u[n] = gl.getUniformLocation(pr, n);
    for (const n of ["uLk", "uLc", "uLv", "uLi"]) this.u[n] = gl.getUniformLocation(pr, n + "[0]");
    gl.enable(gl.DEPTH_TEST);
  }
  upload(geo) {
    const gl = this.gl;
    if (geo.gl && geo.gl.ctx === gl) return geo.gl;
    const mk = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
    const idx = this.uint ? geo.indices : Uint16Array.from(geo.indices);
    geo.gl = { ctx: gl, p: mk(gl.ARRAY_BUFFER, geo.positions), n: mk(gl.ARRAY_BUFFER, geo.normals), i: mk(gl.ELEMENT_ARRAY_BUFFER, idx), count: geo.indices.length, type: this.uint ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
    return geo.gl;
  }
  render(scene, cam, w, h) {
    const gl = this.gl, u = this.u;
    gl.viewport(0, 0, w, h);
    const bg = scene.background;
    gl.clearColor(bg[0], bg[1], bg[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.uP, false, M.perspective((cam.fov * Math.PI) / 180, w / h, cam.near, cam.far));
    gl.uniformMatrix4fv(u.uV, false, cam.view());
    gl.uniform3fv(u.uCam, cam.position.to_list());
    gl.uniform3fv(u.uBg, bg);
    gl.uniform1f(u.uFog, scene.fog || 0);
    const L = scene.lights.slice(0, 8);
    const lights = L.length ? L : [new Light("ambient"), new Light("directional")];
    gl.uniform1i(u.uLn, lights.length);
    gl.uniform1iv(u.uLk, Int32Array.from(lights.map((l) => (l.kind === "ambient" ? 0 : l.kind === "point" ? 2 : 1))));
    gl.uniform3fv(u.uLc, Float32Array.from(lights.flatMap((l) => l.color)));
    gl.uniform3fv(u.uLv, Float32Array.from(lights.flatMap((l) => (l.kind === "point" ? l.position.to_list() : l.direction.to_list()))));
    gl.uniform1fv(u.uLi, Float32Array.from(lights.map((l) => l.intensity)));
    const meshes = [];
    const walk = (o, parentM) => {
      if (!o.visible) return;
      const m = parentM ? M.mul(parentM, M.trs(o.position, o.rotation, o.scale)) : M.trs(o.position, o.rotation, o.scale);
      if (o instanceof Mesh) meshes.push([o, m]);
      for (const c of o.children) walk(c, m);
    };
    for (const c of scene.children) walk(c, null);
    // opaque first, then transparent
    meshes.sort((a, b) => (a[0].material.opacity < 1) - (b[0].material.opacity < 1));
    for (const [mesh, m] of meshes) {
      const g = this.upload(mesh.geometry), mat = mesh.material;
      if (mat.opacity < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
      gl.uniformMatrix4fv(u.uM, false, m);
      gl.uniformMatrix3fv(u.uN, false, M.normal(m));
      gl.uniform3fv(u.uC, mat.color); gl.uniform3fv(u.uE, mat.emissive);
      gl.uniform1f(u.uShin, mat.shininess); gl.uniform1f(u.uOp, mat.opacity);
      gl.uniform1i(u.uMode, mat.shading === "basic" ? 0 : mat.shading === "lambert" || mat.shading === "flat" ? 1 : 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.p); gl.enableVertexAttribArray(this.a.p); gl.vertexAttribPointer(this.a.p, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.n); gl.enableVertexAttribArray(this.a.n); gl.vertexAttribPointer(this.a.n, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i);
      gl.drawElements(mat.wireframe ? gl.LINES : gl.TRIANGLES, g.count, g.type, 0);
    }
  }
}

// ---------------- software renderer (no WebGL) ----------------
// A real rasterizer: clipping at the near plane, a depth buffer and smooth (Gouraud) shading.
class SoftRenderer {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext("2d"); if (!this.ctx) throw new Error("This browser cannot draw on a canvas"); this.kind = "software"; }
  render(scene, cam, w, h) {
    w |= 0; h |= 0;
    if (!this.img || this.img.width !== w || this.img.height !== h) { this.img = this.ctx.createImageData(w, h); this.depth = new Float32Array(w * h); }
    const px = this.img.data, depth = this.depth, bg = scene.background;
    const br = bg[0] * 255, bgc = bg[1] * 255, bb = bg[2] * 255;
    for (let i = 0; i < w * h; i++) { px[i * 4] = br; px[i * 4 + 1] = bgc; px[i * 4 + 2] = bb; px[i * 4 + 3] = 255; depth[i] = Infinity; }
    const P = M.perspective((cam.fov * Math.PI) / 180, w / h, cam.near, cam.far), PV = M.mul(P, cam.view());
    const lights = scene.lights.length ? scene.lights : [new Light("ambient"), new Light("directional")];
    const camP = cam.position, fog = scene.fog || 0;
    const shade = (mat, wx, wy, wz, nx, ny, nz) => {
      if (mat.shading === "basic") return [mat.color[0], mat.color[1], mat.color[2]];
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let vx = camP.x - wx, vy = camP.y - wy, vz = camP.z - wz;
      const vl = Math.hypot(vx, vy, vz) || 1; vx /= vl; vy /= vl; vz /= vl;
      if (nx * vx + ny * vy + nz * vz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const c = [mat.emissive[0], mat.emissive[1], mat.emissive[2]];
      for (const l of lights) {
        const k = l.intensity;
        if (l.kind === "ambient") { for (let i = 0; i < 3; i++) c[i] += mat.color[i] * l.color[i] * k; continue; }
        let lx, ly, lz, att = 1;
        if (l.kind === "point") { lx = l.position.x - wx; ly = l.position.y - wy; lz = l.position.z - wz; const d2 = lx * lx + ly * ly + lz * lz; att = 1 / (1 + 0.05 * d2); }
        else { lx = -l.direction.x; ly = -l.direction.y; lz = -l.direction.z; }
        const ll = Math.hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
        const d = Math.max(0, nx * lx + ny * ly + nz * lz) * att;
        let sp = 0;
        if (mat.shading === "phong" && d > 0) { let hx = lx + vx, hy = ly + vy, hz = lz + vz; const hl = Math.hypot(hx, hy, hz) || 1; sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), mat.shininess) * 0.5 * att; }
        for (let i = 0; i < 3; i++) c[i] += (mat.color[i] * d + sp) * l.color[i] * k;
      }
      if (fog > 0) { const f = Math.min(1, 1 - Math.exp(-fog * vl)); for (let i = 0; i < 3; i++) c[i] = c[i] * (1 - f) + bg[i] * f; }
      return c;
    };
    const tri = (a, b, c, alpha) => {
      // a, b, c: [sx, sy, z, r, g, b]
      let minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), maxX = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      let minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), maxY = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9) return;
      const inv = 1 / area;
      for (let y = minY; y <= maxY; y++) {
        const py = y + 0.5;
        for (let x = minX; x <= maxX; x++) {
          const pxx = x + 0.5;
          const w0 = ((b[0] - pxx) * (c[1] - py) - (b[1] - py) * (c[0] - pxx)) * inv;
          const w1 = ((c[0] - pxx) * (a[1] - py) - (c[1] - py) * (a[0] - pxx)) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          const i = y * w + x;
          if (z >= depth[i]) continue;
          const r = (w0 * a[3] + w1 * b[3] + w2 * c[3]) * 255, g = (w0 * a[4] + w1 * b[4] + w2 * c[4]) * 255, bl = (w0 * a[5] + w1 * b[5] + w2 * c[5]) * 255;
          const o = i * 4;
          if (alpha < 1) { px[o] = px[o] * (1 - alpha) + r * alpha; px[o + 1] = px[o + 1] * (1 - alpha) + g * alpha; px[o + 2] = px[o + 2] * (1 - alpha) + bl * alpha; }
          else { depth[i] = z; px[o] = r; px[o + 1] = g; px[o + 2] = bl; }
        }
      }
    };
    const near = 1e-3;
    const toScreen = (v) => [((v[0] / v[3]) * 0.5 + 0.5) * w, (1 - ((v[1] / v[3]) * 0.5 + 0.5)) * h, v[2] / v[3], v[4], v[5], v[6]];
    const lerp = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t);
    const drawPoly = (poly, alpha) => {
      // clip against the near plane (w > near) in clip space
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const pi = p[3] > near, qi = q[3] > near;
        if (pi) out.push(p);
        if (pi !== qi) out.push(lerp(p, q, (near - p[3]) / (q[3] - p[3])));
      }
      if (out.length < 3) return;
      const s = out.map(toScreen);
      for (let i = 1; i + 1 < s.length; i++) tri(s[0], s[i], s[i + 1], alpha);
    };
    const meshes = [];
    const walk = (o, parentM) => {
      if (!o.visible) return;
      const m = parentM ? M.mul(parentM, M.trs(o.position, o.rotation, o.scale)) : M.trs(o.position, o.rotation, o.scale);
      if (o instanceof Mesh) meshes.push([o, m]);
      for (const ch of o.children) walk(ch, m);
    };
    for (const c of scene.children) walk(c, null);
    meshes.sort((a, b) => (a[0].material.opacity < 1) - (b[0].material.opacity < 1));
    for (const [mesh, m] of meshes) {
      const g = mesh.geometry, pos = g.positions, nor = g.normals, idx = g.indices, mat = mesh.material, nm = M.normal(m);
      const V = [];
      for (let i = 0; i < pos.length; i += 3) {
        const wv = M.apply(m, pos[i], pos[i + 1], pos[i + 2]);
        const nx = nm[0] * nor[i] + nm[3] * nor[i + 1] + nm[6] * nor[i + 2], ny = nm[1] * nor[i] + nm[4] * nor[i + 1] + nm[7] * nor[i + 2], nz = nm[2] * nor[i] + nm[5] * nor[i + 1] + nm[8] * nor[i + 2];
        const col = shade(mat, wv[0], wv[1], wv[2], nx, ny, nz);
        const c = M.apply(PV, wv[0], wv[1], wv[2]);
        V.push([c[0], c[1], c[2], c[3], Math.min(1, col[0]), Math.min(1, col[1]), Math.min(1, col[2])]);
      }
      for (let t = 0; t < idx.length; t += 3) drawPoly([V[idx[t]], V[idx[t + 1]], V[idx[t + 2]]], mat.opacity);
    }
    this.ctx.putImageData(this.img, 0, 0);
  }
}

// ---------------- view: canvas, controls and loop ----------------
class View {
  constructor(scene, cam, o = {}) {
    if (typeof document === "undefined") throw new Error("g3d draws in a browser window. Run this program with `velo run` (it opens one) or in the playground.");
    this.scene = scene; this.camera = cam;
    const c = document.createElement("canvas");
    this.element = c;
    this.fixed = !!(o.width && o.height);
    this.w = o.width || 800; this.h = o.height || 480;
    c.style.cssText = `display:block;max-width:100%;border-radius:12px;touch-action:none;${this.fixed ? "" : "width:100%;"}`;
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    this.dpr = dpr;
    c.width = this.w * dpr; c.height = this.h * dpr;
    if (!this.fixed) c.style.aspectRatio = `${this.w} / ${this.h}`;
    try { if (o.software) throw new Error("software"); this.r = new GLRenderer(c); } catch { this.r = new SoftRenderer(c); }
    this.renderer = this.r.kind;
    if (o.mount !== false) (o.parent || R.uiRoot || document.body).appendChild(c);
    if (o.controls === "orbit" || o.controls === true) this.orbit();
    this.running = false;
    cleanupLater(() => this.stop());
    if (!this.fixed && typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => { const r = c.getBoundingClientRect(); if (r.width > 0) { c.width = Math.round(r.width * dpr); c.height = Math.round((r.width * this.h) / this.w * dpr); this.draw(); } });
      this.ro.observe(c);
    }
    this.draw();
  }
  draw() { this.r.render(this.scene, this.camera, this.element.width, this.element.height); return this; }
  loop(f) {
    this.running = true;
    let last = performance.now(), t0 = last;
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      try { if (f) f(dt, (now - t0) / 1000); } catch (e) { this.running = false; R.err("g3d: " + (e && e.message || e) + "\n"); return; }
      this.draw();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
    return this;
  }
  stop() { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); return this; }
  orbit() {
    const c = this.element, cam = this.camera;
    const off = cam.position.op_sub(cam.target);
    let r = off.len(), yaw = Math.atan2(off.x, off.z), pitch = Math.asin(off.y / (r || 1));
    const apply = () => {
      pitch = Math.max(-1.5, Math.min(1.5, pitch));
      cam.position.set(cam.target.x + r * Math.cos(pitch) * Math.sin(yaw), cam.target.y + r * Math.sin(pitch), cam.target.z + r * Math.cos(pitch) * Math.cos(yaw));
      if (!this.running) this.draw();
    };
    let drag = null;
    c.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", (e) => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.008; pitch += (e.clientY - drag[1]) * 0.008; drag = [e.clientX, e.clientY]; apply(); });
    c.addEventListener("pointerup", () => (drag = null));
    c.addEventListener("wheel", (e) => { e.preventDefault(); r = Math.max(0.5, r * (1 + Math.sign(e.deltaY) * 0.1)); apply(); }, { passive: false });
    return this;
  }
  on_key(f) { const h = (e) => f(e.key); window.addEventListener("keydown", h); cleanupLater(() => window.removeEventListener("keydown", h)); return this; }
  to_str() { return `View(${this.renderer}, ${this.w}x${this.h})`; }
}

export const g3d = {
  scene: (...a) => new Scene(opts(a)),
  camera: (...a) => new Camera(opts(a)),
  group: () => new Group(),
  box: (w = 1, h = w, d = w, ...a) => { const o = opts(a); return new Mesh(boxGeo(+w, +h, +d), o); },
  cube: (s = 1, ...a) => new Mesh(boxGeo(+s, +s, +s), opts(a)),
  sphere: (r = 0.5, ...a) => { const o = opts(a); return new Mesh(sphereGeo(+r, o.segments || 32, o.rings || 18), o); },
  plane: (w = 10, d = w, ...a) => new Mesh(planeGeo(+w, +d), opts(a)),
  cylinder: (r = 0.5, h = 1, ...a) => { const o = opts(a); return new Mesh(cylinderGeo(o.top ?? +r, +r, +h, o.segments || 32), o); },
  cone: (r = 0.5, h = 1, ...a) => { const o = opts(a); return new Mesh(cylinderGeo(0, +r, +h, o.segments || 32), o); },
  torus: (R0 = 1, r = 0.3, ...a) => new Mesh(torusGeo(+R0, +r), opts(a)),
  mesh: (positions, normals, indices, ...a) => new Mesh(new Geometry(toList(positions), toList(normals), toList(indices)), opts(a)),
  obj: (text, ...a) => new Mesh(parseObj(text), opts(a)),
  light: (kind = "directional", ...a) => new Light(kind, opts(a)),
  view: (scene, cam, ...a) => new View(scene, cam, opts(a)),
  vec3: (x, y, z) => new Vec3(x, y, z),
  color: (c) => color(c),
  deg: (d) => (d * Math.PI) / 180,
};
export { Scene, Camera, Mesh, Light, View, M as mat4, parseObj };
