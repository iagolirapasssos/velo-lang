function run(a, b, c, n) {
  for (let i = 0; i < n; i++)
    for (let k = 0; k < n; k++) {
      const w = a[i * n + k];
      for (let j = 0; j < n; j++) c[i * n + j] += w * b[k * n + j];
    }
  return c[7];
}
const A = Float64Array.from({ length: 250000 }, (_, i) => Math.sin(i * 1.3)),
  B = Float64Array.from({ length: 250000 }, (_, i) => Math.cos(i * 0.7));
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(A, B, new Float64Array(250000), 500);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
