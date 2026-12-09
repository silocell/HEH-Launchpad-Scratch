// SK VM tests for SK OS: run with  node sk-code/games/tests/sk-os.test.js
"use strict";
const path = require("path"), assert = require("assert");
const SKVM = require("../../skvm/skvm");
const FILE = path.join(__dirname, "..", "..", "..", "sk-games", "sk-os.skc");
const L = (sk, n) => sk.get(n, "SK OS");
const term = (sk) => L(sk, "term").map(String);
const last = (sk, n = 1) => term(sk).slice(-n);
const cmd = (sk, c) => { sk.type(c, 1); sk.down("enter"); sk.run(1); sk.up("enter"); sk.run(3); };

(async () => {
  const store = new Map();
  const sk = await SKVM.open(FILE, { storage: store });
  sk.flag().run(5);
  assert.strictEqual(L(sk, "screen"), "boot");
  sk.seconds(2.2);
  assert.strictEqual(L(sk, "screen"), "login", "boots to the sign-in screen");
  sk.click(0, 0).run(5);
  assert.strictEqual(L(sk, "screen"), "desk", "click signs in");
  assert.deepStrictEqual(L(sk, "wApp"), ["Terminal"], "the terminal opens");
  assert.ok(term(sk).some((l) => l.includes("OS: SK OS 1.0")), "neofetch runs at sign-in");
  console.log("boot -> sign in -> desktop with Terminal + neofetch");

  cmd(sk, "ls");
  assert.ok(last(sk).join(" ").includes("Documents/") && last(sk).join(" ").includes("Games/"), "ls: " + last(sk));
  cmd(sk, "cd Games"); cmd(sk, "pwd");
  assert.strictEqual(last(sk)[0], "/home/skcode/Games");
  cmd(sk, "ls"); assert.ok(last(sk)[0].includes("sk-parking"), "ls Games: " + last(sk));
  cmd(sk, "cd .."); cmd(sk, "cd Documents"); cmd(sk, "cat readme.txt");
  assert.ok(last(sk, 2).join("").startsWith("Welcome to SK OS"), "cat readme (wrapped): " + last(sk, 2));
  cmd(sk, "echo Hello World > hello.txt"); cmd(sk, "cat hello.txt");
  assert.strictEqual(last(sk)[0], "Hello World", "echo > file, cat");
  cmd(sk, "mkdir Projects"); cmd(sk, "ls");
  assert.ok(last(sk).join(" ").includes("Projects/") && last(sk).join(" ").includes("hello.txt"));
  cmd(sk, "rm hello.txt"); cmd(sk, "cat hello.txt");
  assert.ok(last(sk)[0].includes("no such file"), "rm works: " + last(sk));
  cmd(sk, "cd /"); cmd(sk, "ls"); assert.ok(last(sk)[0].includes("home/"), "absolute paths");
  cmd(sk, "calc 6 * 7"); assert.strictEqual(String(last(sk)[0]), "42");
  cmd(sk, "sudo rm -rf /"); assert.ok(last(sk)[0].includes("incident will be reported"));
  cmd(sk, "flibble"); assert.ok(last(sk)[0].includes("command not found"));
  cmd(sk, "apt install cowsay"); assert.ok(term(sk).some((l) => l.includes("Setting up cowsay")));
  cmd(sk, "uname -a"); assert.ok(last(sk)[0].startsWith("SK OS sk-os"));
  cmd(sk, "date"); assert.ok(/\d\d:\d\d:\d\d/.test(last(sk)[0]), "date: " + last(sk));
  cmd(sk, "cd ~"); cmd(sk, "pwd"); assert.strictEqual(last(sk)[0], "/home/skcode");
  console.log("shell: ls, cd, pwd, cat, echo >, mkdir, rm, calc, sudo, apt, uname, date, unknown commands");

  // Start menu -> Calculator; 7 + 8 = 15 by clicking
  sk.click(-225, -165).run(3);
  assert.strictEqual(Number(L(sk, "startOpen")), 1, "start menu opens");
  sk.click(-150, 80 - 26 * 5 - 10).run(4); // 6th app: Calculator
  assert.strictEqual(L(sk, "wApp").slice(-1)[0], "Calculator", "Calculator opens: " + L(sk, "wApp"));
  const wx = Number(L(sk, "wX").slice(-1)[0]), wy = Number(L(sk, "wY").slice(-1)[0]);
  const btn = (c, r) => sk.click(wx - 162 + 81 * (c - 1) + 30, wy + 54 - 40 * (r - 1) - 15).run(3);
  btn(1, 1); btn(4, 4); btn(2, 1); btn(3, 4);   // 7 + 8 =
  assert.strictEqual(String(L(sk, "cur")), "15", "7 + 8 = 15 (got " + L(sk, "cur") + ")");
  sk.type("9*3", 1); sk.down("enter"); sk.run(2); sk.up("enter"); sk.run(2);
  assert.strictEqual(String(L(sk, "cur")), "27", "typing 9*3 Enter = 27");
  console.log("Calculator: clicks 7 + 8 = 15, typing 9*3 = 27");

  // drag the calculator by its title bar
  sk.mouse(wx, wy + 104, true).run(2).mouse(wx + 40, wy - 30, true).run(3).mouse(wx + 40, wy - 30, false).run(3);
  assert.strictEqual(Number(L(sk, "wX").slice(-1)[0]), wx + 40, "window dragged across");
  // minimise with its title-bar button, bring back from the taskbar
  const nx = Number(L(sk, "wX").slice(-1)[0]), ny = Number(L(sk, "wY").slice(-1)[0]);
  sk.click(nx + 135, ny + 104).run(3);
  assert.strictEqual(Number(L(sk, "wMin").slice(-1)[0]), 1, "minimised");
  sk.click(-202 + 78 * (L(sk, "wApp").length - 1) + 30, -165).run(3);
  assert.strictEqual(Number(L(sk, "wMin").slice(-1)[0]), 0, "back from the taskbar");
  // close it
  sk.click(nx + 158, ny + 104).run(3);
  assert.ok(!L(sk, "wApp").includes("Calculator"), "closed");
  console.log("windows: drag, minimise, restore from taskbar, close");

  // Notes: typing saves
  sk.click(-224 + 10, 165 - 55 * 4 - 10).run(4); // desktop icon 5 = Notes
  assert.strictEqual(L(sk, "wApp").slice(-1)[0], "Notes");
  sk.type("Hi SK", 1).run(3);
  assert.ok(L(sk, "noteLines").slice(-1)[0].endsWith("Hi SK"), "notes typed: " + L(sk, "noteLines"));
  assert.ok(store.get("skcode:save:SK OS:noteLines").includes("Hi SK"), "notes saved");
  // Settings wallpaper
  sk.click(-225, -165).run(3); sk.click(-150, 80 - 26 * 6 - 10).run(4);
  assert.strictEqual(L(sk, "wApp").slice(-1)[0], "Settings");
  const sx = Number(L(sk, "wX").slice(-1)[0]), sy = Number(L(sk, "wY").slice(-1)[0]);
  sk.click(sx - 160 + 108 + 40, sy + 40).run(3);
  assert.strictEqual(L(sk, "wall"), "Ocean"); assert.strictEqual(sk.backdrop(), "Ocean");
  // Files: open Games, then sk-parking opens the Browser
  sk.click(-215, 160).run(4);
  assert.strictEqual(L(sk, "wApp").slice(-1)[0], "Files");
  const fx = Number(L(sk, "wX").slice(-1)[0]), fy = Number(L(sk, "wY").slice(-1)[0]);
  const rows = L(sk, "view").map((i) => L(sk, "fsName")[i - 1]);
  sk.click(fx - 100, fy + 72 - 15 * rows.indexOf("Games") - 6).run(4);
  assert.strictEqual(L(sk, "cwd"), "/home/skcode/Games", "Files opens a folder: " + L(sk, "cwd"));
  const rows2 = L(sk, "view").map((i) => L(sk, "fsName")[i - 1]);
  sk.click(fx - 100, fy + 72 - 15 * rows2.indexOf("sk-parking") - 6).run(6);
  assert.strictEqual(L(sk, "wApp").slice(-1)[0], "Browser");
  assert.ok(L(sk, "url").includes("sk-parking.skc"), "game opens in the Browser");
  await new Promise((r) => setTimeout(r, 50)); sk.run(10);
  assert.strictEqual(sk.page.overlays.length, 1, "SK Web shows the page");
  console.log("Notes save, Settings wallpaper, Files -> Games -> SK Parking in the Browser");

  // everything is still there next time (same device)
  const s2 = await SKVM.open(FILE, { storage: store });
  s2.flag().seconds(2.4).click(0, 0).run(5);
  assert.strictEqual(s2.get("wall", "SK OS"), "Ocean");
  assert.ok(s2.get("fsPath", "SK OS").includes("/home/skcode/Documents/Projects"), "made folders are kept");
  assert.ok(s2.get("noteLines", "SK OS").join(" ").includes("Hi SK"), "notes are kept");
  // power off and back on
  s2.click(-225, -165).run(3).click(-150, -135).run(4);
  assert.strictEqual(s2.get("screen", "SK OS"), "off");
  s2.click(0, 0).run(3); assert.strictEqual(s2.get("screen", "SK OS"), "boot");
  console.log("saved files, notes and wallpaper come back; power off and on");
  console.log("ALL PASSED"); process.exit(0);
})().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
