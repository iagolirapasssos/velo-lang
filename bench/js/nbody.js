const bodies = [{ x: 0, y: 0, vx: 0, vy: 0, m: 10 }, { x: 1, y: 0, vx: 0, vy: 1, m: 1 }, { x: -1, y: 0, vx: 0, vy: -1, m: 1 }];
const t0 = Date.now();
for (let s = 0; s < 300000; s++) {
  for (let i = 0; i < 3; i++) { const a = bodies[i]; for (let j = 0; j < 3; j++) { if (i === j) continue; const b = bodies[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.01;
    a.vx += dx * b.m / (d * d * d) * 0.0001; a.vy += dy * b.m / (d * d * d) * 0.0001; } }
  for (const a of bodies) { a.x += a.vx * 0.001; a.y += a.vy * 0.001; }
}
console.log(bodies[1].x.toFixed(4), "nbody:", Date.now() - t0, "ms");
