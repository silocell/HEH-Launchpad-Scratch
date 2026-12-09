// SK Parking: a top-down car-parking game for SK Code, made with SK VM's builder.
// Drive with the arrow keys or WASD (or the on-screen pedals on a touchscreen), park in the box, line up until
// it turns green, and hold still for 2 seconds. Don't touch the cones, cars or walls. Best times are kept
// with SK Save; SK Touch gives the pedals real multi-touch (steer and press the gas at the same time).
// Original game and art for SK Code (Chausima Systems, HWL Systems).
"use strict";
const path = require("path");
const { Project, mo, lo, so, ev, ctl, se, op, da, pr, v, l, x, svgCostume, tones } = require("../skvm/build");

const OUT = path.join(__dirname, "..", "..", "sk-games", "sk-parking.skc");
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const FONT = 'font-family="Helvetica, Arial, sans-serif" font-weight="bold"';

// ---- art ----
function car(body, roof) {
  return svg(64, 32, `
    <rect x="6" y="-1" width="11" height="6" rx="2" fill="#151515"/><rect x="44" y="-1" width="11" height="6" rx="2" fill="#151515"/>
    <rect x="6" y="27" width="11" height="6" rx="2" fill="#151515"/><rect x="44" y="27" width="11" height="6" rx="2" fill="#151515"/>
    <rect x="1" y="2" width="62" height="28" rx="9" fill="${body}" stroke="#00000055" stroke-width="1.5"/>
    <rect x="20" y="5" width="26" height="22" rx="5" fill="${roof}"/>
    <path d="M45 6 L53 9 L53 23 L45 26 Z" fill="#9fd3ff" opacity=".9"/><path d="M20 6 L14 9 L14 23 L20 26 Z" fill="#9fd3ff" opacity=".7"/>
    <rect x="58" y="5" width="4" height="6" rx="2" fill="#fff6c2"/><rect x="58" y="21" width="4" height="6" rx="2" fill="#fff6c2"/>
    <rect x="2" y="5" width="3" height="6" rx="1.5" fill="#d32020"/><rect x="2" y="21" width="3" height="6" rx="1.5" fill="#d32020"/>`);
}
const cone = svg(20, 20, `<circle cx="10" cy="10" r="9" fill="#ff7a1a" stroke="#a74300" stroke-width="1.5"/><circle cx="10" cy="10" r="5.5" fill="#fff"/><circle cx="10" cy="10" r="3" fill="#ff7a1a"/>`);
const wall = svg(60, 14, `<rect x="1" y="1" width="58" height="12" rx="3" fill="#d9d9d9" stroke="#555" stroke-width="1.5"/>
  <path d="M8 1 L16 13 M24 1 L32 13 M40 1 L48 13" stroke="#e1a100" stroke-width="5"/>`);
const bayWhite = svg(76, 44, `<rect x="2" y="2" width="72" height="40" rx="3" fill="#ffffff14" stroke="#fff" stroke-width="3" stroke-dasharray="8 5"/>
  <path d="M60 22 l-8 -6 v12 z" fill="#ffffff88"/>`);
const bayGreen = svg(76, 44, `<rect x="2" y="2" width="72" height="40" rx="3" fill="#34e07a55" stroke="#3dff8a" stroke-width="4"/>
  <path d="M60 22 l-8 -6 v12 z" fill="#3dff8a"/>`);
function lot() {
  let lines = "";
  for (let xx = -200; xx <= 200; xx += 80) lines += `<rect x="${240 + xx - 2}" y="10" width="4" height="34" fill="#ffffff55"/><rect x="${240 + xx - 2}" y="316" width="4" height="34" fill="#ffffff55"/>`;
  let specks = "";
  for (let i = 0; i < 140; i++) specks += `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 360}" r="${1 + (i % 3)}" fill="#ffffff${i % 2 ? "08" : "0d"}"/>`;
  return svg(480, 360, `<rect width="480" height="360" fill="#3a3f46"/>${specks}
    <rect width="480" height="8" fill="#9aa0a6"/><rect y="352" width="480" height="8" fill="#9aa0a6"/>
    <rect width="8" height="360" fill="#9aa0a6"/><rect x="472" width="8" height="360" fill="#9aa0a6"/>${lines}`);
}
const banner = (text, fill, sub = "") => svg(360, 110, `<rect x="4" y="4" width="352" height="102" rx="22" fill="${fill}" stroke="#fff" stroke-width="5"/>
  <text x="180" y="${sub ? 62 : 72}" text-anchor="middle" ${FONT} font-size="46" fill="#fff">${text}</text>
  ${sub ? `<text x="180" y="92" text-anchor="middle" ${FONT} font-size="17" fill="#ffffffdd">${sub}</text>` : ""}`);
const title = svg(440, 260, `<rect x="4" y="4" width="432" height="252" rx="26" fill="#1c2a6bee" stroke="#fff" stroke-width="5"/>
  <text x="220" y="78" text-anchor="middle" ${FONT} font-size="54" fill="#fff">SK PARKING</text>
  <g transform="translate(188 92)">${car("#e63946", "#a4161a").replace(/<\/?svg[^>]*>/g, "")}</g>
  <text x="220" y="168" text-anchor="middle" ${FONT} font-size="17" fill="#dfe5ff">Arrows or WASD to drive · R restarts the level</text>
  <text x="220" y="192" text-anchor="middle" ${FONT} font-size="17" fill="#dfe5ff">Line up in the box and hold still for 2 seconds</text>
  <text x="220" y="232" text-anchor="middle" ${FONT} font-size="22" fill="#ffd166">Press space or tap to start</text>`);
const done = svg(440, 200, `<rect x="4" y="4" width="432" height="192" rx="26" fill="#2a9d5cf0" stroke="#fff" stroke-width="5"/>
  <text x="220" y="80" text-anchor="middle" ${FONT} font-size="40" fill="#fff">All 6 parked!</text>
  <text x="220" y="124" text-anchor="middle" ${FONT} font-size="18" fill="#eafff1">Your best times are saved on this device</text>
  <text x="220" y="168" text-anchor="middle" ${FONT} font-size="20" fill="#ffd166">Press space or tap to play again</text>`);
const button = (label) => svg(70, 70, `<circle cx="35" cy="35" r="32" fill="#ffffff40" stroke="#fff" stroke-width="3"/>
  <text x="35" y="47" text-anchor="middle" ${FONT} font-size="32" fill="#fff">${label}</text>`);
const blank = svg(2, 2, "");

// ---- levels: start, bay, and the props on it ----
// props: [costume, x, y, direction]; what they bump into is worked out from their shape below
const LEVELS = [
  { start: [-180, 0, 90], bay: [140, 0, 90], props: [["cone", 196, 42, 90], ["cone", 196, -42, 90]] },
  { start: [-170, -90, 90], bay: [60, 110, 0], props: [["car-blue", -10, 110, 0], ["car-green", 130, 110, 0], ["cone", -120, 120, 90]] },
  { start: [-150, 100, 90], bay: [150, -110, 0], props: [["cone", 100, -110, 90], ["cone", 200, -110, 90], ["car-white", -40, -110, 0], ["cone", 20, 30, 90]] },
  { start: [-190, 60, 90], bay: [20, -140, 90], props: [["car-yellow", -90, -140, 90], ["car-blue", 130, -140, 90], ["cone", 200, 60, 90]] },
  { start: [-200, 0, 90], bay: [180, 0, 90],
    props: [...[-140, -110, -80, -50, -20, 10, 40, 70, 100].flatMap((cx) => [["cone", cx, 60, 90], ["cone", cx, -60, 90]]),
      ["cone", -50, -15, 90], ["cone", -50, -38, 90], ["cone", 70, 15, 90], ["cone", 70, 38, 90]] },
  { start: [0, -135, 0], bay: [0, 120, 0],
    props: [["wall", -40, 120, 0], ["wall", 40, 120, 0], ["wall", 0, 166, 90], ["car-green", 0, -45, 90], ["cone", -120, -45, 90], ["cone", 120, -45, 90]] }
];
function collisions(c, px, py, dir) {
  const s = Math.sin(dir * Math.PI / 180), co = Math.cos(dir * Math.PI / 180);
  const along = (d, r) => [px + d * s, py + d * co, r];
  if (c === "cone") return [[px, py, 9]];
  if (c === "wall") return [along(-22, 8), along(0, 8), along(22, 8)];
  return [along(-18, 15), along(0, 15), along(18, 15)]; // a parked car
}

// ---- the project ----
const P = new Project();
const L = { startX: [], startY: [], startD: [], bayX: [], bayY: [], bayD: [], propLv: [], propC: [], propX: [], propY: [], propD: [], colLv: [], colX: [], colY: [], colR: [] };
LEVELS.forEach((lv, i) => {
  const n = i + 1;
  L.startX.push(lv.start[0]); L.startY.push(lv.start[1]); L.startD.push(lv.start[2]);
  L.bayX.push(lv.bay[0]); L.bayY.push(lv.bay[1]); L.bayD.push(lv.bay[2]);
  for (const [c, px, py, d] of lv.props) {
    L.propLv.push(n); L.propC.push(c); L.propX.push(px); L.propY.push(py); L.propD.push(d);
    for (const [cx, cy, r] of collisions(c, px, py, d)) { L.colLv.push(n); L.colX.push(Math.round(cx)); L.colY.push(Math.round(cy)); L.colR.push(r); }
  }
});
const LEVEL_COUNT = LEVELS.length;
const stage = P.stage({
  costumes: [svgCostume("car park", lot())],
  sounds: [
    tones("crash", [[180, 0.08, 0.9, "noise"], [90, 0.25, 0.7, "noise"], [60, 0.2, 0.4, "noise"]]),
    tones("parked", [[523, 0.1, 0.5], [659, 0.1, 0.5], [784, 0.1, 0.5], [1047, 0.25, 0.5]]),
    tones("tick", [[1200, 0.03, 0.25, "sine"]]),
    tones("level", [[392, 0.08, 0.4], [523, 0.12, 0.4]])
  ],
  vars: { Level: 1, Time: 0, Bumps: 0, state: "title", parkT: 0, aligned: 0, tL: 0, tR: 0, tU: 0, tD: 0, best: "" },
  lists: L
});
P.monitor("Level", 8, 8, "default"); P.monitor("Time", 92, 8, "default"); P.monitor("Bumps", 176, 8, "default");
const item = (list, i = v("Level")) => da.item(i, list);
const isState = (s) => op.eq(v("state"), s);
const startPressed = op.or(op.or(se.key("space"), se.mousedown()), op.gt(x("sktouch_count"), 0));

// Stage: title, levels, crashes, parking, best times
stage.script(ev.flag(), [
  x("sksave_setGame", { GAME: "SK Parking" }),
  da.set("state", "title"), da.set("Level", 1), da.set("Bumps", 0), da.set("Time", 0), da.set("tL", 0), da.set("tR", 0), da.set("tU", 0), da.set("tD", 0),
  ev.send("title")
]);
stage.script(ev.when("title"), [
  ctl.waituntil(op.not(startPressed)), ctl.waituntil(startPressed), da.set("state", "ready"), ev.send("start level")
]);
stage.script(ev.when("start level"), [
  da.set("state", "ready"), da.set("parkT", 0), da.set("aligned", 0), da.set("Time", 0),
  ev.sendwait("clear"), ev.sendwait("setup"), so.play("level"), ev.send("show level"),
  ctl.wait(1), se.resettimer(), da.set("state", "play")
]);
stage.script(ev.flag(), [ctl.forever([ctl.if(isState("play"), [da.set("Time", op.div(op.round(op.mul(se.timer(), 10)), 10))])])]);
stage.script(ev.key("r"), [ctl.if(op.or(isState("play"), isState("crash")), [ev.send("start level")])]);
stage.script(ev.when("crash"), [da.change("Bumps", 1), so.play("crash"), ctl.wait(1.3), ev.send("start level")]);
stage.script(ev.when("parked"), [
  so.play("parked"),
  da.set("best", x("sksave_load", { KEY: op.join("best ", v("Level")) })),
  ctl.if(op.or(op.eq(v("best"), ""), op.lt(v("Time"), v("best"))), [
    x("sksave_save", { VALUE: v("Time"), KEY: op.join("best ", v("Level")) }), da.set("best", v("Time"))
  ]),
  ev.send("show time"),
  ctl.wait(2.4),
  ctl.ifelse(op.lt(v("Level"), LEVEL_COUNT), [da.change("Level", 1), ev.send("start level")],
    [da.set("state", "done"), ev.send("all done"), ctl.wait(1), ctl.waituntil(op.not(startPressed)), ctl.waituntil(startPressed),
      da.set("Level", 1), da.set("Bumps", 0), ev.send("start level")])
]);

// The car
const carS = P.sprite("Car", {
  costumes: [svgCostume("car", car("#e63946", "#a4161a"))],
  sounds: [tones("engine", [[55, 0.25, 0.35, "square"], [58, 0.25, 0.35, "square"]])],
  vars: { speed: 0, steer: 0, gas: 0, brake: 0, turn: 0, hit: 0, i: 0, p1x: 0, p1y: 0, p3x: 0, p3y: 0, dist: 0, ad: 0 },
  visible: false
});
const keyOr = (a, b, touchVar) => op.or(op.or(se.key(a), se.key(b)), op.eq(v(touchVar), 1));
const abs = (n) => op.math("abs", n);
const sq = (n) => op.mul(n, n);
const distTo = (ax, ay, bx, by) => op.math("sqrt", op.add(sq(op.sub(ax, bx)), sq(op.sub(ay, by))));
carS.define("drive", [], [
  da.set("gas", 0), da.set("brake", 0), da.set("steer", 0),
  ctl.if(keyOr("up arrow", "w", "tU"), [da.set("gas", 1)]),
  ctl.if(keyOr("down arrow", "s", "tD"), [da.set("brake", 1)]),
  ctl.if(keyOr("right arrow", "d", "tR"), [da.change("steer", 1)]),
  ctl.if(keyOr("left arrow", "a", "tL"), [da.change("steer", -1)]),
  ctl.if(op.eq(v("gas"), 1), [da.change("speed", 0.28)]),
  ctl.if(op.eq(v("brake"), 1), [da.change("speed", -0.34)]),
  ctl.if(op.and(op.eq(v("gas"), 0), op.eq(v("brake"), 0)), [da.set("speed", op.mul(v("speed"), 0.93))]),
  ctl.if(op.gt(v("speed"), 5.5), [da.set("speed", 5.5)]),
  ctl.if(op.lt(v("speed"), -3), [da.set("speed", -3)]),
  ctl.if(op.and(op.lt(abs(v("speed")), 0.06), op.and(op.eq(v("gas"), 0), op.eq(v("brake"), 0))), [da.set("speed", 0)]),
  da.set("turn", op.mul(op.mul(v("steer"), v("speed")), 0.8)),
  ctl.if(op.gt(v("turn"), 4.5), [da.set("turn", 4.5)]),
  ctl.if(op.lt(v("turn"), -4.5), [da.set("turn", -4.5)]),
  mo.right(v("turn")),
  mo.move(v("speed"))
]);
// the car bumps things with three circles along its middle: front, centre and back
const pts = [["p1x", "p1y"], [mo.x(), mo.y()], ["p3x", "p3y"]];
const pv = (p) => (typeof p === "string" ? v(p) : p);
carS.define("check bumps", [], [
  da.set("hit", 0),
  da.set("p1x", op.add(mo.x(), op.mul(20, op.math("sin", mo.dir())))), da.set("p1y", op.add(mo.y(), op.mul(20, op.math("cos", mo.dir())))),
  da.set("p3x", op.sub(mo.x(), op.mul(20, op.math("sin", mo.dir())))), da.set("p3y", op.sub(mo.y(), op.mul(20, op.math("cos", mo.dir())))),
  ...pts.map(([px, py]) => ctl.if(op.or(op.gt(abs(pv(px)), 234), op.gt(abs(pv(py)), 172)), [da.set("hit", 1)])),
  da.set("i", 1),
  ctl.repeat(da.len("colLv"), [
    ctl.if(op.eq(da.item(v("i"), "colLv"), v("Level")),
      pts.map(([px, py]) => ctl.if(op.lt(distTo(pv(px), pv(py), da.item(v("i"), "colX"), da.item(v("i"), "colY")), op.add(da.item(v("i"), "colR"), 13)), [da.set("hit", 1)]))),
    da.change("i", 1)
  ])
], { warp: true });
carS.define("check parking", [], [
  da.set("dist", distTo(mo.x(), mo.y(), item("bayX"), item("bayY"))),
  da.set("ad", op.mod(op.sub(mo.dir(), item("bayD")), 180)),
  ctl.ifelse(op.and(op.lt(v("dist"), 7), op.and(op.or(op.lt(v("ad"), 9), op.gt(v("ad"), 171)), op.lt(abs(v("speed")), 0.4))),
    [da.set("aligned", 1), da.change("parkT", op.div(1, 30)),
      ctl.if(op.gt(v("parkT"), 2), [da.set("state", "parked"), da.set("speed", 0), ev.send("parked")])],
    [da.set("aligned", 0), da.set("parkT", 0)])
]);
carS.script(ev.flag(), [mo.style("all around"), lo.hide()]);
carS.script(ev.when("setup"), [
  mo.gotoxy(item("startX"), item("startY")), mo.point(item("startD")), da.set("speed", 0), lo.front("front"), lo.show()
]);
carS.script(ev.when("start level"), [
  ctl.waituntil(isState("play")),
  ctl.until(op.not(isState("play")), [
    pr.call("drive"), pr.call("check bumps"),
    ctl.ifelse(op.eq(v("hit"), 1), [da.set("state", "crash"), ev.send("crash")], [pr.call("check parking")])
  ])
]);
carS.script(ev.when("crash"), [ctl.repeat(8, [mo.right(12), lo.changeeffect(6, "brightness")]), lo.cleareffects()]);
carS.script(ev.when("start level"), [
  so.volume(30), ctl.waituntil(isState("play")),
  ctl.until(op.not(isState("play")), [so.effect(op.add(-20, op.mul(abs(v("speed")), 22)), "PITCH"), so.playwait("engine")])
]);
carS.script(ev.when("title"), [lo.hide()]);

// The parking box
const bay = P.sprite("Bay", { costumes: [svgCostume("white", bayWhite), svgCostume("green", bayGreen)], visible: false });
bay.script(ev.when("setup"), [mo.gotoxy(item("bayX"), item("bayY")), mo.point(item("bayD")), lo.costume("white"), lo.front("back"), lo.show()]);
bay.script(ev.flag(), [lo.hide(), ctl.forever([ctl.ifelse(op.eq(v("aligned"), 1), [lo.costume("green")], [lo.costume("white")])])]);
bay.script(ev.when("title"), [lo.hide()]);

// Cones, parked cars and walls (clones)
const prop = P.sprite("Prop", {
  costumes: [svgCostume("cone", cone), svgCostume("car-blue", car("#3a86ff", "#1d4fb8")), svgCostume("car-green", car("#2a9d5c", "#1b6b3e")),
    svgCostume("car-yellow", car("#ffbe0b", "#b98700")), svgCostume("car-white", car("#e9ecef", "#adb5bd")), svgCostume("wall", wall)],
  vars: { j: 0 }, visible: false
});
prop.script(ev.flag(), [lo.hide()]);
prop.script(ev.when("clear"), [ctl.deleteclone()]);
prop.script(ev.when("title"), [ctl.deleteclone()]);
prop.define("place props", [], [
  lo.hide(), da.set("j", 1),
  ctl.repeat(da.len("propLv"), [
    ctl.if(op.eq(da.item(v("j"), "propLv"), v("Level")), [
      mo.gotoxy(da.item(v("j"), "propX"), da.item(v("j"), "propY")), mo.point(da.item(v("j"), "propD")),
      lo.costume(da.item(v("j"), "propC")), ctl.clone("_myself_")
    ]),
    da.change("j", 1)
  ])
], { warp: true });
prop.script(ev.when("setup"), [pr.call("place props")]);
prop.script(ctl.asclone(), [lo.show()]);

// Messages
const msg = P.sprite("Message", {
  costumes: [svgCostume("blank", blank), svgCostume("crash", banner("CRASH!", "#d62828", "Back to the start...")),
    svgCostume("parked", banner("PARKED!", "#2a9d5c")), svgCostume("title", title), svgCostume("done", done)],
  visible: false
});
msg.script(ev.when("title"), [mo.gotoxy(0, 0), lo.costume("title"), lo.front("front"), lo.show()]);
msg.script(ev.when("show level"), [mo.gotoxy(0, 150), lo.costume("blank"), lo.show(), lo.front("front"),
  lo.sayfor(op.join(op.join("Level ", v("Level")), op.join(" of ", LEVEL_COUNT)), 1.2)]);
msg.script(ev.when("setup"), [lo.hide()]);
msg.script(ev.when("crash"), [mo.gotoxy(0, 0), lo.costume("crash"), lo.front("front"), lo.show(), lo.size(60), ctl.repeat(8, [lo.changesize(5)])]);
msg.script(ev.when("parked"), [mo.gotoxy(0, 20), lo.costume("parked"), lo.front("front"), lo.show(), lo.size(60), ctl.repeat(8, [lo.changesize(5)])]);
msg.script(ev.when("show time"), [lo.sayfor(op.join(op.join("Time: ", v("Time")), op.join("s   Best: ", op.join(v("best"), "s"))), 2.3)]);
msg.script(ev.when("all done"), [mo.gotoxy(0, 0), lo.size(100), lo.costume("done"), lo.front("front"), lo.show()]);

// Touch pedals: shown once a finger touches the screen. SK Touch lets you steer and press the gas together.
const BUTTONS = [["Steer left", "◀", -190, -130, "tL"], ["Steer right", "▶", -105, -130, "tR"], ["Brake", "▼", 105, -130, "tD"], ["Gas", "▲", 190, -130, "tU"]];
for (const [name, label, bx, by, tv] of BUTTONS) {
  const b = P.sprite(name, { costumes: [svgCostume(name, button(label))], x: bx, y: by, visible: false });
  b.script(x("sktouch_whenTouched"), [lo.effect(25, "ghost"), lo.front("front"), lo.show()]);
  b.script(ev.flag(), [lo.hide(), ctl.forever([
    ctl.ifelse(op.or(op.gt(x("sktouch_fingersOnMe"), 0), op.and(se.mousedown(), se.touching("_mouse_"))), [da.set(tv, 1)], [da.set(tv, 0)])
  ])]);
}

module.exports = { P, OUT, LEVELS };
if (require.main === module) P.save(OUT).then(() => console.log("saved", OUT, P.fileType));
