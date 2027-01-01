function run(n) {
  let best = 0;
  for (let i = 1; i < n; i++) {
    let x = i,
      k = 0;
    while (x !== 1) {
      x = x % 2 === 0 ? Math.floor(x / 2) : 3 * x + 1;
      k++;
    }
    if (k > best) best = k;
  }
  return best;
}
let best = Infinity,
  out;
for (let q = 0; q < 3; q++) {
  const t = performance.now();
  out = run(1000000);
  best = Math.min(best, performance.now() - t);
}
console.log(best, out);
