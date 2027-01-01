function run(x, y, r) {
  let t = 0;
  for (let k = 0; k < r; k++) for (let i = 0; i < x.length; i++) t += x[i] * y[i];
  return t;
}
const A = Float64Array.from({ length: 4000 }, (_, i) => Math.sin(i * 1.3)),
  B = Float64Array.from({ length: 4000 }, (_, i) => Math.cos(i * 0.7));
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(A, B, 100000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
