function run(n) {
  const h = 3 / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += Math.sin(h * (i + 0.5)) * Math.exp(-h * i);
  return s * h;
}
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(20000000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
