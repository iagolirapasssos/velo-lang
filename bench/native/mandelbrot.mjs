function run(n) {
  let total = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const cr = (2 * x) / n - 1.5,
        ci = (2 * y) / n - 1;
      let a = 0,
        b = 0,
        k = 0;
      while (k < 200 && a * a + b * b <= 4) {
        const t = a * a - b * b + cr;
        b = 2 * a * b + ci;
        a = t;
        k++;
      }
      total += k;
    }
  return total;
}
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(1000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
