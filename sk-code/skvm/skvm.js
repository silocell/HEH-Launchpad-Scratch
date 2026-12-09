#!/usr/bin/env node
// SK VM: runs SK Code and Scratch projects (.skc, .sb3) without a browser, frame by frame, with pretend
// keyboard, mouse and fingers - to test games automatically. It uses TurboWarp's project engine (scratch-vm,
// the same one SK Code runs in the browser) and SK Code's own extensions. There's no drawing: "touching"
// blocks can't see shapes, so test games with "distance to" (or SK Touch, which SK VM approximates).
//
//   const sk = await SKVM.open("games/carrot-catch.skc");
//   sk.flag(); sk.run(30); sk.hold("right arrow", 20); console.log(sk.get("score"), sk.sprite("Rabbit").x);
//
// Command line:  node skvm.js <project> [seconds]   (runs it with the green flag and prints what happened)
// Original code for SK Code (Chausima Systems, HWL Systems).
"use strict";
const fs = require("fs"), path = require("path");
const { makePage, loadAll } = require("./sk-extensions");

const VMDIR = process.env.SKVM_SCRATCH_VM || path.dirname(require.resolve("scratch-vm/package.json"));
const VM = require(VMDIR);
// the engine's "no drawing / no sound here" notes are expected in SK VM, so they're hidden
try {
  const vmlog = require(path.join(VMDIR, "src", "util", "log"));
  vmlog.warn = vmlog.warning = vmlog.info = vmlog.debug = vmlog.log = () => {};
} catch (e) { /* an engine without this logger */ }
const ScratchStorage = (() => { try { return require("@turbowarp/scratch-storage"); } catch (e) { return require("scratch-storage"); } })();

const FPS = 30;
// In the browser, a sprite that moves or changes look asks for the stage to be redrawn, and that ends the
// frame's work, so a forever loop that moves something runs once a frame. Without drawing nobody asks, so
// SK VM asks whenever a sprite changes, as the browser would.
const RenderedTarget = require(path.join(VMDIR, "src", "sprites", "rendered-target"));
for (const m of ["setXY", "setDirection", "setSize", "setVisible", "setCostume", "setEffect", "clearEffects", "goToFront", "goToBack",
  "goForwardLayers", "goBackwardLayers", "setRotationStyle"]) {
  const orig = RenderedTarget.prototype[m];
  if (orig && !orig.__sk) {
    RenderedTarget.prototype[m] = function (...a) { const r = orig.apply(this, a); if (this.visible || m === "setVisible") this.runtime.requestRedraw(); return r; };
    RenderedTarget.prototype[m].__sk = true;
  }
}
// SK VM keeps its own clock so "wait 1 seconds" takes 30 frames, however fast the computer runs them.
// Within a frame the clock creeps forward a little on every look, so a frame's work loop (which runs until
// three quarters of the frame time has passed) always ends.
let frameStart = 1700000000000, clock = frameStart;
Date.now = () => (clock += 0.05);

const KEY_NAMES = { "left arrow": "ArrowLeft", "right arrow": "ArrowRight", "up arrow": "ArrowUp", "down arrow": "ArrowDown",
  space: " ", enter: "Enter", backspace: "Backspace" };

class SKVM {
  static async open(file, opts = {}) {
    const sk = new SKVM(opts);
    await sk.load(typeof file === "string" ? fs.readFileSync(file) : file);
    return sk;
  }
  constructor(opts = {}) {
    this.page = makePage({ storage: opts.storage });
    const vm = this.vm = new VM();
    vm.__dir = VMDIR;
    vm.attachStorage(new ScratchStorage());
    vm.setCompilerOptions({ enabled: opts.compiler !== false });
    this.frame = 0; this.says = {}; this.errors = []; this.log = []; this.question = "";
    vm.runtime.on("QUESTION", (q) => { this.question = q === null ? "" : String(q); });
    vm.runtime.on("SAY", (target, type, text) => {
      const name = target.isOriginal ? target.getName() : target.getName() + " (clone)";
      if (text !== "") { this.says[name] = String(text); this.log.push([this.frame, name, type, String(text)]); }
    });
    // extension objects register with this VM before any project is loaded
    for (const ext of loadAll(this.page, vm)) {
      const id = ext.getInfo().id;
      const service = vm.extensionManager._registerInternalExtension(ext);
      vm.extensionManager._loadedExtensions.set(id, service);
    }
    const origError = console.error;
    this._quiet = (fn) => { console.error = (...a) => this.errors.push(a.join(" ")); try { return fn(); } finally { console.error = origError; } };
  }
  async load(buf) {
    await this.vm.loadProject(buf);
  }
  flag() { this.vm.greenFlag(); return this; }
  stop() { this.vm.stopAll(); return this; }
  // run n frames (30 a second)
  run(n = 1) {
    for (let i = 0; i < n; i++) {
      this._quiet(() => this.vm.runtime._step());
      frameStart += 1000 / FPS;
      clock = Math.max(clock, frameStart);
      this.frame++;
    }
    return this;
  }
  seconds(s) { return this.run(Math.round(s * FPS)); }
  // ---- keyboard ----
  _keyEvent(type, key, extra = {}) {
    const k = KEY_NAMES[key] || key;
    this.page.fire(type, { key: k, shiftKey: !!extra.shift || (k.length === 1 && k !== k.toLowerCase()), target: {}, ctrlKey: false, metaKey: false, altKey: false,
      getModifierState: (m) => m === "CapsLock" && !!extra.caps });
    this.vm.postIOData("keyboard", { key: k, isDown: type === "keydown" });
  }
  down(key, extra) { this._keyEvent("keydown", key, extra); return this; }
  up(key, extra) { this._keyEvent("keyup", key, extra); return this; }
  // press and hold a key for some frames, then let go
  hold(key, frames = 1, extra) { this.down(key, extra); this.run(frames); this.up(key, extra); return this; }
  // type text one character at a time (a frame down, a frame up each)
  type(text, gap = 2) { for (const ch of text) { this.down(ch); this.run(1); this.up(ch); this.run(gap); } return this; }
  // ---- mouse and fingers (stage coordinates, 0,0 is the middle) ----
  mouse(x, y, isDown = false) {
    this.vm.postIOData("mouse", { x: x + 240, y: 180 - y, canvasWidth: 480, canvasHeight: 360, isDown });
    return this;
  }
  click(x, y, frames = 2) { this.mouse(x, y, true); this.run(frames); this.mouse(x, y, false); return this; }
  // fingers: [[x, y], [x, y], ...] in stage coordinates; [] lifts them all
  fingers(list) {
    const touches = list.map(([x, y], i) => ({ identifier: i + 1, clientX: x + 240, clientY: 180 - y }));
    const type = list.length > (this._fingers || 0) ? "touchstart" : list.length < (this._fingers || 0) ? "touchend" : "touchmove";
    this._fingers = list.length;
    this.page.fire(type, { touches });
    if (list.length) this.mouse(list[0][0], list[0][1], true); else this.vm.postIOData("mouse", { isDown: false, canvasWidth: 480, canvasHeight: 360 });
    return this;
  }
  // ---- "ask and wait" ----
  // the question being asked right now ("" if none), and answering it
  asking() { return this.question || ""; }
  answer(text) { this.question = ""; this.vm.runtime.emit("ANSWER", String(text)); return this; }
  // ---- looking at the project ----
  target(name) { return this.vm.runtime.targets.find((t) => t.isOriginal && t.getName() === name); }
  clones(name) { return this.vm.runtime.targets.filter((t) => !t.isOriginal && t.getName() === name); }
  sprite(name) {
    const t = this.target(name); if (!t) return null;
    return { x: Math.round(t.x * 100) / 100, y: Math.round(t.y * 100) / 100, size: t.size, direction: t.direction, visible: t.visible,
      costume: t.getCostumes()[t.currentCostume].name, say: this.says[name] || "", clones: this.clones(name).length };
  }
  // a variable or list, from the stage or a sprite
  get(name, spriteName) {
    const ts = spriteName ? [this.target(spriteName)] : [this.vm.runtime.getTargetForStage(), ...this.vm.runtime.targets.filter((t) => t.isOriginal)];
    for (const t of ts) {
      if (!t) continue;
      for (const vr of Object.values(t.variables)) if (vr.name === name) return Array.isArray(vr.value) ? vr.value.slice() : vr.value;
    }
    return undefined;
  }
  set(name, value) {
    const st = this.vm.runtime.getTargetForStage();
    for (const t of [st, ...this.vm.runtime.targets]) for (const vr of Object.values(t.variables)) if (vr.name === name) { vr.value = value; return this; }
    throw new Error(`no variable ${name}`);
  }
  backdrop() { const st = this.vm.runtime.getTargetForStage(); return st.getCostumes()[st.currentCostume].name; }
  running() { return this.vm.runtime.threads.length; }
  summary() {
    const st = this.vm.runtime.getTargetForStage();
    const vars = {};
    for (const t of [st, ...this.vm.runtime.targets.filter((tt) => tt.isOriginal && !tt.isStage)])
      for (const vr of Object.values(t.variables)) if (vr.type !== "broadcast_msg") vars[(t.isStage ? "" : t.getName() + ".") + vr.name] = vr.value;
    const sprites = {};
    for (const t of this.vm.runtime.targets.filter((tt) => tt.isOriginal && !tt.isStage)) sprites[t.getName()] = this.sprite(t.getName());
    return { frame: this.frame, seconds: +(this.frame / FPS).toFixed(2), backdrop: this.backdrop(), vars, sprites, scriptsRunning: this.running(), errors: this.errors.slice(0, 10) };
  }
}
module.exports = SKVM;

if (require.main === module) {
  (async () => {
    const [file, secs = "5"] = process.argv.slice(2);
    if (!file) { console.log("usage: node skvm.js <project.skc|.sb3> [seconds]"); process.exit(1); }
    const sk = await SKVM.open(file);
    sk.flag().seconds(Number(secs));
    console.log(JSON.stringify(sk.summary(), null, 2));
    process.exit(0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
