function run(p, v, m, steps) {
  const n = m.length;
  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = p[3 * i] - p[3 * j],
          dy = p[3 * i + 1] - p[3 * j + 1],
          dz = p[3 * i + 2] - p[3 * j + 2],
          d2 = dx * dx + dy * dy + dz * dz,
          g = 0.001 / (d2 * Math.sqrt(d2));
        v[3 * i] -= dx * m[j] * g;
        v[3 * i + 1] -= dy * m[j] * g;
        v[3 * i + 2] -= dz * m[j] * g;
        v[3 * j] += dx * m[i] * g;
        v[3 * j + 1] += dy * m[i] * g;
        v[3 * j + 2] += dz * m[i] * g;
      }
    for (let i = 0; i < 3 * n; i++) p[i] += 0.001 * v[i];
  }
  return p[0] + v[1];
}
const P = Array.from({ length: 15 }, (_, i) => Math.sin(i * 1.3) * 9),
  W = Array.from({ length: 15 }, (_, i) => Math.cos(i * 0.7)),
  M = [1, 2, 3, 4, 5];
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(P.slice(), W.slice(), M, 2000000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
