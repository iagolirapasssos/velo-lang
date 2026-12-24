function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
const t0 = Date.now(); const r = fib(30); console.log(r, "fib:", Date.now() - t0, "ms");
