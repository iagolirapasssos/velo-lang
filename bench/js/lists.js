const t0 = Date.now(); const xs = [];
for (let i = 0; i < 1000000; i++) xs.push(i * 2);
let s = 0; for (let j = 0; j < xs.length; j++) s += xs[j];
const evens = xs.filter((x) => x % 4 === 0);
console.log(s, evens.length, "lists:", Date.now() - t0, "ms");
