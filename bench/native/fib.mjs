function run(n) {
  return n < 2 ? n : run(n - 1) + run(n - 2);
}
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(38);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
