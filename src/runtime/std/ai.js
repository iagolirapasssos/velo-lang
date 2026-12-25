// VelloScript's own AI library: tensors, neural networks with training, classic machine learning,
// text tools and clients for large language models. Written from scratch, no dependencies.
import { R, str, toList, Named, isPlainObject } from "../core.js";

function opts(args, defaults = {}) {
  const last = args[args.length - 1];
  if (last instanceof Named) return { ...defaults, ...args.pop().o };
  if (isPlainObject(last) && args.length > 1) return { ...defaults, ...args.pop() };
  return { ...defaults };
}

// ---------------- random numbers (seedable) ----------------
let seed = 1234567;
let seeded = false;
function rand() {
  if (!seeded) return Math.random();
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}
function gauss() { return Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand()); }

// ---------------- Tensor (2D, Float64) ----------------
export class Tensor {
  constructor(rows, cols, data) {
    this.rows = rows; this.cols = cols;
    this.data = data || new Float64Array(rows * cols);
  }
  static from(x) {
    if (x instanceof Tensor) return x;
    if (typeof x === "number") return new Tensor(1, 1, Float64Array.of(x));
    const a = toList(x);
    if (!a.length) return new Tensor(0, 0);
    if (!Array.isArray(a[0]) && typeof a[0] === "number") return new Tensor(1, a.length, Float64Array.from(a));
    const rows = a.length, cols = toList(a[0]).length, t = new Tensor(rows, cols);
    for (let i = 0; i < rows; i++) { const r = toList(a[i]); for (let j = 0; j < cols; j++) t.data[i * cols + j] = +r[j]; }
    return t;
  }
  get shape() { return [this.rows, this.cols]; }
  get(i, j = 0) { return this.data[i * this.cols + j]; }
  set(i, j, v) { this.data[i * this.cols + j] = v; return this; }
  row(i) { return new Tensor(1, this.cols, this.data.slice(i * this.cols, (i + 1) * this.cols)); }
  rowsAt(idx) { const t = new Tensor(idx.length, this.cols); for (let k = 0; k < idx.length; k++) t.data.set(this.data.subarray(idx[k] * this.cols, (idx[k] + 1) * this.cols), k * this.cols); return t; }
  map(f) { const t = new Tensor(this.rows, this.cols); for (let i = 0; i < this.data.length; i++) t.data[i] = f(this.data[i]); return t; }
  zip(o, f) {
    o = typeof o === "number" ? o : Tensor.from(o);
    const t = new Tensor(this.rows, this.cols), d = this.data;
    if (typeof o === "number") { for (let i = 0; i < d.length; i++) t.data[i] = f(d[i], o); return t; }
    if (o.rows === this.rows && o.cols === this.cols) { for (let i = 0; i < d.length; i++) t.data[i] = f(d[i], o.data[i]); return t; }
    if (o.rows === 1 && o.cols === this.cols) { for (let i = 0; i < d.length; i++) t.data[i] = f(d[i], o.data[i % this.cols]); return t; }
    if (o.cols === 1 && o.rows === this.rows) { for (let i = 0; i < d.length; i++) t.data[i] = f(d[i], o.data[(i / this.cols) | 0]); return t; }
    throw new Error(`Shapes ${str(this.shape)} and ${str(o.shape)} do not match`);
  }
  op_add(o) { return this.zip(o, (a, b) => a + b); }
  op_sub(o) { return this.zip(o, (a, b) => a - b); }
  op_mul(o) { return this.zip(o, (a, b) => a * b); }
  add(o) { return this.op_add(o); } sub(o) { return this.op_sub(o); } mul(o) { return this.op_mul(o); }
  div(o) { return this.zip(o, (a, b) => a / b); }
  pow(p) { return this.map((x) => x ** p); }
  matmul(o) {
    o = Tensor.from(o);
    if (this.cols !== o.rows) throw new Error(`Cannot multiply ${this.rows}x${this.cols} by ${o.rows}x${o.cols}`);
    return matmul(this, o, new Tensor(this.rows, o.cols));
  }
  dot(o) { return this.matmul(o); }
  T() { const t = new Tensor(this.cols, this.rows); for (let i = 0; i < this.rows; i++) for (let j = 0; j < this.cols; j++) t.data[j * this.rows + i] = this.data[i * this.cols + j]; return t; }
  transpose() { return this.T(); }
  sum(axis) {
    if (axis === undefined || axis === null) { let s = 0; for (const v of this.data) s += v; return s; }
    if (axis === 0) { const t = new Tensor(1, this.cols); for (let i = 0; i < this.rows; i++) for (let j = 0; j < this.cols; j++) t.data[j] += this.data[i * this.cols + j]; return t; }
    const t = new Tensor(this.rows, 1); for (let i = 0; i < this.rows; i++) { let s = 0; for (let j = 0; j < this.cols; j++) s += this.data[i * this.cols + j]; t.data[i] = s; } return t;
  }
  mean(axis) { if (axis === undefined || axis === null) return this.sum() / (this.data.length || 1); const s = this.sum(axis); return s.map((v) => v / (axis === 0 ? this.rows : this.cols)); }
  max() { let m = -Infinity; for (const v of this.data) if (v > m) m = v; return m; }
  min() { let m = Infinity; for (const v of this.data) if (v < m) m = v; return m; }
  argmax(axis = 1) {
    if (axis !== 1) { let b = 0; for (let i = 1; i < this.data.length; i++) if (this.data[i] > this.data[b]) b = i; return b; }
    const out = []; for (let i = 0; i < this.rows; i++) { let b = 0; for (let j = 1; j < this.cols; j++) if (this.data[i * this.cols + j] > this.data[i * this.cols + b]) b = j; out.push(b); } return out;
  }
  reshape(r, c) { if (r * c !== this.data.length) throw new Error("reshape: wrong size"); return new Tensor(r, c, this.data.slice()); }
  copy() { return new Tensor(this.rows, this.cols, this.data.slice()); }
  to_list() { const out = []; for (let i = 0; i < this.rows; i++) out.push(Array.from(this.data.subarray(i * this.cols, (i + 1) * this.cols))); return out; }
  flat() { return Array.from(this.data); }
  len() { return this.rows; }
  op_index(i) { return this.cols === 1 ? this.data[i] : Array.from(this.data.subarray(i * this.cols, (i + 1) * this.cols)); }
  to_str() {
    const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(4).replace(/0+$/, "").replace(/\.$/, ""));
    if (this.rows > 8) return `Tensor(${this.rows}x${this.cols})`;
    return "Tensor[" + this.to_list().map((r) => "[" + r.map(fmt).join(", ") + "]").join(", ") + "]";
  }
}
// cache-friendly i-k-j matrix multiply
function matmul(a, b, out) {
  const n = a.rows, m = a.cols, p = b.cols, A = a.data, B = b.data, C = out.data;
  C.fill(0);
  for (let i = 0; i < n; i++) {
    const io = i * p, ia = i * m;
    for (let k = 0; k < m; k++) {
      const av = A[ia + k];
      if (av === 0) continue;
      const kb = k * p;
      for (let j = 0; j < p; j++) C[io + j] += av * B[kb + j];
    }
  }
  return out;
}
// out = a^T * b
function matmulTA(a, b, out) {
  const n = a.rows, m = a.cols, p = b.cols, A = a.data, B = b.data, C = out.data;
  C.fill(0);
  for (let r = 0; r < n; r++) {
    const ra = r * m, rb = r * p;
    for (let i = 0; i < m; i++) {
      const av = A[ra + i];
      if (av === 0) continue;
      const io = i * p;
      for (let j = 0; j < p; j++) C[io + j] += av * B[rb + j];
    }
  }
  return out;
}
// out = a * b^T
function matmulTB(a, b, out) {
  const n = a.rows, m = a.cols, p = b.rows, A = a.data, B = b.data, C = out.data;
  for (let i = 0; i < n; i++) {
    const ia = i * m;
    for (let j = 0; j < p; j++) {
      const jb = j * m;
      let s = 0;
      for (let k = 0; k < m; k++) s += A[ia + k] * B[jb + k];
      C[i * p + j] = s;
    }
  }
  return out;
}

// ---------------- activations ----------------
const ACT = {
  linear: { f: (x) => x, d: () => 1 },
  relu: { f: (x) => (x > 0 ? x : 0), d: (x, y) => (y > 0 ? 1 : 0) },
  leaky_relu: { f: (x) => (x > 0 ? x : 0.01 * x), d: (x) => (x > 0 ? 1 : 0.01) },
  sigmoid: { f: (x) => 1 / (1 + Math.exp(-x)), d: (x, y) => y * (1 - y) },
  tanh: { f: Math.tanh, d: (x, y) => 1 - y * y },
  softmax: { f: null, d: null },
};
function softmaxRows(z, out) {
  for (let i = 0; i < z.rows; i++) {
    let m = -Infinity;
    for (let j = 0; j < z.cols; j++) m = Math.max(m, z.data[i * z.cols + j]);
    let s = 0;
    for (let j = 0; j < z.cols; j++) { const e = Math.exp(z.data[i * z.cols + j] - m); out.data[i * z.cols + j] = e; s += e; }
    for (let j = 0; j < z.cols; j++) out.data[i * z.cols + j] /= s;
  }
  return out;
}

// ---------------- layers ----------------
class Dense {
  constructor(units, activation = "linear", inputs = null) {
    if (!ACT[activation]) throw new Error(`Unknown activation '${activation}'. Use: ${Object.keys(ACT).join(", ")}`);
    this.units = units; this.activation = activation; this.inputs = inputs; this.W = null; this.b = null;
  }
  build(inputs) {
    this.inputs = inputs;
    const scale = this.activation === "relu" || this.activation === "leaky_relu" ? Math.sqrt(2 / inputs) : Math.sqrt(1 / inputs);
    this.W = new Tensor(inputs, this.units);
    for (let i = 0; i < this.W.data.length; i++) this.W.data[i] = gauss() * scale;
    this.b = new Tensor(1, this.units);
    this.opt = { mW: new Float64Array(this.W.data.length), vW: new Float64Array(this.W.data.length), mb: new Float64Array(this.units), vb: new Float64Array(this.units) };
  }
  forward(X) {
    if (!this.W) this.build(X.cols);
    this.X = X;
    const Z = matmul(X, this.W, new Tensor(X.rows, this.units));
    const bd = this.b.data, zd = Z.data, u = this.units;
    for (let i = 0; i < zd.length; i++) zd[i] += bd[i % u];
    this.Z = Z;
    if (this.activation === "softmax") this.A = softmaxRows(Z, new Tensor(Z.rows, Z.cols));
    else if (this.activation === "linear") this.A = Z;
    else if (this.activation === "relu") { const A = new Tensor(Z.rows, Z.cols), ad = A.data; for (let i = 0; i < zd.length; i++) ad[i] = zd[i] > 0 ? zd[i] : 0; this.A = A; }
    else { const f = ACT[this.activation].f, A = new Tensor(Z.rows, Z.cols); for (let i = 0; i < zd.length; i++) A.data[i] = f(zd[i]); this.A = A; }
    return this.A;
  }
  // dA: gradient of the loss with respect to this layer's output (or dZ when fused)
  backward(dA, fused = false, needInput = true) {
    let dZ = dA;
    if (!fused && this.activation !== "linear") {
      if (this.activation === "softmax") throw new Error("softmax must be the last layer with the cross_entropy loss");
      dZ = new Tensor(dA.rows, dA.cols);
      const dd = dA.data, out = dZ.data, ad = this.A.data, zd = this.Z.data;
      if (this.activation === "relu") for (let i = 0; i < dd.length; i++) out[i] = ad[i] > 0 ? dd[i] : 0;
      else if (this.activation === "tanh") for (let i = 0; i < dd.length; i++) out[i] = dd[i] * (1 - ad[i] * ad[i]);
      else if (this.activation === "sigmoid") for (let i = 0; i < dd.length; i++) out[i] = dd[i] * ad[i] * (1 - ad[i]);
      else { const d = ACT[this.activation].d; for (let i = 0; i < dd.length; i++) out[i] = dd[i] * d(zd[i], ad[i]); }
    }
    this.dW = matmulTA(this.X, dZ, new Tensor(this.inputs, this.units));
    this.db = dZ.sum(0);
    return needInput ? matmulTB(dZ, this.W, new Tensor(dZ.rows, this.inputs)) : null;
  }
  params() { return this.W ? this.W.data.length + this.units : 0; }
  to_str() { return `Dense(${this.units}, ${this.activation})`; }
}
class Dropout {
  constructor(rate = 0.5) { this.rate = rate; this.training = false; }
  forward(X) {
    if (!this.training || this.rate <= 0) return X;
    this.mask = new Float64Array(X.data.length);
    const out = new Tensor(X.rows, X.cols), keep = 1 - this.rate;
    for (let i = 0; i < X.data.length; i++) { this.mask[i] = rand() < keep ? 1 / keep : 0; out.data[i] = X.data[i] * this.mask[i]; }
    return out;
  }
  backward(dA) { if (!dA) return dA; if (!this.mask || !this.training) return dA; const out = new Tensor(dA.rows, dA.cols); for (let i = 0; i < dA.data.length; i++) out.data[i] = dA.data[i] * this.mask[i]; return out; }
  params() { return 0; }
  to_str() { return `Dropout(${this.rate})`; }
}

// ---------------- losses ----------------
const LOSS = {
  mse(A, Y) { let s = 0; for (let i = 0; i < A.data.length; i++) { const d = A.data[i] - Y.data[i]; s += d * d; } return s / A.data.length; },
  mae(A, Y) { let s = 0; for (let i = 0; i < A.data.length; i++) s += Math.abs(A.data[i] - Y.data[i]); return s / A.data.length; },
  binary_crossentropy(A, Y) { let s = 0; for (let i = 0; i < A.data.length; i++) { const a = Math.min(1 - 1e-12, Math.max(1e-12, A.data[i])); s -= Y.data[i] * Math.log(a) + (1 - Y.data[i]) * Math.log(1 - a); } return s / A.data.length; },
  cross_entropy(A, Y) { let s = 0; for (let i = 0; i < A.data.length; i++) if (Y.data[i]) s -= Y.data[i] * Math.log(Math.max(1e-12, A.data[i])); return s / A.rows; },
};
LOSS.categorical_crossentropy = LOSS.cross_entropy;

// ---------------- the model ----------------
class Model {
  constructor(layers = [], o = {}) {
    this.layers = toList(layers);
    this.loss = o.loss || "mse";
    this.optimizer = o.optimizer || "adam";
    this.lr = o.lr ?? o.learning_rate ?? (this.optimizer === "sgd" ? 0.1 : 0.01);
    this.history = [];
    this.t = 0;
  }
  add(layer) { this.layers.push(layer); return this; }
  compile(...a) { const o = opts(a); if (o.loss) this.loss = o.loss; if (o.optimizer) this.optimizer = o.optimizer; if (o.lr !== undefined) this.lr = o.lr; return this; }
  forward(X, training = false) {
    let A = X;
    for (const l of this.layers) { if (l instanceof Dropout) l.training = training; A = l.forward(A); }
    return A;
  }
  predict(x) {
    const X = Tensor.from(x);
    const single = !Array.isArray(toList(x)[0]) && !(x instanceof Tensor);
    const out = this.forward(X, false);
    if (single) return out.cols === 1 ? out.data[0] : Array.from(out.data);
    return out.cols === 1 ? Array.from(out.data) : out.to_list();
  }
  classify(x) {
    const p = this.forward(Tensor.from(x), false);
    const single = !Array.isArray(toList(x)[0]);
    const labels = p.cols === 1 ? Array.from(p.data, (v) => (v >= 0.5 ? 1 : 0)) : p.argmax(1);
    return single ? labels[0] : labels;
  }
  step() {
    this.t++;
    const lr = this.lr, b1 = 0.9, b2 = 0.999, eps = 1e-8, t = this.t;
    for (const l of this.layers) {
      if (!(l instanceof Dense)) continue;
      const c1 = 1 / (1 - b1 ** t), c2 = 1 / (1 - b2 ** t), kind = this.optimizer;
      const upd = (p, g, m, v) => {
        const n = p.length;
        if (kind === "adam") {
          for (let i = 0; i < n; i++) {
            const gi = g[i];
            const mi = (m[i] = b1 * m[i] + (1 - b1) * gi);
            const vi = (v[i] = b2 * v[i] + (1 - b2) * gi * gi);
            p[i] -= (lr * mi * c1) / (Math.sqrt(vi * c2) + eps);
          }
        } else if (kind === "momentum") {
          for (let i = 0; i < n; i++) { m[i] = 0.9 * m[i] + g[i]; p[i] -= lr * m[i]; }
        } else for (let i = 0; i < n; i++) p[i] -= lr * g[i];
      };
      upd(l.W.data, l.dW.data, l.opt.mW, l.opt.vW);
      upd(l.b.data, l.db.data, l.opt.mb, l.opt.vb);
    }
  }
  train_batch(X, Y) {
    const A = this.forward(X, true);
    const last = this.layers[this.layers.length - 1];
    const lossFn = LOSS[this.loss];
    if (!lossFn) throw new Error(`Unknown loss '${this.loss}'. Use: ${Object.keys(LOSS).join(", ")}`);
    if (A.cols !== Y.cols) throw new Error(`The model gives ${A.cols} output(s) but the answers have ${Y.cols}`);
    const loss = lossFn(A, Y);
    const n = A.rows;
    let grad, fused = false;
    if ((this.loss === "cross_entropy" || this.loss === "categorical_crossentropy") && last.activation === "softmax") { grad = A.zip(Y, (a, y) => (a - y) / n); fused = true; }
    else if (this.loss === "binary_crossentropy" && last.activation === "sigmoid") { grad = A.zip(Y, (a, y) => (a - y) / A.data.length); fused = true; }
    else if (this.loss === "mse") grad = A.zip(Y, (a, y) => (2 * (a - y)) / A.data.length);
    else if (this.loss === "mae") grad = A.zip(Y, (a, y) => Math.sign(a - y) / A.data.length);
    else grad = A.zip(Y, (a, y) => (a - y) / n);
    for (let i = this.layers.length - 1; i >= 0; i--) grad = this.layers[i].backward(grad, fused && i === this.layers.length - 1, i > 0);
    this.step();
    return loss;
  }
  fit(x, y, ...rest) {
    const o = opts(rest, { epochs: 100, batch: 32, verbose: false, shuffle: true, every: 0 });
    const X = Tensor.from(x);
    let Y = Tensor.from(y);
    if (Y.rows === 1 && X.rows > 1) Y = Y.T();
    const n = X.rows, idx = Array.from({ length: n }, (_, i) => i);
    const bs = Math.min(o.batch_size || o.batch, n);
    const every = o.every || Math.max(1, Math.floor(o.epochs / 10));
    for (let e = 1; e <= o.epochs; e++) {
      if (o.shuffle) for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      let total = 0, batches = 0;
      for (let s = 0; s < n; s += bs) {
        const part = idx.slice(s, s + bs);
        total += this.train_batch(bs === n && !o.shuffle ? X : X.rowsAt(part), bs === n && !o.shuffle ? Y : Y.rowsAt(part));
        batches++;
      }
      const loss = total / batches;
      this.history.push(loss);
      if (o.verbose && (e % every === 0 || e === 1 || e === o.epochs)) R.out(`epoch ${String(e).padStart(String(o.epochs).length)}/${o.epochs}  loss ${loss.toFixed(6)}\n`);
      if (o.on_epoch) o.on_epoch(e, loss);
      if (o.target_loss !== undefined && loss <= o.target_loss) break;
    }
    return this.history[this.history.length - 1];
  }
  evaluate(x, y) {
    const X = Tensor.from(x);
    let Y = Tensor.from(y);
    if (Y.rows === 1 && X.rows > 1) Y = Y.T();
    const A = this.forward(X);
    const out = { loss: LOSS[this.loss](A, Y) };
    if (A.cols === 1 && (this.loss === "binary_crossentropy")) { let c = 0; for (let i = 0; i < A.rows; i++) if ((A.data[i] >= 0.5 ? 1 : 0) === Y.data[i]) c++; out.accuracy = c / A.rows; }
    if (A.cols > 1) { const p = A.argmax(1), t = Y.argmax(1); out.accuracy = p.filter((v, i) => v === t[i]).length / p.length; }
    return out;
  }
  summary() {
    const lines = this.layers.map((l, i) => `  ${i + 1}. ${l.to_str().padEnd(22)} params: ${l.params()}`);
    const total = this.layers.reduce((s, l) => s + l.params(), 0);
    const text = `Model (${this.loss}, ${this.optimizer}, lr ${this.lr})\n${lines.join("\n")}\n  total params: ${total}`;
    R.out(text + "\n");
    return text;
  }
  to_json() {
    return { velo_ai: 1, loss: this.loss, optimizer: this.optimizer, lr: this.lr, layers: this.layers.map((l) => (l instanceof Dense ? { type: "dense", units: l.units, activation: l.activation, inputs: l.inputs, W: l.W ? Array.from(l.W.data) : null, b: l.b ? Array.from(l.b.data) : null } : { type: "dropout", rate: l.rate })) };
  }
  save(file) {
    const json = JSON.stringify(this.to_json());
    if (R.node) R.node.fs.writeFileSync(file, json);
    else if (typeof localStorage !== "undefined") localStorage.setItem("velo-ai:" + file, json);
    return file;
  }
  to_str() { return `Model(${this.layers.map((l) => l.to_str()).join(" -> ")})`; }
}
function fromJson(j) {
  if (typeof j === "string") j = JSON.parse(j);
  const layers = j.layers.map((d) => {
    if (d.type === "dropout") return new Dropout(d.rate);
    const l = new Dense(d.units, d.activation);
    if (d.W) { l.build(d.inputs); l.W.data.set(d.W); l.b.data.set(d.b); }
    return l;
  });
  return new Model(layers, j);
}

// ---------------- classic machine learning ----------------
function toRows(x) { return toList(x).map((r) => (Array.isArray(r) ? r : typeof r === "number" ? [r] : toList(r))); }
function dist2(a, b) { let s = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; } return s; }
class LinearRegression {
  fit(x, y) {
    const X = toRows(x).map((r) => [1, ...r]), Y = toList(y);
    // normal equation with a tiny ridge term for stability
    const Xt = Tensor.from(X), XtX = matmulTA(Xt, Xt, new Tensor(Xt.cols, Xt.cols));
    for (let i = 0; i < XtX.rows; i++) XtX.data[i * XtX.cols + i] += 1e-9;
    const XtY = matmulTA(Xt, Tensor.from(Y).T(), new Tensor(Xt.cols, 1));
    const w = solve(XtX.to_list(), Array.from(XtY.data));
    this.intercept = w[0]; this.coef = w.slice(1);
    return this;
  }
  predict(x) {
    const one = typeof x === "number" || (Array.isArray(x) && typeof x[0] === "number" && this.coef.length === x.length && !Array.isArray(x[0]) && this.coef.length > 1);
    const rows = typeof x === "number" ? [[x]] : one ? [x] : toRows(x);
    const out = rows.map((r) => this.intercept + r.reduce((s, v, i) => s + v * this.coef[i], 0));
    return typeof x === "number" || one ? out[0] : out;
  }
  score(x, y) { const p = this.predict(x), Y = toList(y), m = Y.reduce((a, b) => a + b, 0) / Y.length; let ss = 0, st = 0; for (let i = 0; i < Y.length; i++) { ss += (Y[i] - p[i]) ** 2; st += (Y[i] - m) ** 2; } return 1 - ss / st; }
  to_str() { return `LinearRegression(coef: ${str(this.coef)}, intercept: ${str(this.intercept)})`; }
}
function solve(A, b) {
  const n = A.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}
class KNN {
  constructor(k = 3) { this.k = k; }
  fit(x, y) { this.X = toRows(x); this.Y = toList(y); return this; }
  predict(x) {
    const one = !Array.isArray(toList(x)[0]);
    const rows = one ? [toList(x)] : toRows(x);
    const out = rows.map((r) => {
      const near = this.X.map((p, i) => [dist2(p, r), this.Y[i]]).sort((a, b) => a[0] - b[0]).slice(0, this.k);
      const votes = new Map();
      for (const [, label] of near) votes.set(label, (votes.get(label) || 0) + 1);
      return [...votes].sort((a, b) => b[1] - a[1])[0][0];
    });
    return one ? out[0] : out;
  }
  to_str() { return `KNN(k: ${this.k})`; }
}
function kmeans(x, k, iters = 100) {
  const X = toRows(x);
  let centers = [X[Math.floor(rand() * X.length)]];
  while (centers.length < k) {
    const d = X.map((p) => Math.min(...centers.map((c) => dist2(p, c))));
    const total = d.reduce((a, b) => a + b, 0);
    let r = rand() * total, i = 0;
    while (r > d[i] && i < d.length - 1) { r -= d[i]; i++; }
    centers.push(X[i]);
  }
  let labels = [];
  for (let it = 0; it < iters; it++) {
    const nl = X.map((p) => { let b = 0; for (let c = 1; c < k; c++) if (dist2(p, centers[c]) < dist2(p, centers[b])) b = c; return b; });
    const same = nl.every((v, i) => v === labels[i]);
    labels = nl;
    centers = centers.map((c, ci) => { const pts = X.filter((_, i) => labels[i] === ci); return pts.length ? c.map((_, j) => pts.reduce((s, p) => s + p[j], 0) / pts.length) : c; });
    if (same) break;
  }
  return { labels, centers };
}
class NaiveBayes {
  fit(texts, labels) {
    this.counts = {}; this.totals = {}; this.docs = {}; this.vocab = new Set();
    toList(texts).forEach((t, i) => {
      const l = str(toList(labels)[i]);
      this.docs[l] = (this.docs[l] || 0) + 1;
      this.counts[l] = this.counts[l] || {};
      for (const w of tokenize(t)) { this.counts[l][w] = (this.counts[l][w] || 0) + 1; this.totals[l] = (this.totals[l] || 0) + 1; this.vocab.add(w); }
    });
    this.n = toList(texts).length;
    return this;
  }
  scores(text) {
    const out = {};
    for (const l of Object.keys(this.docs)) {
      let s = Math.log(this.docs[l] / this.n);
      for (const w of tokenize(text)) s += Math.log(((this.counts[l][w] || 0) + 1) / ((this.totals[l] || 0) + this.vocab.size));
      out[l] = s;
    }
    return out;
  }
  predict(text) { const s = this.scores(text); return Object.keys(s).sort((a, b) => s[b] - s[a])[0]; }
  to_str() { return `NaiveBayes(${Object.keys(this.docs).length} classes)`; }
}

// ---------------- data helpers ----------------
function train_test_split(x, y, test = 0.2) {
  const X = toList(x), Y = toList(y), idx = X.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const cut = Math.round(idx.length * (1 - test));
  const pick = (a, ids) => ids.map((i) => a[i]);
  return [pick(X, idx.slice(0, cut)), pick(X, idx.slice(cut)), pick(Y, idx.slice(0, cut)), pick(Y, idx.slice(cut))];
}
function one_hot(labels, classes) {
  const L = toList(labels);
  const names = classes ? toList(classes) : [...new Set(L)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return L.map((l) => names.map((c) => (c === l ? 1 : 0)));
}
function normalize(x) {
  const X = toRows(x), cols = X[0].length;
  const lo = Array.from({ length: cols }, (_, j) => Math.min(...X.map((r) => r[j]))), hi = Array.from({ length: cols }, (_, j) => Math.max(...X.map((r) => r[j])));
  const f = (r) => r.map((v, j) => (hi[j] === lo[j] ? 0 : (v - lo[j]) / (hi[j] - lo[j])));
  return { data: X.map(f), apply: (r) => f(toList(r)), min: lo, max: hi };
}
function standardize(x) {
  const X = toRows(x), cols = X[0].length, n = X.length;
  const mean = Array.from({ length: cols }, (_, j) => X.reduce((s, r) => s + r[j], 0) / n);
  const sd = Array.from({ length: cols }, (_, j) => Math.sqrt(X.reduce((s, r) => s + (r[j] - mean[j]) ** 2, 0) / n) || 1);
  const f = (r) => r.map((v, j) => (v - mean[j]) / sd[j]);
  return { data: X.map(f), apply: (r) => f(toList(r)), mean, std: sd };
}
function accuracy(pred, truth) { const p = toList(pred), t = toList(truth); return p.filter((v, i) => v === t[i]).length / p.length; }
function confusion_matrix(pred, truth) {
  const p = toList(pred), t = toList(truth), labels = [...new Set([...p, ...t])].sort();
  const m = labels.map(() => labels.map(() => 0));
  p.forEach((v, i) => m[labels.indexOf(t[i])][labels.indexOf(v)]++);
  return { labels, matrix: m };
}

// ---------------- text ----------------
function tokenize(text) { return String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || []; }
function bag_of_words(texts) {
  const docs = toList(texts).map(tokenize), vocab = [...new Set(docs.flat())].sort();
  return { vocab, vectors: docs.map((d) => vocab.map((w) => d.filter((x) => x === w).length)) };
}
function tfidf(texts) {
  const docs = toList(texts).map(tokenize), vocab = [...new Set(docs.flat())].sort(), n = docs.length;
  const idf = vocab.map((w) => Math.log((1 + n) / (1 + docs.filter((d) => d.includes(w)).length)) + 1);
  return { vocab, vectors: docs.map((d) => vocab.map((w, i) => (d.filter((x) => x === w).length / (d.length || 1)) * idf[i])) };
}
function cosine(a, b) { a = toList(a); b = toList(b); let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return x && y ? d / Math.sqrt(x * y) : 0; }
class Markov {
  constructor(order = 2) { this.order = order; this.table = new Map(); }
  train(text) {
    const w = String(text).split(/\s+/).filter(Boolean);
    for (let i = 0; i + this.order < w.length; i++) {
      const k = w.slice(i, i + this.order).join(" ");
      if (!this.table.has(k)) this.table.set(k, []);
      this.table.get(k).push(w[i + this.order]);
    }
    return this;
  }
  generate(words = 30, start) {
    const keys = [...this.table.keys()];
    if (!keys.length) return "";
    let key = start && this.table.has(start) ? start : keys[Math.floor(rand() * keys.length)];
    const out = key.split(" ");
    while (out.length < words) {
      const next = this.table.get(out.slice(-this.order).join(" "));
      if (!next) break;
      out.push(next[Math.floor(rand() * next.length)]);
    }
    return out.join(" ");
  }
}

// ---------------- large language models ----------------
const PROVIDERS = {
  openai: { url: "https://api.openai.com/v1/chat/completions", env: "OPENAI_API_KEY", model: "gpt-4o-mini" },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", env: "GROQ_API_KEY", model: "llama-3.3-70b-versatile" },
  deepseek: { url: "https://api.deepseek.com/chat/completions", env: "DEEPSEEK_API_KEY", model: "deepseek-chat" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", env: "OPENROUTER_API_KEY", model: "openrouter/auto" },
  ollama: { url: "http://localhost:11434/v1/chat/completions", env: null, model: "llama3.2" },
  anthropic: { url: "https://api.anthropic.com/v1/messages", env: "ANTHROPIC_API_KEY", model: "claude-haiku-4-5" },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", env: "GEMINI_API_KEY", model: "gemini-2.5-flash" },
};
const envKey = (name) => (name && typeof process !== "undefined" && process.env ? process.env[name] : null) || (name && typeof localStorage !== "undefined" ? localStorage.getItem(name) : null);
async function chat(prompt, ...rest) {
  const o = opts(rest, { provider: "openai" });
  const p = PROVIDERS[o.provider];
  if (!p) throw new Error(`Unknown provider '${o.provider}'. Use: ${Object.keys(PROVIDERS).join(", ")}`);
  const key = o.key || envKey(p.env);
  if (p.env && !key) throw new Error(`Set the ${p.env} environment variable, or pass key: "..."`);
  const model = o.model || p.model;
  const messages = typeof prompt === "string" ? [{ role: "user", content: prompt }] : toList(prompt);
  if (o.system) messages.unshift({ role: "system", content: o.system });
  let res, body;
  if (o.provider === "anthropic") {
    const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    res = await fetch(p.url, { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model, max_tokens: o.max_tokens || 1024, system: sys || undefined, messages: messages.filter((m) => m.role !== "system"), temperature: o.temperature }) });
    body = await res.json();
    if (!res.ok) throw new Error(body.error?.message || res.statusText);
    return body.content.map((c) => c.text || "").join("");
  }
  if (o.provider === "gemini") {
    res = await fetch(p.url.replace("{model}", model) + "?key=" + encodeURIComponent(key), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })), systemInstruction: o.system ? { parts: [{ text: o.system }] } : undefined }) });
    body = await res.json();
    if (!res.ok) throw new Error(body.error?.message || res.statusText);
    return body.candidates?.[0]?.content?.parts?.map((x) => x.text).join("") ?? "";
  }
  res = await fetch(p.url, { method: "POST", headers: { "content-type": "application/json", ...(key ? { authorization: "Bearer " + key } : {}) }, body: JSON.stringify({ model, messages, temperature: o.temperature, max_tokens: o.max_tokens }) });
  body = await res.json();
  if (!res.ok) throw new Error(body.error?.message || res.statusText);
  return body.choices[0].message.content;
}
class Chat {
  constructor(o = {}) { this.o = o; this.messages = o.system ? [{ role: "system", content: o.system }] : []; }
  async ask(text) {
    this.messages.push({ role: "user", content: text });
    const { system, ...rest } = this.o;
    const answer = await chat(this.messages, new Named(rest));
    this.messages.push({ role: "assistant", content: answer });
    return answer;
  }
  clear() { this.messages = this.messages.filter((m) => m.role === "system"); }
}
async function embed(text, ...rest) {
  const o = opts(rest, { provider: "openai" });
  const key = o.key || envKey(o.provider === "openai" ? "OPENAI_API_KEY" : null);
  if (!key && o.provider !== "ollama") throw new Error("Set the OPENAI_API_KEY environment variable, or pass key: \"...\"");
  const url = o.provider === "ollama" ? "http://localhost:11434/v1/embeddings" : "https://api.openai.com/v1/embeddings";
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...(key ? { authorization: "Bearer " + key } : {}) }, body: JSON.stringify({ model: o.model || (o.provider === "ollama" ? "nomic-embed-text" : "text-embedding-3-small"), input: text }) });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error?.message || res.statusText);
  return Array.isArray(text) ? body.data.map((d) => d.embedding) : body.data[0].embedding;
}

// ---------------- module ----------------
export const ai = {
  // tensors
  tensor: (x) => Tensor.from(x),
  zeros: (r, c = 1) => new Tensor(r, c),
  ones: (r, c = 1) => new Tensor(r, c).map(() => 1),
  randn: (r, c = 1) => new Tensor(r, c).map(() => gauss()),
  eye: (n) => { const t = new Tensor(n, n); for (let i = 0; i < n; i++) t.data[i * n + i] = 1; return t; },
  matmul: (a, b) => Tensor.from(a).matmul(b),
  // neural networks
  model: (layers, ...rest) => new Model(layers, opts(rest)),
  dense: (units, activation = "linear", ...rest) => new Dense(units, activation, opts(rest).inputs ?? null),
  dropout: (rate = 0.5) => new Dropout(rate),
  load: (src) => {
    if (typeof src === "string" && !src.trim().startsWith("{")) {
      if (R.node) return fromJson(R.node.fs.readFileSync(src, "utf8"));
      if (typeof localStorage !== "undefined") return fromJson(localStorage.getItem("velo-ai:" + src));
    }
    return fromJson(src);
  },
  activations: () => Object.keys(ACT),
  losses: () => Object.keys(LOSS),
  sigmoid: ACT.sigmoid.f, relu: ACT.relu.f, tanh: Math.tanh,
  softmax: (xs) => { const a = toList(xs), m = Math.max(...a), e = a.map((v) => Math.exp(v - m)), s = e.reduce((x, y) => x + y, 0); return e.map((v) => v / s); },
  // classic machine learning
  linear_regression: (x, y) => new LinearRegression().fit(x, y),
  knn: (k = 3) => new KNN(k),
  kmeans,
  naive_bayes: (texts, labels) => (texts ? new NaiveBayes().fit(texts, labels) : new NaiveBayes()),
  // data
  train_test_split, one_hot, normalize, standardize, accuracy, confusion_matrix,
  seed: (s) => { seed = s | 0; seeded = true; },
  // text
  tokenize, bag_of_words, tfidf, cosine, markov: (order = 2) => new Markov(order),
  // language models (async)
  chat, embed, conversation: (...rest) => new Chat(opts(rest)), providers: () => Object.keys(PROVIDERS),
};
export { Model, Dense };
