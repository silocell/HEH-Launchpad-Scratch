// Loads SK Code's extensions (../extensions/*.js) outside the browser, with a stand-in for the page they
// normally run in: keyboard and touch events, the stage canvas, browser storage and website windows.
// Used by the builder (to read each extension's block list) and by SK VM (to run them).
"use strict";
const fs = require("fs"), path = require("path"), nodevm = require("vm");
const DIR = path.join(__dirname, "..", "extensions");
const SITE = "https://games.civilinitiatives.org/editor/sk-extensions/";
const FILES = fs.readdirSync(DIR).filter((f) => f.endsWith(".js"));
const SK_URLS = {};
const ID_OF = { "sk-keys": "skkeys", "sk-web": "skweb", "sk-save": "sksave", "sk-touch": "sktouch", "sk-text": "sktext" };
FILES.forEach((f) => { const n = f.replace(/\.js$/, ""); SK_URLS[ID_OF[n] || n.replace(/-/g, "")] = SITE + f; });

// a page: event listeners, a 480x360 canvas, and storage that lasts as long as the page object
function makePage(opts = {}) {
  const listeners = {};
  const store = opts.storage || new Map();
  const page = {
    listeners, store,
    document: {
      addEventListener: (n, fn) => (listeners[n] = listeners[n] || []).push(fn),
      removeEventListener: (n, fn) => { listeners[n] = (listeners[n] || []).filter((f) => f !== fn); },
      createElement: () => ({ style: {}, setAttribute() {}, append() {}, appendChild() {} })
    },
    window: { addEventListener: (n, fn) => (listeners["window:" + n] = listeners["window:" + n] || []).push(fn) },
    location: { hostname: opts.hostname || "games.civilinitiatives.org", href: "https://games.civilinitiatives.org/editor/" },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, val) => store.set(k, String(val)),
      removeItem: (k) => store.delete(k), get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null
    },
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 360 }) },
    overlays: [], opened: [],
    fire(name, event) { (listeners[name] || []).forEach((fn) => fn(event)); }
  };
  return page;
}

// the Scratch object an unsandboxed extension sees
function makeScratch(page, vm, registered) {
  const vmdir = vm && vm.__dir;
  const req = (p) => require(path.join(vmdir, "src", p));
  const Cast = vmdir ? req("util/cast") : {
    toString: String, toNumber: (val) => { const n = Number(val); return isNaN(n) ? 0 : n; },
    toBoolean: (val) => !!val && val !== "0" && String(val).toLowerCase() !== "false"
  };
  return {
    extensions: { unsandboxed: true, register: (obj) => registered.push(obj) },
    BlockType: { COMMAND: "command", REPORTER: "reporter", BOOLEAN: "Boolean", HAT: "hat", EVENT: "event", LOOP: "loop", CONDITIONAL: "conditional", BUTTON: "button", LABEL: "label" },
    ArgumentType: { NUMBER: "number", STRING: "string", BOOLEAN: "Boolean", ANGLE: "angle", COLOR: "color", MATRIX: "matrix", NOTE: "note", IMAGE: "image", COSTUME: "costume", SOUND: "sound" },
    TargetType: { SPRITE: "sprite", STAGE: "stage" },
    Cast, vm: vm || { runtime: { on() {}, startHats() {}, stageWidth: 480, stageHeight: 360, getTargetForStage: () => null } },
    renderer: {
      canvas: page.canvas,
      addOverlay: (el) => { page.overlays.push(el); return el; },
      removeOverlay: (el) => { page.overlays = page.overlays.filter((o) => o !== el); },
      // the top sprite under a point (canvas pixels): SK VM has no real drawing, so a sprite counts as "under"
      // the point when the point is within its rough size (about 40 pixels across at size 100)
      pick: (cx, cy) => {
        if (!vm) return false;
        const x = cx - 240, y = 180 - cy;
        const ts = vm.runtime.executableTargets.filter((t) => !t.isStage && t.visible).sort((a, b) => b.getLayerOrder() - a.getLayerOrder());
        for (const t of ts) {
          if (Math.hypot(t.x - x, t.y - y) <= 20 * t.size / 100 * (t.__radius || 1)) {
            if (t.drawableID === undefined || t.drawableID === null) t.drawableID = 100000 + Math.floor(Math.random() * 1e6);
            return t.drawableID;
          }
        }
        return false;
      }
    },
    canEmbed: async () => true, canOpenWindow: async () => true, canFetch: async () => true,
    openWindow: (url) => page.opened.push(url), fetch: async () => { throw new Error("no network in SK VM"); }
  };
}

// run every SK extension file against a page; returns the extension objects
function loadAll(page, vm) {
  const objs = [];
  const Scratch = makeScratch(page, vm, objs);
  for (const f of FILES) {
    const code = fs.readFileSync(path.join(DIR, f), "utf8");
    nodevm.runInNewContext(code, { Scratch, document: page.document, window: page.window, location: page.location,
      localStorage: page.localStorage, URL, console, setTimeout, clearTimeout, Math, JSON }, { filename: f });
  }
  return objs;
}

let infoCache = null;
function extensionInfo(id) {
  if (!infoCache) {
    infoCache = {};
    for (const o of loadAll(makePage(), null)) { const i = o.getInfo(); infoCache[i.id] = i; }
  }
  return infoCache[id];
}
module.exports = { makePage, makeScratch, loadAll, extensionInfo, SK_URLS };
