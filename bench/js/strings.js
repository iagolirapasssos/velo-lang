const t0 = Date.now(); const parts = [];
for (let i = 0; i < 300000; i++) parts.push(`item${i}`);
const joined = parts.join(","); let count = 0;
for (const p of joined.split(",")) if (p.endsWith("7")) count++;
console.log(count, "strings:", Date.now() - t0, "ms");
