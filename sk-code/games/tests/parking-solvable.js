// Checks every SK Parking level can be driven: a search over slow driving moves (forward/back, steer left/
// straight/right) with the game's own turning and bump rules, from the start to the box.
"use strict";
const { LEVELS } = require("../parking");
const rad = (d) => d * Math.PI / 180;
function circles(c, px, py, dir) {
  const s = Math.sin(rad(dir)), co = Math.cos(rad(dir)), a = (d, r) => [px + d * s, py + d * co, r];
  if (c === "cone") return [[px, py, 9]]; if (c === "wall") return [a(-22, 8), a(0, 8), a(22, 8)];
  return [a(-18, 15), a(0, 15), a(18, 15)];
}
function hits(cs, x, y, d) {
  const s = Math.sin(rad(d)), c = Math.cos(rad(d));
  for (const [px, py] of [[x + 20 * s, y + 20 * c], [x, y], [x - 20 * s, y - 20 * c]]) {
    if (Math.abs(px) > 234 || Math.abs(py) > 172) return true;
    for (const [cx, cy, r] of cs) if (Math.hypot(px - cx, py - cy) < r + 13) return true;
  }
  return false;
}
let allOk = true;
LEVELS.forEach((lv, i) => {
  const cs = lv.props.flatMap(([c, x, y, d]) => circles(c, x, y, d).map(([a, b, r]) => [Math.round(a), Math.round(b), r]));
  const [bx, by, bd] = lv.bay, SPEED = 2, FR = 6;
  const key = (x, y, d) => `${Math.round(x / 5)},${Math.round(y / 5)},${Math.round((((d % 360) + 360) % 360) / 6)}`;
  const q = [[...lv.start, 0]], seen = new Set([key(...lv.start)]);
  let found = null;
  while (q.length && !found) {
    const [x0, y0, d0, n] = q.shift();
    for (const dirn of [1, -1]) for (const st of [-1, 0, 1]) {
      let x = x0, y = y0, d = d0, bad = false;
      for (let f = 0; f < FR; f++) {
        d += st * dirn * SPEED * 0.8; x += dirn * SPEED * Math.sin(rad(d)); y += dirn * SPEED * Math.cos(rad(d));
        if (hits(cs, x, y, d)) { bad = true; break; }
      }
      if (bad) continue;
      const ad = ((((d - bd) % 180) + 180) % 180);
      if (Math.hypot(x - bx, y - by) < 6 && (ad < 8 || ad > 172)) { found = n + 1; break; }
      const k = key(x, y, d);
      if (!seen.has(k)) { seen.add(k); q.push([x, y, d, n + 1]); }
    }
  }
  console.log(`level ${i + 1}: ${found ? `drivable (${found} moves)` : "NOT drivable"}`);
  if (!found) allOk = false;
});
process.exit(allOk ? 0 : 1);
