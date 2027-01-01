function run(s, n, steps, t) {
  let r = 12345;
  for (let q = 0; q < steps; q++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const c = s[i * n + j],
          h =
            s[((i + 1) % n) * n + j] +
            s[((i + n - 1) % n) * n + j] +
            s[i * n + ((j + 1) % n)] +
            s[i * n + ((j + n - 1) % n)],
          d = 2 * c * h;
        r = (r * 16807) % 2147483647;
        if (d <= 0 || r / 2147483647 < Math.exp(-d / t)) s[i * n + j] = -c;
      }
  let m = 0;
  for (const x of s) m += x;
  return m;
}
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(new Array(10000).fill(1), 100, 2000, 2.1);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
