// SK OS (in SK Code): a pretend computer - Linux underneath, a Windows-style desktop on top. Built with SK VM.
// Boot screen, sign-in, desktop icons, a taskbar with a Start menu and clock, windows you can drag, minimise and
// close (several at once), and apps: Terminal (a Linux shell with a real little file system), Files, Notes,
// Browser (SK Web), Games (SK Gallery inside the OS), Calculator and Settings (wallpapers).
// Everything on screen is drawn with the pen (stamps), with its own text engine, so windows can overlap properly.
// Files, notes and the wallpaper are kept on the device with SK Save. Taps work like clicks; on a tablet, tapping
// the Terminal or Notes asks for text (so the on-screen keyboard appears).
// Original game and art for SK Code (Chausima Systems, HWL Systems).
"use strict";
const path = require("path");
const { Project, mo, lo, so, ev, ctl, se, op, da, pen, pr, v, x, svgCostume, tones } = require("../skvm/build");

const OUT = path.join(__dirname, "..", "..", "sk-games", "sk-os.skc");
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const FONT = 'font-family="Helvetica, Arial, sans-serif" font-weight="bold"';
const MONO = 'font-family="DejaVu Sans Mono, Menlo, Consolas, Courier New, monospace"';
const esc = (c) => c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TL = (name, s) => svgCostume(name, s, 0, 0); // costumes placed by their top-left corner

const HOME = "/home/skcode";
const GALLERY = "https://games.civilinitiatives.org/gallery/";
const PLAY = (f) => `https://games.civilinitiatives.org/editor/fullscreen.html?project_url=https://games.civilinitiatives.org/sk-games/${f}.skc`;
const APPS = ["Terminal", "Files", "Notes", "Browser", "Games", "Calculator", "Settings"];
const DESK = ["Files", "Terminal", "Browser", "Games", "Notes"];
const WALLS = ["Sunset", "Ocean", "Forest"];

// ---------------- art ----------------
const rabbit = (s, x0, y0) => `<g transform="translate(${x0} ${y0}) scale(${s})">
  <path d="M30 30 C24 12 22 0 28 -2 C34 -4 38 10 38 30 Z" fill="#fff"/><path d="M50 30 C56 12 58 0 52 -2 C46 -4 42 10 42 30 Z" fill="#fff"/>
  <path d="M31 26 C27 14 27 6 29 5 C32 4 34 14 35 26 Z" fill="#f4a7b9"/><path d="M49 26 C53 14 53 6 51 5 C48 4 46 14 45 26 Z" fill="#f4a7b9"/>
  <ellipse cx="40" cy="48" rx="24" ry="22" fill="#fff"/><circle cx="32" cy="45" r="3.5" fill="#1c2a6b"/><circle cx="48" cy="45" r="3.5" fill="#1c2a6b"/>
  <path d="M37 54 L40 57 L43 54 Z" fill="#f08a24"/></g>`;
const icon = {
  Terminal: `<rect x="1" y="3" width="30" height="26" rx="5" fill="#0c0f1e" stroke="#7d8bd6" stroke-width="1.5"/><path d="M7 11 L13 16 L7 21" stroke="#3dff8a" stroke-width="2.5" fill="none"/><rect x="15" y="20" width="10" height="2.5" fill="#3dff8a"/>`,
  Files: `<path d="M2 8 h11 l3 3 h14 v17 h-28 z" fill="#f4b400"/><rect x="2" y="12" width="28" height="16" rx="2" fill="#ffd166"/>`,
  Notes: `<rect x="5" y="2" width="22" height="28" rx="3" fill="#fff6c2" stroke="#d4a017" stroke-width="1.5"/><path d="M9 10h14M9 15h14M9 20h10" stroke="#8a6d00" stroke-width="2"/>`,
  Browser: `<circle cx="16" cy="16" r="13" fill="#2f7de1"/><ellipse cx="16" cy="16" rx="5.5" ry="13" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M3 16h26M5 9h22M5 23h22" stroke="#fff" stroke-width="1.6"/>`,
  Games: `<rect x="2" y="9" width="28" height="16" rx="8" fill="#8a4fd8"/><path d="M8 17h6M11 14v6" stroke="#fff" stroke-width="2.4"/><circle cx="21" cy="15" r="2" fill="#ffd166"/><circle cx="25" cy="19" r="2" fill="#3dff8a"/>`,
  Calculator: `<rect x="5" y="2" width="22" height="28" rx="4" fill="#3a3f46"/><rect x="8" y="5" width="16" height="7" rx="1.5" fill="#bfe7c8"/>${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${8 + c * 6}" y="${15 + r * 5}" width="4" height="3" rx="1" fill="${c === 2 ? "#f08a24" : "#dfe5f6"}"/>`).join("")).join("")}`,
  Settings: `<circle cx="16" cy="16" r="9" fill="none" stroke="#9aa6c8" stroke-width="5" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="7" fill="#5d6580"/><circle cx="16" cy="16" r="3" fill="#dfe5f6"/>`
};
const iconSvg = (a) => svg(32, 32, icon[a]);
const frame = (dark, on) => svg(340, 230, `
  <rect x="0.5" y="0.5" width="339" height="229" rx="8" fill="${dark ? "#0c0f1e" : "#f4f6fb"}" stroke="${on ? "#2f7de1" : "#5d6580"}" stroke-width="1"/>
  <path d="M8.5 0.5 h323 a8 8 0 0 1 8 8 v14 h-339 v-14 a8 8 0 0 1 8 -8 z" fill="${on ? "#1c2a6b" : "#4a5272"}"/>
  <rect x="296" y="4" width="18" height="15" rx="3" fill="#ffffff22"/><path d="M300 13 h10" stroke="#fff" stroke-width="2"/>
  <rect x="318" y="4" width="18" height="15" rx="3" fill="#d62828"/><path d="M323 7.5 l8 8 M331 7.5 l-8 8" stroke="#fff" stroke-width="2"/>`);
const wallSvg = {
  Sunset: svg(480, 360, `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1d5e"/><stop offset=".55" stop-color="#c2477a"/><stop offset="1" stop-color="#f39c4a"/></linearGradient></defs>
    <rect width="480" height="360" fill="url(#a)"/><circle cx="330" cy="215" r="60" fill="#ffd38a" opacity=".85"/>
    <path d="M0 260 C120 210 220 280 330 240 S460 230 480 220 V360 H0Z" fill="#5b2350"/><path d="M0 300 C140 270 260 320 480 280 V360 H0Z" fill="#2f1238"/>`),
  Ocean: svg(480, 360, `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a2a5e"/><stop offset="1" stop-color="#1fb5c9"/></linearGradient></defs>
    <rect width="480" height="360" fill="url(#a)"/>${[0, 1, 2, 3].map((i) => `<path d="M0 ${220 + i * 35} C80 ${205 + i * 35} 160 ${235 + i * 35} 240 ${220 + i * 35} S400 ${205 + i * 35} 480 ${220 + i * 35}" stroke="#ffffff${["22", "33", "44", "55"][i]}" stroke-width="5" fill="none"/>`).join("")}`),
  Forest: svg(480, 360, `<rect width="480" height="360" fill="#0f2a1d"/><circle cx="380" cy="80" r="34" fill="#e9f5d0" opacity=".9"/>
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 36 - 10} 360 L${i * 36 + 14} ${200 + (i % 3) * 30} L${i * 36 + 38} 360Z" fill="${i % 2 ? "#1d5a3a" : "#174a2f"}"/>`).join("")}`)
};
const thumb = (n) => svg(96, 60, `<g transform="scale(0.2)">${wallSvg[n].replace(/<\/?svg[^>]*>/g, "")}</g><rect x="0.5" y="0.5" width="95" height="59" rx="4" fill="none" stroke="#0005"/>`);
const shapes = [
  TL("blank-glyph", svg(2, 2, "")),
  TL("taskbar", svg(480, 30, `<rect width="480" height="30" fill="#0a0e28" fill-opacity=".93"/><rect width="480" height="1" fill="#ffffff22"/>`)),
  TL("start", svg(34, 30, `<rect x="2" y="3" width="30" height="24" rx="6" fill="#ffffff14"/>${rabbit(0.33, 3.8, 4.5)}`)),
  TL("start-on", svg(34, 30, `<rect x="2" y="3" width="30" height="24" rx="6" fill="#2f7de1"/>${rabbit(0.33, 3.8, 4.5)}`)),
  TL("tb", svg(76, 24, `<rect width="76" height="24" rx="5" fill="#ffffff14"/>`)),
  TL("tb-on", svg(76, 24, `<rect width="76" height="24" rx="5" fill="#ffffff2a"/><rect x="20" y="21" width="36" height="3" rx="1.5" fill="#4c8dff"/>`)),
  TL("menu", svg(200, 262, `<rect width="200" height="262" rx="10" fill="#141a3c" fill-opacity=".97" stroke="#ffffff22"/><rect x="10" y="212" width="180" height="1" fill="#ffffff22"/>`)),
  TL("avatar", svg(80, 80, `<circle cx="40" cy="40" r="38" fill="#1c2a6b" stroke="#fff" stroke-width="3"/>${rabbit(0.78, 9, 7)}`)),
  TL("avatar-s", svg(28, 28, `<circle cx="14" cy="14" r="13" fill="#2f7de1"/>${rabbit(0.27, 3.2, 2.5)}`)),
  TL("boot-logo", svg(120, 130, `${rabbit(1.5, 0, 6)}`)),
  TL("bar-bg", svg(160, 6, `<rect width="160" height="6" rx="3" fill="#ffffff26"/>`)),
  TL("bar-fill", svg(8, 6, `<rect width="8" height="6" fill="#4c8dff"/>`)),
  TL("win-dark-on", frame(true, true)), TL("win-dark-off", frame(true, false)),
  TL("win-light-on", frame(false, true)), TL("win-light-off", frame(false, false)),
  TL("f-dir", svg(14, 14, `<path d="M1 3 h5 l1.5 1.5 h6 v8 h-12.5z" fill="#f4b400"/>`)),
  TL("f-file", svg(14, 14, `<rect x="2.5" y="1" width="9" height="12" rx="1" fill="#fff" stroke="#8a93b3"/><path d="M4.5 5h5M4.5 7.5h5M4.5 10h3" stroke="#8a93b3"/>`)),
  TL("f-link", svg(14, 14, `<rect x="1" y="3" width="12" height="8" rx="4" fill="#8a4fd8"/><circle cx="9.5" cy="6.5" r="1.3" fill="#ffd166"/>`)),
  TL("f-wall", svg(14, 14, `<rect x="1" y="2" width="12" height="10" rx="1.5" fill="#2f7de1"/><path d="M1 10 l4 -4 3 3 2 -2 3 3" stroke="#fff" fill="none"/>`)),
  TL("addr", svg(332, 18, `<rect x="0.5" y="0.5" width="331" height="17" rx="8.5" fill="#fff" stroke="#c9d0e6"/>`)),
  TL("calc-display", svg(324, 30, `<rect width="324" height="30" rx="5" fill="#1d2233"/>`)),
  TL("calc-btn", svg(77, 36, `<rect width="77" height="36" rx="6" fill="#dfe5f6"/>`)),
  TL("calc-op", svg(77, 36, `<rect width="77" height="36" rx="6" fill="#2f7de1"/>`)),
  TL("thumb-ring", svg(104, 68, `<rect x="2" y="2" width="100" height="64" rx="6" fill="none" stroke="#2f7de1" stroke-width="4"/>`)),
  TL("web-wait", svg(332, 180, `<rect width="332" height="180" fill="#e9ecf5"/>`)),
  ...WALLS.map((n) => TL("thumb-" + n, thumb(n))),
  ...APPS.map((a) => TL("i-" + a, iconSvg(a)))
];
// the text engine's letters: white, monospace, 7 pixels apart; dark text uses the brightness effect
const GLYPHS = [];
for (let c = 33; c < 127; c++) {
  const ch = String.fromCharCode(c);
  GLYPHS.push(TL(ch, svg(8, 15, `<text x="0.3" y="11.6" ${MONO} font-size="12.4" fill="#ffffff">${esc(ch)}</text>`)));
}

// ---------------- project ----------------
const P = new Project();
const stage = P.stage({
  costumes: [svgCostume("boot", svg(480, 360, `<rect width="480" height="360" fill="#05070f"/>`)),
    ...WALLS.map((n) => svgCostume(n, wallSvg[n])),
    svgCostume("off", svg(480, 360, `<rect width="480" height="360" fill="#000"/>`))],
  sounds: [tones("startup", [[392, 0.12, 0.35, "sine"], [523, 0.12, 0.35, "sine"], [659, 0.12, 0.35, "sine"], [784, 0.35, 0.35, "sine"]]),
    tones("click", [[1400, 0.015, 0.2, "sine"]]), tones("error", [[220, 0.12, 0.35]])]
});
const FS = [
  ["/", "", "/", "dir", ""], ["/home", "/", "home", "dir", ""], [HOME, "/home", "skcode", "dir", ""],
  [HOME + "/Documents", HOME, "Documents", "dir", ""], [HOME + "/Games", HOME, "Games", "dir", ""], [HOME + "/Pictures", HOME, "Pictures", "dir", ""],
  [HOME + "/Documents/notes.txt", HOME + "/Documents", "notes.txt", "file", "(your notes - open Notes)"],
  [HOME + "/Documents/readme.txt", HOME + "/Documents", "readme.txt", "file", "Welcome to SK OS! Try: help, ls, cd Games, neofetch, open Notes."],
  [HOME + "/Games/sk-parking", HOME + "/Games", "sk-parking", "link", PLAY("sk-parking")],
  [HOME + "/Games/case-typer", HOME + "/Games", "case-typer", "link", PLAY("case-typer")],
  [HOME + "/Games/sk-gallery", HOME + "/Games", "sk-gallery", "link", GALLERY],
  ...WALLS.map((n) => [HOME + "/Pictures/" + n.toLowerCase() + ".wall", HOME + "/Pictures", n.toLowerCase() + ".wall", "wall", n]),
  ["/etc", "/", "etc", "dir", ""], ["/etc/os-release", "/etc", "os-release", "file", 'NAME="SK OS" VERSION="1.0 (Rabbit)" ID=skos ID_LIKE=linux'],
  ["/bin", "/", "bin", "dir", ""], ["/bin/sksh", "/bin", "sksh", "file", "The SK shell. Type help."]
];
const os = P.sprite("SK OS", {
  costumes: [...shapes, ...GLYPHS], visible: false,
  vars: { screen: "boot", startOpen: 0, wx: 0, wy: 0, wa: "", wi: 0, i: 0, j: 0, k: 0, n: 0, mx: 0, my: 0, act: "", hit: 0, offx: 0, offy: 0,
    cwd: HOME, input: "", rp: "", fi: 0, cmd: "", args: "", tx: 0, ti: 0, ch: "", line: "", url: "wikipedia.org", webShown: "", wall: "Sunset",
    acc: 0, cur: "0", calcOp: "", calcNew: 1, tmp: "", tmp2: "", lastMin: -1, prompt: "", dark: 0, title: "", key: "", parent: "", base: "", typ: "", bi: 0, ry: 0, top: 0 },
  lists: {
    wApp: [], wX: [], wY: [], wMin: [], term: [], view: [],
    noteLines: ["Welcome to Notes!", "Type here - it saves by itself."],
    fsPath: FS.map((f) => f[0]), fsParent: FS.map((f) => f[1]), fsName: FS.map((f) => f[2]), fsType: FS.map((f) => f[3]), fsData: FS.map((f) => f[4]),
    apps: APPS, deskApps: DESK, walls: WALLS, days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    calcKeys: ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", "=", "+"],
    typeKeys: ["dir", "file", "link", "wall"], typeNames: ["folder", "text", "game", "wallpaper"]
  }
});
const V = (n) => v(n), it = (i, l) => da.item(i, l), len = (l) => da.len(l), J = (...a) => a.reduce((s, b) => op.join(s, b));
const eq = op.eq, not = op.not, and = op.and, or = op.or, add = op.add, sub = op.sub, mul = op.mul, gt = op.gt, lt = op.lt;
const slice = (t, a, b) => x("sktext_slice", { FROM: a, TO: b, T: t });
const between = (val, lo_, hi) => and(not(lt(val, lo_)), not(gt(val, hi)));
const inRect = (x0, y0, x1, y1) => and(between(V("mx"), x0, x1), between(V("my"), y1, y0)); // x0..x1, top y0 .. bottom y1
const stamp = (c, sx, sy) => [mo.gotoxy(sx, sy), lo.costume(c), pen.stamp()];
const W = (t, wx_, wy_, size = 100, shade = 0) => pr.call("write %s at %n %n size %n shade %n", t, wx_, wy_, size, shade);
const call = (name, ...a) => pr.call(name, ...a);
const pad2 = (n) => op.join(slice("0", 1, op.sub(2, op.length(n))) , n); // 2 digits

// --- text engine ---
os.define("write %s at %n %n size %n shade %n", ["t", "x", "y", "size", "shade"], [
  da.set("tx", pr.arg("x")), da.set("ti", 1), lo.size(pr.arg("size")),
  ctl.ifelse(eq(pr.arg("shade"), 1), [lo.effect(-100, "brightness")], [ctl.ifelse(eq(pr.arg("shade"), 2), [lo.effect(-55, "brightness")], [lo.cleareffects()])]),
  ctl.repeat(op.length(pr.arg("t")), [
    da.set("ch", op.letter(V("ti"), pr.arg("t"))),
    ctl.if(not(eq(V("ch"), " ")), [lo.costume("blank-glyph"), lo.costume(V("ch")), mo.gotoxy(V("tx"), pr.arg("y")), pen.stamp()]),
    da.change("tx", mul(7, op.div(pr.arg("size"), 100))), da.change("ti", 1)
  ]),
  lo.size(100), lo.cleareffects()
], { warp: true });
// --- terminal output: wraps long lines at 47 characters, keeps the last 60 ---
os.define("print %s", ["t"], [
  da.set("tmp", pr.arg("t")),
  ctl.until(not(gt(op.length(V("tmp")), 47)), [da.add(slice(V("tmp"), 1, 47), "term"), da.set("tmp", slice(V("tmp"), 48, op.length(V("tmp"))))]),
  da.add(V("tmp"), "term"),
  ctl.until(not(gt(len("term"), 60)), [da.del(1, "term")])
], { warp: true });
// --- paths ---
os.define("dirname %s", ["p"], [
  da.set("i", op.length(pr.arg("p"))),
  ctl.until(or(lt(V("i"), 1), eq(op.letter(V("i"), pr.arg("p")), "/")), [da.change("i", -1)]),
  da.set("parent", slice(pr.arg("p"), 1, sub(V("i"), 1))), ctl.if(eq(V("parent"), ""), [da.set("parent", "/")]),
  da.set("base", slice(pr.arg("p"), add(V("i"), 1), op.length(pr.arg("p"))))
], { warp: true });
os.define("resolve %s", ["p"], [
  da.set("tmp", pr.arg("p")),
  ctl.ifelse(or(eq(V("tmp"), ""), eq(V("tmp"), "~")), [da.set("rp", HOME)], [
    ctl.ifelse(eq(V("tmp"), ".."), [call("dirname %s", V("cwd")), da.set("rp", V("parent"))], [
      ctl.ifelse(eq(op.letter(1, V("tmp")), "/"), [da.set("rp", V("tmp"))], [
        ctl.ifelse(x("sktext_starts", { T: V("tmp"), A: "~/" }), [da.set("rp", J(HOME, slice(V("tmp"), 2, op.length(V("tmp")))))], [
          ctl.ifelse(eq(V("cwd"), "/"), [da.set("rp", J("/", V("tmp")))], [da.set("rp", J(V("cwd"), "/", V("tmp")))])
        ])
      ])
    ])
  ]),
  ctl.if(and(gt(op.length(V("rp")), 1), x("sktext_ends", { T: V("rp"), A: "/" })), [da.set("rp", slice(V("rp"), 1, sub(op.length(V("rp")), 1)))]),
  da.set("fi", da.indexOf(V("rp"), "fsPath"))
], { warp: true });
os.define("save files", [], [
  ...["fsPath", "fsParent", "fsName", "fsType", "fsData", "noteLines"].map((L) => x("sksave_saveList", { LIST: L, KEY: L })),
  x("sksave_save", { VALUE: V("wall"), KEY: "wall" })
], { warp: true });
os.define("new entry %s type %s data %s", ["p", "t", "d"], [
  call("dirname %s", pr.arg("p")),
  da.add(pr.arg("p"), "fsPath"), da.add(V("parent"), "fsParent"), da.add(V("base"), "fsName"), da.add(pr.arg("t"), "fsType"), da.add(pr.arg("d"), "fsData")
], { warp: true });
os.define("ls %s", ["p"], [
  ctl.ifelse(eq(pr.arg("p"), ""), [call("resolve %s", V("cwd"))], [call("resolve %s", pr.arg("p"))]),
  ctl.ifelse(eq(V("fi"), 0), [call("print %s", J("ls: no such folder: ", pr.arg("p")))], [
    ctl.ifelse(not(eq(it(V("fi"), "fsType"), "dir")), [call("print %s", it(V("fi"), "fsName"))], [
      da.set("line", ""), da.set("k", 1),
      ctl.repeat(len("fsPath"), [
        ctl.if(and(eq(it(V("k"), "fsParent"), V("rp")), not(eq(it(V("k"), "fsPath"), "/"))), [
          da.set("tmp2", it(V("k"), "fsName")), ctl.if(eq(it(V("k"), "fsType"), "dir"), [da.set("tmp2", J(V("tmp2"), "/"))]),
          ctl.if(gt(add(op.length(V("line")), op.length(V("tmp2"))), 45), [call("print %s", V("line")), da.set("line", "")]),
          da.set("line", J(V("line"), V("tmp2"), "  "))
        ]),
        da.change("k", 1)
      ]),
      ctl.if(not(eq(V("line"), "")), [call("print %s", V("line"))])
    ])
  ])
], { warp: true });
// --- windows ---
const LISTS = ["wApp", "wX", "wY", "wMin"];
os.define("focus %n", ["i"], [
  ctl.if(lt(pr.arg("i"), len("wApp")), LISTS.map((L) => da.add(it(pr.arg("i"), L), L)).concat(LISTS.map((L) => da.del(pr.arg("i"), L))))
], { warp: true });
os.define("close %n", ["i"], [
  ctl.if(eq(it(pr.arg("i"), "wApp"), "Browser"), [x("skweb_close"), da.set("webShown", "")]),
  ...LISTS.map((L) => da.del(pr.arg("i"), L))
], { warp: true });
os.define("open app %s", ["a"], [
  da.set("tmp", pr.arg("a")),
  ctl.if(eq(V("tmp"), "Games"), [da.set("url", GALLERY), da.set("tmp", "Browser")]),
  da.set("k", da.indexOf(V("tmp"), "apps")),
  ctl.if(gt(V("k"), 0), [
    da.set("tmp", it(V("k"), "apps")), ctl.if(eq(V("tmp"), "Games"), [da.set("tmp", "Browser")]),
    da.set("k", da.indexOf(V("tmp"), "wApp")),
    ctl.ifelse(gt(V("k"), 0), [da.replace(V("k"), "wMin", 0), call("focus %n", V("k"))], [
      da.set("n", op.mod(len("wApp"), 5)),
      da.add(V("tmp"), "wApp"), da.add(add(-30, mul(22, V("n"))), "wX"), da.add(sub(45, mul(20, V("n"))), "wY"), da.add(0, "wMin")
    ])
  ]),
  da.set("startOpen", 0)
], { warp: true });
// --- opening a file: folders open in Files, games in the Browser, wallpapers become the wallpaper ---
os.define("open file %n", ["f"], [
  da.set("typ", it(pr.arg("f"), "fsType")),
  ctl.ifelse(eq(V("typ"), "dir"), [da.set("cwd", it(pr.arg("f"), "fsPath")), call("open app %s", "Files")], [
    ctl.ifelse(eq(V("typ"), "link"), [da.set("url", it(pr.arg("f"), "fsData")), call("open app %s", "Browser")], [
      ctl.ifelse(eq(V("typ"), "wall"), [da.set("wall", it(pr.arg("f"), "fsData")), lo.backdrop(V("wall")), call("save files")], [
        ctl.ifelse(eq(it(pr.arg("f"), "fsPath"), HOME + "/Documents/notes.txt"), [call("open app %s", "Notes")], [
          call("open app %s", "Terminal"), call("print %s", J("--- ", it(pr.arg("f"), "fsName"), " ---")), call("print %s", it(pr.arg("f"), "fsData"))
        ])
      ])
    ])
  ])
], { warp: true });
// --- arithmetic for the calculator and calc: acc (op) cur -> acc ---
os.define("compute %s", ["o"], [
  ctl.ifelse(eq(pr.arg("o"), "+"), [da.set("acc", add(V("acc"), V("cur")))], [
    ctl.ifelse(eq(pr.arg("o"), "-"), [da.set("acc", sub(V("acc"), V("cur")))], [
      ctl.ifelse(or(eq(pr.arg("o"), "*"), eq(pr.arg("o"), "x")), [da.set("acc", mul(V("acc"), V("cur")))], [
        ctl.ifelse(eq(pr.arg("o"), "/"), [ctl.ifelse(eq(V("cur"), 0), [da.set("acc", "Error")], [da.set("acc", op.div(V("acc"), V("cur")))])], [
          da.set("acc", "calc: use + - * or /")])])])])
], { warp: true });
// --- the shell ---
os.define("set prompt", [], [
  ctl.ifelse(eq(V("cwd"), HOME), [da.set("tmp", "~")], [
    ctl.ifelse(x("sktext_starts", { T: V("cwd"), A: HOME + "/" }), [da.set("tmp", J("~", slice(V("cwd"), HOME.length + 1, op.length(V("cwd")))))], [da.set("tmp", V("cwd"))])
  ]),
  da.set("prompt", J("skcode@sk-os:", V("tmp"), "$ "))
], { warp: true });
const NEOFETCH = [
  "    (\\_/)      skcode@sk-os",
  "    (o.o)      ------------",
  "   (> <)       OS: SK OS 1.0 (Rabbit)",
  "  /|   |\\      Kernel: SK VM (TurboWarp)",
  " (_|___|_)     Shell: sksh 1.0",
  "               Resolution: 480x360"
];
const HELP = [
  "SK OS shell (sksh) - commands:",
  " ls [folder]   cd <folder>   pwd   cat <file>",
  " echo <text> [> file]   mkdir <name>   touch <name>",
  " rm <name>   open <app or file>   neofetch   date",
  " whoami   uname [-a]   apt install <x>   sudo ...",
  " calc <a> <+-*/> <b>   clear   exit",
  "Apps: Terminal Files Notes Browser Games Calculator Settings"
];
const cmdIs = (c) => eq(V("cmd"), c);
os.define("run %s", ["line"], [
  call("set prompt"), call("print %s", J(V("prompt"), pr.arg("line"))),
  da.set("cmd", x("sktext_item", { N: 1, T: x("sktext_trim", { T: pr.arg("line") }), S: " " })),
  da.set("args", x("sktext_trim", { T: slice(x("sktext_trim", { T: pr.arg("line") }), add(op.length(V("cmd")), 2), 9999) })),
  ctl.if(not(eq(V("cmd"), "")), [
    ctl.ifelse(cmdIs("help"), HELP.map((h) => call("print %s", h)), [
    ctl.ifelse(cmdIs("ls"), [call("ls %s", V("args"))], [
    ctl.ifelse(cmdIs("cd"), [call("resolve %s", V("args")),
      ctl.ifelse(and(gt(V("fi"), 0), eq(it(V("fi"), "fsType"), "dir")), [da.set("cwd", it(V("fi"), "fsPath"))], [call("print %s", J("cd: no such folder: ", V("args")))])], [
    ctl.ifelse(cmdIs("pwd"), [call("print %s", V("cwd"))], [
    ctl.ifelse(cmdIs("cat"), [call("resolve %s", V("args")),
      ctl.ifelse(eq(V("fi"), 0), [call("print %s", J("cat: ", V("args"), ": no such file"))], [
        ctl.ifelse(eq(it(V("fi"), "fsType"), "dir"), [call("print %s", J("cat: ", V("args"), ": is a folder"))], [
          ctl.ifelse(eq(V("rp"), HOME + "/Documents/notes.txt"), [da.set("k", 1), ctl.repeat(len("noteLines"), [call("print %s", it(V("k"), "noteLines")), da.change("k", 1)])],
            [call("print %s", it(V("fi"), "fsData"))])])])], [
    ctl.ifelse(cmdIs("echo"), [
      da.set("k", x("sktext_position", { A: " > ", T: V("args") })),
      ctl.ifelse(gt(V("k"), 0), [
        da.set("tmp2", slice(V("args"), 1, sub(V("k"), 1))), call("resolve %s", slice(V("args"), add(V("k"), 3), 9999)),
        ctl.ifelse(gt(V("fi"), 0), [ctl.ifelse(eq(it(V("fi"), "fsType"), "file"), [da.replace(V("fi"), "fsData", V("tmp2"))], [call("print %s", "echo: can't write there")])], [
          call("dirname %s", V("rp")), da.set("k", da.indexOf(V("parent"), "fsPath")),
          ctl.ifelse(and(gt(V("k"), 0), eq(it(V("k"), "fsType"), "dir")), [call("new entry %s type %s data %s", V("rp"), "file", V("tmp2"))], [call("print %s", "echo: no such folder")])
        ]),
        call("save files")
      ], [call("print %s", V("args"))])], [
    ctl.ifelse(or(cmdIs("mkdir"), cmdIs("touch")), [
      ctl.ifelse(eq(V("args"), ""), [call("print %s", J(V("cmd"), ": give it a name"))], [
        call("resolve %s", V("args")),
        ctl.ifelse(gt(V("fi"), 0), [call("print %s", J(V("cmd"), ": ", V("args"), " already exists"))], [
          call("dirname %s", V("rp")), da.set("k", da.indexOf(V("parent"), "fsPath")),
          ctl.ifelse(and(gt(V("k"), 0), eq(it(V("k"), "fsType"), "dir")), [
            ctl.ifelse(cmdIs("mkdir"), [call("new entry %s type %s data %s", V("rp"), "dir", "")], [call("new entry %s type %s data %s", V("rp"), "file", "")]),
            call("save files")
          ], [call("print %s", J(V("cmd"), ": no such folder"))])
        ])
      ])], [
    ctl.ifelse(cmdIs("rm"), [call("resolve %s", V("args")),
      ctl.ifelse(eq(V("fi"), 0), [call("print %s", J("rm: ", V("args"), ": no such file"))], [
        ctl.ifelse(gt(da.indexOf(V("rp"), "fsParent"), 0), [call("print %s", J("rm: ", V("args"), ": folder isn't empty"))], [
          ctl.ifelse(or(eq(V("rp"), "/"), or(eq(V("rp"), HOME), eq(V("rp"), HOME + "/Documents/notes.txt"))), [call("print %s", "rm: SK OS needs that one")], [
            ...["fsPath", "fsParent", "fsName", "fsType", "fsData"].map((L) => da.del(V("fi"), L)), call("save files")
          ])])])], [
    ctl.ifelse(cmdIs("whoami"), [call("print %s", "skcode")], [
    ctl.ifelse(cmdIs("hostname"), [call("print %s", "sk-os")], [
    ctl.ifelse(cmdIs("date"), [call("print %s", J(it(se.current("DAYOFWEEK"), "days"), " ", se.current("DATE"), " ", it(se.current("MONTH"), "months"), " ",
      se.current("YEAR"), "  ", pad2(se.current("HOUR")), ":", pad2(se.current("MINUTE")), ":", pad2(se.current("SECOND"))))], [
    ctl.ifelse(cmdIs("clear"), [da.clear("term")], [
    ctl.ifelse(cmdIs("neofetch"), NEOFETCH.map((l) => call("print %s", l)).concat([call("print %s", J("               Wallpaper: ", V("wall"))), call("print %s", J("               Files: ", len("fsPath")))]), [
    ctl.ifelse(cmdIs("uname"), [ctl.ifelse(eq(V("args"), "-a"), [call("print %s", "SK OS sk-os 1.0-rabbit SK-VM x86_64 GNU/Linux")], [call("print %s", "SK OS")])], [
    ctl.ifelse(cmdIs("open"), [
      ctl.ifelse(gt(da.indexOf(V("args"), "apps"), 0), [call("open app %s", V("args"))], [
        call("resolve %s", V("args")),
        ctl.ifelse(gt(V("fi"), 0), [call("open file %n", V("fi"))], [call("print %s", J("open: no app or file called ", V("args")))])])], [
    ctl.ifelse(cmdIs("apt"), [
      ctl.ifelse(x("sktext_starts", { T: V("args"), A: "install " }), [
        da.set("tmp2", slice(V("args"), 9, 9999)),
        call("print %s", "Reading package lists... Done"), call("print %s", J("Setting up ", V("tmp2"), " (1.0-sk) ...")),
        call("print %s", "Done! (This SK OS is pretend - the real SK OS"), call("print %s", " can install thousands of apps.)")
      ], [call("print %s", "apt: try  apt install <name>")])], [
    ctl.ifelse(cmdIs("sudo"), [call("print %s", "[sudo] password for skcode: ********"), call("print %s", "skcode is not in the sudoers file."),
      call("print %s", "This incident will be reported.")], [
    ctl.ifelse(cmdIs("calc"), [
      da.set("acc", x("sktext_item", { N: 1, T: V("args"), S: " " })), da.set("tmp2", x("sktext_item", { N: 2, T: V("args"), S: " " })),
      da.set("cur", x("sktext_item", { N: 3, T: V("args"), S: " " })), call("compute %s", V("tmp2")), call("print %s", V("acc"))], [
    ctl.ifelse(cmdIs("exit"), [da.set("k", da.indexOf("Terminal", "wApp")), ctl.if(gt(V("k"), 0), [call("close %n", V("k"))])], [
    ctl.ifelse(cmdIs("sk"), [call("print %s", "SK OS 1.0 - made in SK Code. Try neofetch!")], [
      so.play("error"), call("print %s", J("sksh: ", V("cmd"), ": command not found (try help)"))
    ])])])])])])])])])])])])])])])])])])])])
  ])
], { warp: true });
// ---------------- drawing ----------------
// window i: frame, title, then the app inside. Content area: x wx-166..wx+166, y wy+90 (top)..wy-111
const CX = () => sub(V("wx"), 166), CY = () => add(V("wy"), 90);
os.define("draw terminal", [], [
  call("set prompt"),
  da.set("k", sub(len("term"), 12)), ctl.if(lt(V("k"), 1), [da.set("k", 1)]), da.set("n", 0),
  ctl.until(gt(V("k"), len("term")), [W(it(V("k"), "term"), CX(), sub(add(V("wy"), 88), mul(14, V("n")))), da.change("k", 1), da.change("n", 1)]),
  da.set("line", J(V("prompt"), V("input"), "_")),
  ctl.if(gt(op.length(V("line")), 47), [da.set("line", slice(V("line"), sub(op.length(V("line")), 46), 9999))]),
  W(V("line"), CX(), sub(add(V("wy"), 88), mul(14, V("n"))))
], { warp: true });
os.define("draw notes", [], [
  W("notes.txt  (saves by itself)", CX(), add(V("wy"), 88), 100, 2),
  da.set("k", sub(len("noteLines"), 11)), ctl.if(lt(V("k"), 1), [da.set("k", 1)]), da.set("n", 0),
  ctl.until(gt(V("k"), len("noteLines")), [
    da.set("line", it(V("k"), "noteLines")), ctl.if(eq(V("k"), len("noteLines")), [da.set("line", J(V("line"), "|"))]),
    W(V("line"), CX(), sub(add(V("wy"), 70), mul(14, V("n"))), 100, 1), da.change("k", 1), da.change("n", 1)])
], { warp: true });
os.define("draw files", [], [
  W("< up", CX(), add(V("wy"), 88), 100, 2), W(V("cwd"), add(V("wx"), -124), add(V("wy"), 88), 100, 1),
  da.clear("view"), da.set("k", 1),
  ctl.repeat(len("fsPath"), [ctl.if(and(eq(it(V("k"), "fsParent"), V("cwd")), not(eq(it(V("k"), "fsPath"), "/"))), [da.add(V("k"), "view")]), da.change("k", 1)]),
  da.set("n", 1),
  ctl.repeat(len("view"), [ctl.if(lt(V("n"), 12), [
    da.set("k", it(V("n"), "view")), da.set("ry", sub(add(V("wy"), 70), mul(15, sub(V("n"), 1)))),
    ...stamp(J("f-", it(V("k"), "fsType")), add(V("wx"), -162), V("ry")),
    W(it(V("k"), "fsName"), add(V("wx"), -144), V("ry"), 100, 1),
    W(it(da.indexOf(it(V("k"), "fsType"), "typeKeys"), "typeNames"), add(V("wx"), 90), V("ry"), 100, 2)
  ]), da.change("n", 1)]),
  ctl.if(eq(len("view"), 0), [W("(empty folder)", add(V("wx"), -144), add(V("wy"), 70), 100, 2)])
], { warp: true });
os.define("draw calculator", [], [
  ...stamp("calc-display", add(V("wx"), -162), add(V("wy"), 88)),
  da.set("line", slice(V("cur"), 1, 14)),
  W(V("line"), sub(add(V("wx"), 156), mul(10.5, op.length(V("line")))), add(V("wy"), 85), 150, 0),
  da.set("k", 1),
  ctl.repeat(16, [
    da.set("tx", add(add(V("wx"), -162), mul(81, op.mod(sub(V("k"), 1), 4)))),
    da.set("ti", sub(add(V("wy"), 52), mul(40, op.math("floor", op.div(sub(V("k"), 1), 4))))),
    ctl.ifelse(or(eq(op.mod(V("k"), 4), 0), eq(V("k"), 15)), [...stamp("calc-op", V("tx"), V("ti")), da.set("n", 0)], [...stamp("calc-btn", V("tx"), V("ti")), da.set("n", 1)]),
    W(it(V("k"), "calcKeys"), add(V("tx"), 32), sub(V("ti"), 8), 150, V("n")),
    da.change("k", 1)
  ])
], { warp: true });
os.define("draw settings", [], [
  W("Wallpaper", CX(), add(V("wy"), 88), 120, 1),
  da.set("k", 1),
  ctl.repeat(3, [
    da.set("tx", add(add(V("wx"), -160), mul(108, sub(V("k"), 1)))),
    ...stamp(J("thumb-", it(V("k"), "walls")), V("tx"), add(V("wy"), 66)),
    ctl.if(eq(it(V("k"), "walls"), V("wall")), [...stamp("thumb-ring", sub(V("tx"), 4), add(V("wy"), 70))]),
    W(it(V("k"), "walls"), add(V("tx"), 2), add(V("wy"), 0), 100, 1),
    da.change("k", 1)
  ]),
  W("About SK OS", CX(), add(V("wy"), -24), 120, 1),
  W("SK OS 1.0 (Rabbit) - a pretend Linux", CX(), add(V("wy"), -44), 100, 2),
  W("made in SK Code, runs on SK VM", CX(), add(V("wy"), -58), 100, 2),
  W(J("Files and folders: ", len("fsPath")), CX(), add(V("wy"), -72), 100, 2),
  W("by Chausima Systems (HWL Systems)", CX(), add(V("wy"), -86), 100, 2)
], { warp: true });
os.define("draw browser", [], [
  ...stamp("addr", add(V("wx"), -166), add(V("wy"), 90)),
  W(slice(V("url"), 1, 44), add(V("wx"), -158), add(V("wy"), 88), 100, 1),
  ...stamp("web-wait", add(V("wx"), -166), add(V("wy"), 70)),
  W("(click this window to see the page)", add(V("wx"), -130), add(V("wy"), -16), 100, 2)
], { warp: true });
os.define("draw window %n", ["i"], [
  da.set("wx", it(pr.arg("i"), "wX")), da.set("wy", it(pr.arg("i"), "wY")), da.set("wa", it(pr.arg("i"), "wApp")),
  da.set("tmp", "win-light-"), ctl.if(eq(V("wa"), "Terminal"), [da.set("tmp", "win-dark-")]),
  ctl.ifelse(eq(pr.arg("i"), len("wApp")), [da.set("tmp", J(V("tmp"), "on"))], [da.set("tmp", J(V("tmp"), "off"))]),
  ...stamp(V("tmp"), sub(V("wx"), 170), add(V("wy"), 115)),
  lo.size(50), ...stamp(J("i-", V("wa")), sub(V("wx"), 166), add(V("wy"), 112)), lo.size(100),
  da.set("title", V("wa")),
  ctl.if(eq(V("wa"), "Files"), [da.set("title", J("Files - ", V("cwd")))]),
  ctl.if(eq(V("wa"), "Browser"), [da.set("title", J("Browser - ", slice(V("url"), 1, 26)))]),
  W(slice(V("title"), 1, 38), sub(V("wx"), 146), add(V("wy"), 108)),
  ctl.if(eq(V("wa"), "Terminal"), [call("draw terminal")]),
  ctl.if(eq(V("wa"), "Notes"), [call("draw notes")]),
  ctl.if(eq(V("wa"), "Files"), [call("draw files")]),
  ctl.if(eq(V("wa"), "Calculator"), [call("draw calculator")]),
  ctl.if(eq(V("wa"), "Settings"), [call("draw settings")]),
  ctl.if(eq(V("wa"), "Browser"), [call("draw browser")])
], { warp: true });
os.define("draw taskbar", [], [
  ...stamp("taskbar", -240, -150),
  ctl.ifelse(eq(V("startOpen"), 1), [...stamp("start-on", -240, -150)], [...stamp("start", -240, -150)]),
  da.set("k", 1),
  ctl.repeat(len("wApp"), [ctl.if(lt(V("k"), 6), [
    da.set("tx", add(-202, mul(78, sub(V("k"), 1)))),
    ctl.ifelse(and(eq(V("k"), len("wApp")), eq(it(V("k"), "wMin"), 0)), [...stamp("tb-on", V("tx"), -153)], [...stamp("tb", V("tx"), -153)]),
    lo.size(50), ...stamp(J("i-", it(V("k"), "wApp")), add(V("tx"), 4), -157), lo.size(100),
    W(slice(it(V("k"), "wApp"), 1, 7), add(V("tx"), 24), -158, 90)
  ]), da.change("k", 1)]),
  W(J(pad2(se.current("HOUR")), ":", pad2(se.current("MINUTE"))), 196, -153, 100),
  W(J(pad2(se.current("DATE")), "/", pad2(se.current("MONTH"))), 199, -166, 85, 2)
], { warp: true });
os.define("draw start menu", [], [
  ...stamp("menu", -240, 112),
  ...stamp("avatar-s", -230, 104), W("skcode", -196, 98, 110),
  da.set("k", 1),
  ctl.repeat(len("apps"), [
    da.set("ti", sub(80, mul(26, sub(V("k"), 1)))),
    lo.size(60), ...stamp(J("i-", it(V("k"), "apps")), -230, sub(V("ti"), 3)), lo.size(100),
    W(it(V("k"), "apps"), -204, sub(V("ti"), 6)),
    da.change("k", 1)
  ]),
  W("Log out", -204, -108), W("Power off", -204, -130)
], { warp: true });
os.define("draw desktop", [], [
  da.set("k", 1),
  ctl.repeat(len("deskApps"), [
    da.set("ti", sub(165, mul(55, sub(V("k"), 1)))),
    ...stamp(J("i-", it(V("k"), "deskApps")), -224, V("ti")),
    W(it(V("k"), "deskApps"), sub(-208, mul(3.5, op.length(it(V("k"), "deskApps")))), sub(V("ti"), 34), 90),
    da.change("k", 1)
  ])
], { warp: true });
os.define("place web", [], [
  da.set("bi", da.indexOf("Browser", "wApp")),
  ctl.ifelse(and(and(gt(V("bi"), 0), eq(V("screen"), "desk")), and(eq(V("bi"), len("wApp")), and(eq(it(V("bi"), "wMin"), 0), eq(V("startOpen"), 0)))), [
    x("skweb_size", { W: 332, H: 180 }), x("skweb_move", { X: it(V("bi"), "wX"), Y: sub(it(V("bi"), "wY"), 21) }),
    ctl.ifelse(eq(V("webShown"), V("url")), [x("skweb_unhide")], [da.set("webShown", V("url")), x("skweb_show", { URL: V("url") })]),
    x("skweb_size", { W: 332, H: 180 }), x("skweb_move", { X: it(V("bi"), "wX"), Y: sub(it(V("bi"), "wY"), 21) })
  ], [ctl.ifelse(eq(V("bi"), 0), [ctl.if(not(eq(V("webShown"), "")), [x("skweb_close"), da.set("webShown", "")])], [x("skweb_hide")])])
], { warp: true });
os.define("render", [], [
  pen.clear(),
  ctl.if(eq(V("screen"), "login"), [
    da.set("line", J(pad2(se.current("HOUR")), ":", pad2(se.current("MINUTE")))),
    W(V("line"), sub(0, mul(14, op.length(V("line")))), 120, 400),
    da.set("line", J(it(se.current("DAYOFWEEK"), "days"), " ", se.current("DATE"), " ", it(se.current("MONTH"), "months"))),
    W(V("line"), sub(0, mul(5.25, op.length(V("line")))), 58, 150),
    ...stamp("avatar", -40, 20), W("skcode", -31, -68, 130),
    W("Click or press Enter to sign in", -108, -96, 100)
  ]),
  ctl.if(eq(V("screen"), "desk"), [
    call("draw desktop"),
    da.set("wi", 1), ctl.repeat(len("wApp"), [ctl.if(eq(it(V("wi"), "wMin"), 0), [call("draw window %n", V("wi"))]), da.change("wi", 1)]),
    call("draw taskbar"),
    ctl.if(eq(V("startOpen"), 1), [call("draw start menu")])
  ]),
  ctl.if(eq(V("screen"), "off"), [W("SK OS has shut down.", -70, 20, 100), W("Click to start it again.", -84, 0, 100, 2)]),
  call("place web")
], { warp: true });
// ---------------- clicks and taps ----------------
// "click" works out what was clicked (mx, my) and does it; act says if the mouse loop must do more:
// "drag" (moving a window), "ask-term" / "ask-note" / "ask-url" (ask for text: on a tablet this brings up the keyboard)
const inWin = (i) => and(between(V("mx"), sub(it(i, "wX"), 170), add(it(i, "wX"), 170)), between(V("my"), sub(it(i, "wY"), 115), add(it(i, "wY"), 115)));
os.define("calc key %s", ["c"], [
  ctl.ifelse(eq(pr.arg("c"), "C"), [da.set("acc", 0), da.set("cur", "0"), da.set("calcOp", ""), da.set("calcNew", 1)], [
    ctl.ifelse(or(or(eq(pr.arg("c"), "+"), eq(pr.arg("c"), "-")), or(eq(pr.arg("c"), "*"), eq(pr.arg("c"), "/"))), [
      ctl.ifelse(eq(V("calcOp"), ""), [da.set("acc", V("cur"))], [ctl.if(eq(V("calcNew"), 0), [call("compute %s", V("calcOp"))])]),
      da.set("calcOp", pr.arg("c")), da.set("cur", V("acc")), da.set("calcNew", 1)], [
      ctl.ifelse(eq(pr.arg("c"), "="), [
        ctl.if(not(eq(V("calcOp"), "")), [call("compute %s", V("calcOp")), da.set("cur", V("acc")), da.set("calcOp", "")]), da.set("calcNew", 1)], [
        ctl.if(x("sktext_isNumber", { T: pr.arg("c") }), [
          ctl.ifelse(eq(V("calcNew"), 1), [da.set("cur", pr.arg("c")), da.set("calcNew", 0)], [
            ctl.if(lt(op.length(V("cur")), 12), [ctl.ifelse(eq(V("cur"), "0"), [da.set("cur", pr.arg("c"))], [da.set("cur", J(V("cur"), pr.arg("c")))])])])
        ])
      ])
    ])
  ])
], { warp: true });
os.define("click in %s", ["a"], [
  ctl.if(eq(pr.arg("a"), "Terminal"), [da.set("act", "ask-term")]),
  ctl.if(eq(pr.arg("a"), "Notes"), [da.set("act", "ask-note")]),
  ctl.if(eq(pr.arg("a"), "Browser"), [ctl.if(gt(V("my"), add(V("wy"), 70)), [da.set("act", "ask-url")])]),
  ctl.if(eq(pr.arg("a"), "Files"), [
    ctl.ifelse(gt(V("my"), add(V("wy"), 74)), [ctl.if(lt(V("mx"), sub(V("wx"), 126)), [call("dirname %s", V("cwd")), da.set("cwd", V("parent"))])], [
      da.set("k", add(op.math("floor", op.div(sub(add(V("wy"), 72), V("my")), 15)), 1)),
      ctl.if(and(gt(V("k"), 0), not(gt(V("k"), len("view")))), [call("open file %n", it(V("k"), "view"))])
    ])]),
  ctl.if(eq(pr.arg("a"), "Calculator"), [
    ctl.if(lt(V("my"), add(V("wy"), 54)), [
      da.set("k", add(op.math("floor", op.div(sub(V("mx"), sub(V("wx"), 162)), 81)), 1)),
      da.set("n", add(op.math("floor", op.div(sub(add(V("wy"), 54), V("my")), 40)), 1)),
      ctl.if(and(between(V("k"), 1, 4), between(V("n"), 1, 4)), [call("calc key %s", it(add(mul(sub(V("n"), 1), 4), V("k")), "calcKeys"))])
    ])]),
  ctl.if(eq(pr.arg("a"), "Settings"), [
    ctl.if(between(V("my"), add(V("wy"), 4), add(V("wy"), 68)), [
      da.set("k", add(op.math("floor", op.div(sub(V("mx"), sub(V("wx"), 162)), 108)), 1)),
      ctl.if(between(V("k"), 1, 3), [da.set("wall", it(V("k"), "walls")), lo.backdrop(V("wall")), call("save files")])
    ])])
], { warp: true });
os.define("click", [], [
  da.set("act", ""), da.set("hit", 0),
  ctl.if(eq(V("screen"), "login"), [da.set("act", "sign in"), da.set("hit", 1)]),
  ctl.if(eq(V("screen"), "off"), [da.set("act", "boot"), da.set("hit", 1)]),
  // the Start menu
  ctl.if(and(eq(V("hit"), 0), eq(V("startOpen"), 1)), [
    da.set("hit", 1),
    ctl.ifelse(inRect(-240, 112, -40, -150), [
      ctl.if(and(not(gt(V("my"), 80)), gt(V("my"), -102)), [call("open app %s", it(add(op.math("floor", op.div(sub(80, V("my")), 26)), 1), "apps"))]),
      ctl.if(and(not(gt(V("my"), -102)), gt(V("my"), -124)), [da.set("act", "log out")]),
      ctl.if(not(gt(V("my"), -124)), [da.set("act", "power off")]),
      da.set("startOpen", 0)
    ], [da.set("startOpen", 0), ctl.if(not(lt(V("my"), -150)), [da.set("hit", 0)])])
  ]),
  // the taskbar
  ctl.if(and(eq(V("hit"), 0), lt(V("my"), -150)), [
    da.set("hit", 1),
    ctl.ifelse(lt(V("mx"), -206), [da.set("startOpen", sub(1, V("startOpen")))], [
      da.set("k", add(op.math("floor", op.div(sub(V("mx"), -202), 78)), 1)),
      ctl.if(and(gt(V("k"), 0), not(gt(V("k"), len("wApp")))), [
        ctl.ifelse(and(eq(V("k"), len("wApp")), eq(it(V("k"), "wMin"), 0)), [da.replace(V("k"), "wMin", 1)], [da.replace(V("k"), "wMin", 0), call("focus %n", V("k"))])
      ])
    ])
  ]),
  // windows, top one first
  da.set("wi", len("wApp")),
  ctl.until(or(eq(V("hit"), 1), lt(V("wi"), 1)), [
    ctl.if(and(eq(it(V("wi"), "wMin"), 0), inWin(V("wi"))), [
      da.set("hit", 1), call("focus %n", V("wi")), da.set("top", len("wApp")),
      da.set("wx", it(V("top"), "wX")), da.set("wy", it(V("top"), "wY")),
      ctl.ifelse(gt(V("my"), add(V("wy"), 92)), [
        ctl.ifelse(gt(V("mx"), add(V("wx"), 147)), [call("close %n", V("top"))], [
          ctl.ifelse(gt(V("mx"), add(V("wx"), 125)), [da.replace(V("top"), "wMin", 1)], [da.set("act", "drag")])])
      ], [call("click in %s", it(V("top"), "wApp"))])
    ]),
    da.change("wi", -1)
  ]),
  // desktop icons
  ctl.if(and(eq(V("hit"), 0), lt(V("mx"), -180)), [
    da.set("k", add(op.math("floor", op.div(sub(167, V("my")), 55)), 1)),
    ctl.if(between(V("k"), 1, len("deskApps")), [call("open app %s", it(V("k"), "deskApps"))])
  ])
], { warp: true });
// ---------------- typing ----------------
os.define("type %s", ["key"], [
  da.set("top", len("wApp")),
  ctl.if(and(gt(V("top"), 0), eq(it(V("top"), "wMin"), 0)), [
    da.set("wa", it(V("top"), "wApp")),
    ctl.if(eq(V("wa"), "Terminal"), [
      ctl.ifelse(eq(pr.arg("key"), "enter"), [da.set("line", V("input")), da.set("input", ""), call("run %s", V("line"))], [
        ctl.ifelse(eq(pr.arg("key"), "backspace"), [da.set("input", slice(V("input"), 1, sub(op.length(V("input")), 1)))], [
          ctl.ifelse(eq(pr.arg("key"), "space"), [da.set("input", J(V("input"), " "))], [
            ctl.if(eq(op.length(pr.arg("key")), 1), [ctl.if(lt(op.length(V("input")), 120), [da.set("input", J(V("input"), pr.arg("key")))])])])])])
    ]),
    ctl.if(eq(V("wa"), "Notes"), [
      ctl.ifelse(eq(pr.arg("key"), "enter"), [da.add("", "noteLines")], [
        ctl.ifelse(eq(pr.arg("key"), "backspace"), [
          ctl.ifelse(eq(it(len("noteLines"), "noteLines"), ""), [ctl.if(gt(len("noteLines"), 1), [da.del(len("noteLines"), "noteLines")])],
            [da.replace(len("noteLines"), "noteLines", slice(it(len("noteLines"), "noteLines"), 1, sub(op.length(it(len("noteLines"), "noteLines")), 1)))])], [
          da.set("tmp", pr.arg("key")), ctl.if(eq(V("tmp"), "space"), [da.set("tmp", " ")]),
          ctl.if(eq(op.length(V("tmp")), 1), [
            ctl.if(not(lt(op.length(it(len("noteLines"), "noteLines")), 46)), [da.add("", "noteLines")]),
            da.replace(len("noteLines"), "noteLines", J(it(len("noteLines"), "noteLines"), V("tmp")))
          ])])]),
      ctl.until(not(gt(len("noteLines"), 40)), [da.del(1, "noteLines")]),
      call("save files")
    ]),
    ctl.if(eq(V("wa"), "Calculator"), [
      ctl.ifelse(eq(pr.arg("key"), "enter"), [call("calc key %s", "=")], [
        ctl.ifelse(or(eq(pr.arg("key"), "backspace"), eq(pr.arg("key"), "escape")), [call("calc key %s", "C")], [
          ctl.if(gt(da.indexOf(pr.arg("key"), "calcKeys"), 0), [call("calc key %s", pr.arg("key"))])])])
    ])
  ])
], { warp: true });

// ---------------- scripts ----------------
os.script(ev.flag(), [
  lo.hide(), mo.style("don't rotate"), pen.clear(), x("sksave_setGame", { GAME: "SK OS" }),
  // files, notes and wallpaper from last time (if any)
  ctl.if(x("sksave_has", { KEY: "fsPath" }), ["fsPath", "fsParent", "fsName", "fsType", "fsData", "noteLines"].map((L) => x("sksave_loadList", { KEY: L, LIST: L }))),
  ctl.if(x("sksave_has", { KEY: "wall" }), [da.set("wall", x("sksave_load", { KEY: "wall" }))]),
  ev.send("boot")
]);
os.script(ev.when("boot"), [
  da.set("screen", "boot"), da.set("startOpen", 0), LISTS.map((L) => da.clear(L)), da.clear("term"), x("skweb_close"), da.set("webShown", ""),
  lo.backdrop("boot"), pen.clear(), ...stamp("boot-logo", -60, 100), call("write %s at %n %n size %n shade %n", "SK OS", -35, -40, 200, 0),
  ...stamp("bar-bg", -80, -80), da.set("i", 0),
  ctl.repeat(20, [...stamp("bar-fill", add(-80, mul(8, V("i"))), -80), da.change("i", 1), ctl.wait(0.06)]),
  ctl.wait(0.3), lo.backdrop(V("wall")), da.set("screen", "login"), call("render")
]);
os.script(ev.when("sign in"), [
  da.set("screen", "desk"), so.play("startup"),
  da.set("cwd", HOME), da.set("input", ""),
  ...["Welcome to SK OS 1.0! Type  help  to start.", ""].map((l) => call("print %s", l)),
  call("run %s", "neofetch"), call("open app %s", "Terminal"), call("render")
]);
os.script(ev.when("log out"), [LISTS.map((L) => da.clear(L)), x("skweb_close"), da.set("webShown", ""), da.set("screen", "login"), call("render")].flat());
os.script(ev.when("power off"), [LISTS.map((L) => da.clear(L)), x("skweb_close"), da.set("webShown", ""), da.set("screen", "off"), lo.backdrop("off"), call("render")].flat());
// the mouse (and taps)
os.script(ev.flag(), [
  ctl.forever([
    ctl.waituntil(se.mousedown()),
    da.set("mx", se.mousex()), da.set("my", se.mousey()),
    ctl.ifelse(eq(V("screen"), "boot"), [], [
      call("click"), so.play("click"),
      ctl.if(eq(V("act"), "sign in"), [ev.send("sign in")]),
      ctl.if(eq(V("act"), "boot"), [ev.send("boot")]),
      ctl.if(eq(V("act"), "log out"), [ev.send("log out")]),
      ctl.if(eq(V("act"), "power off"), [ev.send("power off")]),
      ctl.if(eq(V("screen"), "desk"), [call("render")]),
      ctl.if(eq(V("act"), "drag"), [
        da.set("top", len("wApp")), da.set("offx", sub(V("mx"), it(V("top"), "wX"))), da.set("offy", sub(V("my"), it(V("top"), "wY"))),
        ctl.until(not(se.mousedown()), [
          da.set("tx", sub(se.mousex(), V("offx"))), da.set("ti", sub(se.mousey(), V("offy"))),
          ctl.if(lt(V("tx"), -130), [da.set("tx", -130)]), ctl.if(gt(V("tx"), 130), [da.set("tx", 130)]),
          ctl.if(lt(V("ti"), -60), [da.set("ti", -60)]), ctl.if(gt(V("ti"), 65), [da.set("ti", 65)]),
          da.replace(V("top"), "wX", V("tx")), da.replace(V("top"), "wY", V("ti")), call("render")
        ])
      ]),
      ctl.if(eq(V("act"), "ask-term"), [se.ask("Type a command (try help):"), ctl.if(not(eq(se.answer(), "")), [call("run %s", se.answer())]), call("render")]),
      ctl.if(eq(V("act"), "ask-note"), [se.ask("Add a line to your note:"), ctl.if(not(eq(se.answer(), "")), [da.add(se.answer(), "noteLines"), call("save files")]), call("render")]),
      ctl.if(eq(V("act"), "ask-url"), [se.ask("Web address (for example wikipedia.org):"), ctl.if(not(eq(se.answer(), "")), [da.set("url", se.answer())]), call("render")])
    ]),
    ctl.waituntil(not(se.mousedown()))
  ])
]);
// the keyboard (exact keys with SK Keys)
os.script(x("skkeys_whenAnyTyped"), [
  da.set("key", x("skkeys_lastKey")),
  ctl.if(eq(V("screen"), "login"), [ctl.if(or(eq(V("key"), "enter"), eq(V("key"), "space")), [ev.send("sign in")])]),
  ctl.if(eq(V("screen"), "desk"), [ctl.ifelse(eq(V("key"), "escape"), [da.set("startOpen", 0)], [call("type %s", V("key"))]), call("render")])
]);
// the clock
os.script(ev.flag(), [ctl.forever([ctl.wait(1), ctl.if(and(not(eq(se.current("MINUTE"), V("lastMin"))), or(eq(V("screen"), "desk"), eq(V("screen"), "login"))),
  [da.set("lastMin", se.current("MINUTE")), call("render")])])]);

module.exports = { P, OUT, os, stage };
if (require.main === module) P.save(OUT).then(() => console.log("saved", OUT, P.fileType));
