function run(u, w, steps) {
  const n = u.length;
  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < n - 1; i++)
      for (let j = 1; j < n - 1; j++)
        w[i][j] = u[i][j] + 0.2 * (u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j]);
    for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) u[i][j] = w[i][j];
  }
  return u[n >> 1][n >> 1];
}
const grid = () =>
  Array.from({ length: 300 }, (_, i) => Array.from({ length: 300 }, () => (i === 100 ? 1000.5 - 0.5 : 0)));
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(grid(), grid(), 1000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
