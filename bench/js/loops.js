const t0 = Date.now(); let total = 0;
for (let i = 0; i < 20000000; i++) total += ((i % 7) + 7) % 7;
console.log(total, "loops:", Date.now() - t0, "ms");
