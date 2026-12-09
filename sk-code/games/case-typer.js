// Case Typer: letters fall - type each one exactly, capitals and small letters count. Built with SK VM's builder.
// Uses SK Keys (the exact key typed, so "A" and "a" are different - Scratch alone can't tell them apart),
// SK Save (best score) and SK Touch (an on-screen keyboard with Shift appears on iPads and phones).
// Original game and art for SK Code (Chausima Systems, HWL Systems).
"use strict";
const path = require("path");
const { Project, mo, lo, so, ev, ctl, se, op, da, pr, v, x, svgCostume, tones } = require("../skvm/build");

const OUT = path.join(__dirname, "..", "..", "sk-games", "case-typer.skc");
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const FONT = 'font-family="Helvetica, Arial, sans-serif" font-weight="bold"';
const esc = (c) => c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LOWER = "abcdefghijklmnopqrstuvwxyz", UPPER = LOWER.toUpperCase(), DIGITS = "0123456789", SYMBOLS = "!?@#&+=*";
const CHARS = [...UPPER, ...LOWER, ...DIGITS, ...SYMBOLS];
// what can fall on each level (the last one repeats)
const POOLS = ["AaBbCcDdEeFf", "AaBbCcDdEeFfGgHhIiJjKkLlMm", UPPER + LOWER, UPPER + LOWER + DIGITS, UPPER + LOWER + DIGITS + SYMBOLS];

const tile = (c) => {
  const cap = c !== c.toLowerCase(), low = c !== c.toUpperCase();
  const fill = cap ? "#2f7de1" : low ? "#2a9d5c" : "#8a4fd8";
  return svg(44, 48, `<rect x="2" y="2" width="40" height="44" rx="10" fill="${fill}" stroke="#0b1030" stroke-width="3"/>
    <rect x="6" y="5" width="32" height="10" rx="5" fill="#ffffff33"/>
    <text x="22" y="36" text-anchor="middle" ${FONT} font-size="30" fill="#fff">${esc(c)}</text>`);
};
const key = (label, on) => svg(42, 36, `<rect x="1.5" y="1.5" width="39" height="33" rx="7" fill="${on ? "#ffd166" : "#ffffffe6"}" stroke="#1c2a6b" stroke-width="2"/>
  <text x="21" y="${label.length > 1 ? 23 : 26}" text-anchor="middle" ${FONT} font-size="${label.length > 1 ? 11 : 20}" fill="#1c2a6b">${esc(label)}</text>`);
const sky = svg(480, 360, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1330"/><stop offset="1" stop-color="#1c2a6b"/></linearGradient></defs>
  <rect width="480" height="360" fill="url(#g)"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 131) % 480}" cy="${(i * 71) % 300}" r="${1 + (i % 2)}" fill="#ffffff${i % 3 ? "55" : "99"}"/>`).join("")}
  <rect y="338" width="480" height="22" fill="#d62828aa"/>`);
const card = (h, body) => svg(420, h, `<rect x="4" y="4" width="412" height="${h - 8}" rx="24" fill="#1c2a6bf2" stroke="#fff" stroke-width="5"/>${body}`);
const t = (y, size, text, fill = "#fff") => `<text x="210" y="${y}" text-anchor="middle" ${FONT} font-size="${size}" fill="${fill}">${text}</text>`;
const title = card(270, t(66, 46, "CASE TYPER") +
  `<g transform="translate(150 84)"><rect width="44" height="48" rx="10" fill="#2f7de1"/><text x="22" y="36" text-anchor="middle" ${FONT} font-size="30" fill="#fff">A</text></g>` +
  `<g transform="translate(226 84)"><rect width="44" height="48" rx="10" fill="#2a9d5c"/><text x="22" y="36" text-anchor="middle" ${FONT} font-size="30" fill="#fff">a</text></g>` +
  t(166, 17, "Type each falling letter exactly - A and a are different!", "#dfe5ff") +
  t(190, 15, "Blue = capital, green = small letter. Don't let them land.", "#dfe5ff") +
  t(238, 21, "Press space or tap to start", "#ffd166"));
const over = card(200, t(70, 44, "GAME OVER") + t(118, 17, "Your best score is saved on this device", "#dfe5ff") + t(166, 20, "Press space or tap to play again", "#ffd166"));
const levelUp = svg(300, 70, `<rect x="3" y="3" width="294" height="64" rx="18" fill="#2a9d5cf0" stroke="#fff" stroke-width="4"/><text x="150" y="46" text-anchor="middle" ${FONT} font-size="32" fill="#fff">LEVEL UP!</text>`);
const blank = svg(2, 2, "");
const boom = svg(60, 60, `<g fill="#ffd166">${Array.from({ length: 8 }, (_, i) => `<polygon points="30,30 ${30 + 28 * Math.cos(i * Math.PI / 4 - 0.15)},${30 + 28 * Math.sin(i * Math.PI / 4 - 0.15)} ${30 + 28 * Math.cos(i * Math.PI / 4 + 0.15)},${30 + 28 * Math.sin(i * Math.PI / 4 + 0.15)}"/>`).join("")}</g><circle cx="30" cy="30" r="10" fill="#fff"/>`);

const P = new Project();
const stage = P.stage({
  costumes: [svgCostume("night", sky)],
  sounds: [
    tones("zap", [[660, 0.05, 0.4], [990, 0.07, 0.4]]),
    tones("wrong", [[140, 0.18, 0.5, "square"]]),
    tones("land", [[90, 0.2, 0.7, "noise"]]),
    tones("level", [[523, 0.08, 0.4], [659, 0.08, 0.4], [784, 0.08, 0.4], [1047, 0.18, 0.4]]),
    tones("over", [[392, 0.2, 0.5], [311, 0.2, 0.5], [262, 0.45, 0.5]])
  ],
  vars: { Score: 0, Lives: 3, Level: 1, Combo: 1, Best: 0, state: "title", key: "", lowY: 999, target: 0, nextId: 0, zaps: 0, speed: 1, gap: 1.6,
    floor: -150, shift: 0, touchMode: 0, bx: 0, by: 0 },
  lists: { pools: POOLS }
});
P.monitor("Score", 8, 8, "default"); P.monitor("Combo", 110, 8, "default"); P.monitor("Lives", 210, 8, "default");
P.monitor("Level", 300, 8, "default"); P.monitor("Best", 384, 8, "default");
const isState = (s) => op.eq(v("state"), s);
const startPressed = op.or(op.or(se.key("space"), se.mousedown()), op.gt(x("sktouch_count"), 0));

stage.script(ev.flag(), [
  x("sksave_setGame", { GAME: "Case Typer" }),
  da.set("Best", x("sksave_load", { KEY: "best" })), ctl.if(op.eq(v("Best"), ""), [da.set("Best", 0)]),
  da.set("state", "title"), da.set("touchMode", 0), da.set("floor", -150), ev.send("title"),
  ctl.waituntil(op.not(startPressed)), ctl.waituntil(startPressed), ev.send("new game")
]);
stage.script(ev.when("new game"), [
  da.set("Score", 0), da.set("Lives", 3), da.set("Level", 1), da.set("Combo", 1), da.set("zaps", 0), da.set("speed", 0.9), da.set("gap", 1.6),
  da.set("shift", 0), ev.sendwait("clear"), da.set("state", "play"), ev.send("go")
]);
// a key: from the keyboard (SK Keys, exact case) or the on-screen keys
stage.script(x("skkeys_whenAnyTyped"), [ctl.if(isState("play"), [da.set("key", x("skkeys_lastKey")), ev.send("try key")])]);
stage.define("try key", [], [
  da.set("lowY", 999), da.set("target", 0),
  ev.sendwait("find"),
  ctl.ifelse(op.gt(v("target"), 0), [
    ev.sendwait("zap"), so.play("zap"),
    da.change("Score", op.mul(10, v("Combo"))), ctl.if(op.lt(v("Combo"), 10), [da.change("Combo", 1)]),
    da.change("zaps", 1),
    ctl.if(op.eq(op.mod(v("zaps"), 15), 0), [
      da.change("Level", 1), da.change("speed", 0.35), ctl.if(op.gt(v("gap"), 0.55), [da.change("gap", -0.2)]), so.play("level"), ev.send("level up")
    ])
  ], [da.set("Combo", 1), so.play("wrong"), ev.send("wrong key")])
]);
stage.script(ev.when("try key"), [pr.call("try key")]);
stage.script(ev.when("landed"), [
  so.play("land"), da.change("Lives", -1), da.set("Combo", 1),
  ctl.if(op.and(op.lt(v("Lives"), 1), isState("play")), [
    da.set("state", "over"), so.play("over"),
    ctl.if(op.gt(v("Score"), v("Best")), [da.set("Best", v("Score")), x("sksave_save", { VALUE: v("Score"), KEY: "best" })]),
    ev.send("game over"), ctl.wait(1), ctl.waituntil(op.not(startPressed)), ctl.waituntil(startPressed), ev.send("new game")
  ])
]);

// Falling tiles (clones). Each remembers its character and a number, so the lowest matching one goes.
const tileS = P.sprite("Tile", {
  costumes: CHARS.map((c) => svgCostume(c, tile(c))), vars: { ch: "", id: 0, fall: 1, pi: 1, isClone: 0 }, visible: false
});
tileS.script(ev.flag(), [lo.hide()]);
tileS.script(ev.when("go"), [
  ctl.until(op.not(isState("play")), [
    da.set("pi", v("Level")), ctl.if(op.gt(v("pi"), da.len("pools")), [da.set("pi", da.len("pools"))]),
    da.set("ch", op.letter(op.random(1, op.length(da.item(v("pi"), "pools"))), da.item(v("pi"), "pools"))),
    da.change("nextId", 1), da.set("id", v("nextId")),
    da.set("fall", op.add(v("speed"), op.div(op.random(0, 40), 100))),
    mo.gotoxy(op.random(-210, 210), 200), lo.costume(v("ch")),
    ctl.clone("_myself_"), ctl.wait(v("gap"))
  ])
]);
tileS.script(ctl.asclone(), [
  da.set("isClone", 1), lo.show(), lo.front("front"),
  ctl.until(op.not(isState("play")), [
    mo.changey(op.mul(-1, v("fall"))),
    ctl.if(op.lt(mo.y(), v("floor")), [ev.send("landed"), ctl.deleteclone()])
  ])
]);
tileS.script(ev.when("find"), [
  ctl.if(op.and(op.and(op.eq(v("isClone"), 1), x("skkeys_same", { A: v("ch"), B: v("key") })), op.and(op.gt(v("id"), 0), op.lt(mo.y(), v("lowY")))), [
    da.set("lowY", mo.y()), da.set("target", v("id"))
  ])
]);
tileS.script(ev.when("zap"), [ctl.if(op.and(op.eq(v("isClone"), 1), op.and(op.eq(v("id"), v("target")), op.gt(v("id"), 0))), [
  da.set("bx", mo.x()), da.set("by", mo.y()), da.set("id", -1), ev.send("boom here"), ctl.deleteclone()])]);
tileS.script(ev.when("clear"), [ctl.deleteclone()]);
tileS.script(ev.when("game over"), [ctl.deleteclone()]);

// A little burst where a tile is zapped
const fx = P.sprite("Burst", { costumes: [svgCostume("boom", boom)], vars: { isClone: 0 }, visible: false });
fx.script(ev.when("boom here"), [ctl.if(op.eq(v("isClone"), 0), [mo.gotoxy(v("bx"), v("by")), ctl.clone("_myself_")])]);
fx.script(ctl.asclone(), [da.set("isClone", 1), lo.show(), lo.front("front"), lo.size(60), ctl.repeat(8, [lo.changesize(12), lo.changeeffect(12, "ghost")]), ctl.deleteclone()]);
fx.script(ev.flag(), [lo.hide()]);

// Banners
const msg = P.sprite("Message", { costumes: [svgCostume("blank", blank), svgCostume("title", title), svgCostume("over", over), svgCostume("level", levelUp)], visible: false });
msg.script(ev.when("title"), [mo.gotoxy(0, 10), lo.costume("title"), lo.front("front"), lo.show()]);
msg.script(ev.when("new game"), [lo.hide()]);
msg.script(ev.when("game over"), [mo.gotoxy(0, 20), lo.costume("over"), lo.front("front"), lo.show(),
  lo.sayfor(op.join(op.join("Score ", v("Score")), op.join("  -  best ", v("Best"))), 3)]);
msg.script(ev.when("level up"), [mo.gotoxy(0, 60), lo.costume("level"), lo.front("front"), lo.show(), ctl.wait(0.9), ctl.if(isState("play"), [lo.hide()])]);

// What you typed, shown at the bottom (red when it matched nothing)
const echo = P.sprite("Typed", { costumes: [svgCostume("blank", blank)], x: 0, y: -165, visible: true });
echo.script(ev.when("try key"), [lo.sayfor(v("key"), 0.4)]);
echo.script(ev.when("wrong key"), [lo.sayfor(op.join(v("key"), " - no tile!"), 0.6)]);

// On-screen keyboard: appears when a finger touches the screen; Shift makes the next letter a capital
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const keyCostumes = [];
for (const c of LOWER) { keyCostumes.push(svgCostume("k" + c, key(c))); keyCostumes.push(svgCostume("K" + c, key(c.toUpperCase()))); }
keyCostumes.push(svgCostume("shift", key("Shift")), svgCostume("SHIFT", key("Shift", true)));
const kb = P.sprite("Keyboard", { costumes: keyCostumes, vars: { kc: "", i: 0 }, visible: false });
const layout = [];
ROWS.forEach((row, r) => [...row].forEach((c, i) => layout.push([c, -198 + i * 44 + r * 18, -95 - r * 40])));
layout.push(["shift", -198, -175]);
P._stage.lists.kbChar = { id: P.id("l"), value: layout.map((k) => k[0]) };
P._stage.lists.kbX = { id: P.id("l"), value: layout.map((k) => k[1]) };
P._stage.lists.kbY = { id: P.id("l"), value: layout.map((k) => k[2]) };
kb.script(ev.flag(), [lo.hide()]);
kb.define("lay out keys", [], [
  da.set("i", 1),
  ctl.repeat(da.len("kbChar"), [
    da.set("kc", da.item(v("i"), "kbChar")), mo.gotoxy(da.item(v("i"), "kbX"), da.item(v("i"), "kbY")), ctl.clone("_myself_"), da.change("i", 1)
  ])
], { warp: true });
kb.define("show key", [], [
  ctl.ifelse(op.eq(v("kc"), "shift"), [ctl.ifelse(op.eq(v("shift"), 1), [lo.costume("SHIFT")], [lo.costume("shift")])],
    [ctl.ifelse(op.eq(v("shift"), 1), [lo.costume(op.join("K", v("kc")))], [lo.costume(op.join("k", v("kc")))])])
]);
kb.script(x("sktouch_whenTouched"), [ctl.if(op.eq(v("touchMode"), 0), [da.set("touchMode", 1), da.set("floor", -60), pr.call("lay out keys")])]);
kb.script(ctl.asclone(), [pr.call("show key"), lo.front("front"), lo.show()]);
kb.script(ev.when("shift changed"), [pr.call("show key")]);
kb.script(ev.clicked(), [
  ctl.if(op.not(op.eq(v("kc"), "")), [
    ctl.ifelse(op.eq(v("kc"), "shift"), [da.set("shift", op.sub(1, v("shift")))], [
      ctl.ifelse(op.eq(v("shift"), 1), [da.set("key", x("skkeys_toCase", { T: v("kc"), CASE: "capitals" }))], [da.set("key", v("kc"))]),
      da.set("shift", 0), ctl.if(isState("play"), [ev.send("try key")])
    ]),
    ev.send("shift changed"), lo.changesize(-10), ctl.wait(0.08), lo.size(100)
  ])
]);

module.exports = { P, OUT, POOLS };
if (require.main === module) P.save(OUT).then(() => console.log("saved", OUT, P.fileType));
