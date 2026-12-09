// SK VM tests for Case Typer: run with  node sk-code/games/tests/case-typer.test.js
"use strict";
const path = require("path"), assert = require("assert");
const SKVM = require("../../skvm/skvm");
const FILE = path.join(__dirname, "..", "..", "..", "sk-games", "case-typer.skc");
const varOf = (t, n) => Object.values(t.variables).find((x) => x.name === n).value;
const tiles = (sk) => sk.clones("Tile").map((t) => ({ t, ch: varOf(t, "ch"), y: t.y, id: varOf(t, "id") })).filter((x) => x.id > 0);

(async () => {
  const store = new Map();
  const sk = await SKVM.open(FILE, { storage: store });
  sk.flag().run(10);
  assert.strictEqual(sk.get("state"), "title");
  sk.hold("space", 2).run(3);
  assert.strictEqual(sk.get("state"), "play");
  sk.seconds(3.5);
  let ts = tiles(sk);
  assert.ok(ts.length >= 2, `tiles fall (${ts.length})`);
  assert.ok(ts.every((x) => "AaBbCcDdEeFf".includes(x.ch)), "level 1 letters only: " + ts.map((x) => x.ch).join(""));
  // the wrong case doesn't count
  const first = ts.sort((a, b) => a.y - b.y)[0];
  const other = first.ch === first.ch.toUpperCase() ? first.ch.toLowerCase() : first.ch.toUpperCase();
  const before = tiles(sk).length;
  if (!tiles(sk).some((x) => x.ch === other)) {
    sk.type(other).run(2);
    assert.strictEqual(Number(sk.get("Score")), 0, "wrong case scores nothing");
    assert.strictEqual(tiles(sk).length >= before, true, "and zaps nothing");
  }
  // the right case zaps the lowest matching tile
  const target = tiles(sk).sort((a, b) => a.y - b.y).find((x) => x.ch === first.ch);
  sk.type(first.ch).run(2);
  assert.strictEqual(Number(sk.get("Score")), 10, "exact letter scores 10");
  assert.ok(!sk.clones("Tile").includes(target.t), "the lowest matching tile is gone");
  console.log(`typed "${first.ch}": zapped, wrong case "${other}" didn't`);
  // play well for a while: always type the lowest tile
  for (let i = 0; i < 100; i++) {
    const low = tiles(sk).sort((a, b) => a.y - b.y)[0];
    if (low) sk.type(low.ch); sk.run(12);
  }
  assert.ok(Number(sk.get("Level")) >= 2, "levels go up after 15 zaps (level " + Number(sk.get("Level")) + ")");
  assert.ok(Number(sk.get("Combo")) > 1, "combo builds");
  console.log(`after 100 turns: score ${Number(sk.get("Score"))}, level ${Number(sk.get("Level"))}, combo ${Number(sk.get("Combo"))}, lives ${Number(sk.get("Lives"))}`);
  // stop typing: tiles land, lives go, game over, best saved
  let n = 0; while (sk.get("state") === "play" && n++ < 3000) sk.run(10);
  assert.strictEqual(sk.get("state"), "over");
  assert.strictEqual(Number(store.get("skcode:save:Case Typer:best")), Number(sk.get("Score")), "best score saved");
  console.log("game over at", Number(sk.get("Score")), "- best saved");
  sk.run(40).hold("space", 2).run(3);
  assert.strictEqual(sk.get("state"), "play"); assert.strictEqual(Number(sk.get("Lives")), 3);

  // on-screen keyboard: shift + a types a capital A
  const s2 = await SKVM.open(FILE);
  s2.flag().run(5).fingers([[0, 0]]).run(2).fingers([]).run(5);
  assert.strictEqual(s2.get("state"), "play");
  const keys = s2.clones("Keyboard");
  assert.strictEqual(keys.length, 27, "27 keys appear on touch");
  assert.strictEqual(Number(s2.get("floor")), -60, "tiles land above the keyboard");
  const press = (c) => { const k = keys.find((t) => varOf(t, "kc") === c); s2.vm.runtime.startHats("event_whenthisspriteclicked", null, k); s2.run(4); };
  press("shift"); assert.strictEqual(Number(s2.get("shift")), 1); press("a");
  assert.strictEqual(s2.get("key"), "A", "shift + a = A"); assert.strictEqual(Number(s2.get("shift")), 0, "shift lets go after one letter");
  press("a"); assert.strictEqual(s2.get("key"), "a");
  console.log("on-screen keyboard: shift + a = A, then a = a");
  console.log("ALL PASSED"); process.exit(0);
})().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
