// The same program as examples/19_benchmark.velo, in JavaScript.
const limit = 2000000;
function countPrimes(n) {
  const sieve = new Array(n + 1).fill(true);
  sieve[0] = sieve[1] = false;
  for (let i = 2; i * i <= n; i++) {
    if (sieve[i]) for (let j = i * i; j <= n; j += i) sieve[j] = false;
  }
  let count = 0;
  for (let k = 0; k <= n; k++) if (sieve[k]) count++;
  return count;
}
const t0 = performance.now();
const result = countPrimes(limit);
console.log(`Primes below ${limit}: ${result}`);
console.log(`Time inside the program: ${(performance.now() - t0).toFixed(1)} ms`);
