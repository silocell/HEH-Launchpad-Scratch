// SK Keys: case-sensitive keyboard blocks for SK Code.
// Scratch's "when key pressed" treats A and a as the same key, so telling capitals apart needed a sprite per
// letter. These blocks see the exact character typed: "A" and "a" are different, and so are "!" and "1".
// Original code for SK Code (Chausima Systems, HWL Systems). Only works in SK Code.
(function (Scratch) {
  "use strict";
  const SK_HOSTS = ["games.civilinitiatives.org", "localhost", "127.0.0.1"];
  if (!SK_HOSTS.includes(location.hostname)) throw new Error("SK Keys is an SK Code extension. Open your project in SK Code: https://games.civilinitiatives.org/editor/");
  if (!Scratch.extensions.unsandboxed) throw new Error("SK Keys needs to run unsandboxed");
  const vm = Scratch.vm, runtime = vm.runtime;

  let last = "", typed = "", shift = false, caps = false;
  const down = new Set();          // exact characters/keys held right now ("A", "a", "Enter", ...)
  const NAMES = { " ": "space", Enter: "enter", Backspace: "backspace", Tab: "tab", Escape: "escape",
    ArrowUp: "up arrow", ArrowDown: "down arrow", ArrowLeft: "left arrow", ArrowRight: "right arrow" };
  const name = (k) => (k.length === 1 ? k : NAMES[k] || k.toLowerCase());

  // Like Scratch, ignore typing in the editor's own text boxes (sprite names, block inputs, ask boxes)
  const typingInEditor = (e) => {
    const t = e.target;
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
  };
  document.addEventListener("keydown", (e) => {
    shift = e.shiftKey;
    try { caps = e.getModifierState("CapsLock"); } catch (x) { /* older browsers */ }
    if (typingInEditor(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = name(e.key);
    if (k === "shift" || k === "capslock" || k === "control" || k === "alt" || k === "meta") return;
    last = k;
    down.add(k);
    if (e.key.length === 1) typed += e.key;
    else if (e.key === "Backspace") typed = typed.slice(0, -1);
    runtime.startHats("skkeys_whenTyped");
    runtime.startHats("skkeys_whenAnyTyped");
  }, true);
  document.addEventListener("keyup", (e) => {
    shift = e.shiftKey;
    const k = name(e.key);
    down.delete(k);
    // releasing shift changes "A" to "a" mid-press: forget both cases of that letter
    if (k.length === 1) { down.delete(k.toUpperCase()); down.delete(k.toLowerCase()); }
  }, true);
  window.addEventListener("blur", () => { down.clear(); shift = false; });
  runtime.on("PROJECT_STOP_ALL", () => { down.clear(); });

  class SKKeys {
    getInfo() {
      return {
        id: "skkeys",
        name: "SK Keys",
        color1: "#1c2a6b", color2: "#121c4d", color3: "#0b1030",
        blocks: [
          { opcode: "whenTyped", blockType: Scratch.BlockType.HAT, isEdgeActivated: false,
            text: "when [KEY] typed (exact case)", arguments: { KEY: { type: Scratch.ArgumentType.STRING, defaultValue: "A" } } },
          { opcode: "whenAnyTyped", blockType: Scratch.BlockType.HAT, isEdgeActivated: false, text: "when any key typed" },
          "---",
          { opcode: "lastKey", blockType: Scratch.BlockType.REPORTER, text: "last key typed" },
          { opcode: "isDown", blockType: Scratch.BlockType.BOOLEAN, text: "key [KEY] held? (exact case)",
            arguments: { KEY: { type: Scratch.ArgumentType.STRING, defaultValue: "A" } } },
          { opcode: "isShift", blockType: Scratch.BlockType.BOOLEAN, text: "shift held?" },
          { opcode: "isCaps", blockType: Scratch.BlockType.BOOLEAN, text: "caps lock on?" },
          "---",
          { opcode: "typedText", blockType: Scratch.BlockType.REPORTER, text: "typed text" },
          { opcode: "clearTyped", blockType: Scratch.BlockType.COMMAND, text: "clear typed text" },
          "---",
          { opcode: "same", blockType: Scratch.BlockType.BOOLEAN, text: "[A] = [B] (exact case)",
            arguments: { A: { type: Scratch.ArgumentType.STRING, defaultValue: "Ab" }, B: { type: Scratch.ArgumentType.STRING, defaultValue: "ab" } } },
          { opcode: "isUpper", blockType: Scratch.BlockType.BOOLEAN, text: "[T] is capital?",
            arguments: { T: { type: Scratch.ArgumentType.STRING, defaultValue: "A" } } },
          { opcode: "toCase", blockType: Scratch.BlockType.REPORTER, text: "[T] in [CASE]",
            arguments: { T: { type: Scratch.ArgumentType.STRING, defaultValue: "Hello" }, CASE: { type: Scratch.ArgumentType.STRING, menu: "cases" } } }
        ],
        menus: { cases: { acceptReporters: true, items: ["capitals", "small letters"] } }
      };
    }
    whenTyped(args) { return String(args.KEY) === last; }
    whenAnyTyped() { return true; }
    lastKey() { return last; }
    isDown(args) { return down.has(String(args.KEY)); }
    isShift() { return shift; }
    isCaps() { return caps; }
    typedText() { return typed; }
    clearTyped() { typed = ""; }
    same(args) { return String(args.A) === String(args.B); }
    isUpper(args) { const t = String(args.T); return t.length > 0 && t === t.toUpperCase() && t !== t.toLowerCase(); }
    toCase(args) { const t = String(args.T); return args.CASE === "capitals" ? t.toUpperCase() : t.toLowerCase(); }
  }
  Scratch.extensions.register(new SKKeys());
})(Scratch);
