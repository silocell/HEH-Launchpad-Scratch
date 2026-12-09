// SK VM tests for SK Parking: run with  node sk-code/games/tests/parking.test.js
"use strict";
const path = require("path"), assert = require("assert");
const SKVM = require("../../skvm/skvm");
const { LEVELS } = require("../parking");
const FILE = path.join(__dirname, "..", "..", "..", "sk-games", "sk-parking.skc");
const car = (sk) => sk.vm.runtime.targets.find((t) => t.isOriginal && t.getName() === "Car");

(async () => {
  const sk = await SKVM.open(FILE);
  sk.flag().run(10);
  assert.strictEqual(sk.get("state"), "title");
  assert.strictEqual(sk.sprite("Message").costume, "title");
  sk.hold("space", 2).run(5);
  assert.strictEqual(sk.get("state"), "ready", "space starts the game");
  sk.seconds(1.2);
  assert.strictEqual(sk.get("state"), "play");
  assert.deepStrictEqual([sk.sprite("Car").x, sk.sprite("Car").y], [-180, 0]);
  assert.strictEqual(sk.clones("Prop").length, 2, "level 1 has two cones");

  // level 1: drive to the box and stop in it
  let f = 0;
  while (sk.get("state") === "play" && f++ < 600) {
    const sp = sk.get("speed", "Car"), cx = sk.sprite("Car").x;
    const stop = sp > 0 ? (sp * sp) / (2 * 0.34) : 0;
    if (cx + stop < 140) sk.down("up arrow"); else sk.up("up arrow");
    if (cx + stop >= 140 && sp > 0.05) sk.down("down arrow"); else sk.up("down arrow");
    sk.run(1);
  }
  sk.up("up arrow").up("down arrow");
  assert.strictEqual(sk.get("state"), "parked", `parked on level 1 (state ${sk.get("state")}, car at ${sk.sprite("Car").x})`);
  const t1 = sk.get("Time");
  console.log(`level 1 parked in ${t1}s (car at x ${sk.sprite("Car").x})`);
  assert.ok(sk.page.store.get("skcode:save:SK Parking:best 1"), "best time saved");
  sk.seconds(2.6);
  assert.strictEqual(sk.get("Level"), 2);
  sk.seconds(1.2);
  assert.strictEqual(sk.get("state"), "play");

  // crashing: drive level 2's car straight up into the wall
  sk.down("up arrow").down("left arrow"); sk.seconds(4); sk.up("up arrow").up("left arrow");
  assert.ok(["crash", "ready", "play"].includes(sk.get("state")));
  assert.ok(sk.get("Bumps") >= 1, "a crash counts a bump");
  console.log("crash restarts the level, bumps:", sk.get("Bumps"));

  // every level: the start doesn't touch anything, and sitting in the box parks
  for (let n = 1; n <= LEVELS.length; n++) {
    const s2 = await SKVM.open(FILE);
    s2.flag().run(3).set("Level", n).hold("space", 2).seconds(1.3);
    assert.strictEqual(s2.get("state"), "play", `level ${n} starts`);
    s2.seconds(1);
    assert.strictEqual(s2.get("state"), "play", `level ${n}: the car doesn't start touching something`);
    const [bx, by, bd] = LEVELS[n - 1].bay, c = car(s2);
    c.setXY(bx + 3, by - 2); c.setDirection(bd + 180 - 4); // backed in, a little off - still counts
    s2.seconds(2.3);
    assert.strictEqual(s2.get("state"), "parked", `level ${n}: parked in the box (state ${s2.get("state")})`);
    console.log(`level ${n}: start clear, box works (${s2.clones("Prop").length} props)`);
  }

  // touch pedals appear after a touch, and hold gas + steer together
  const s3 = await SKVM.open(FILE);
  s3.flag().run(3).fingers([[0, 0]]).run(2).fingers([]).run(40);
  assert.strictEqual(s3.get("state"), "play", "tapping starts");
  assert.strictEqual(s3.sprite("Gas").visible, true, "pedals show on touch");
  const d0 = s3.sprite("Car").direction;
  s3.fingers([[190, -130], [-105, -130]]).run(30);
  assert.strictEqual(s3.get("tU"), 1); assert.strictEqual(s3.get("tR"), 1);
  assert.ok(s3.sprite("Car").x > -180 && s3.sprite("Car").direction !== d0, "two fingers: gas and steering together");
  s3.fingers([]).run(2);
  console.log("touch: gas + steer with two fingers works");
  console.log("ALL PASSED");
  process.exit(0);
})().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
