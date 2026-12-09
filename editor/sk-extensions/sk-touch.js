// SK Touch: more than one finger at once on iPads, tablets and phones, for SK Code.
// Scratch only follows one finger (as the mouse). These blocks follow every finger on the stage, so two-player
// games and on-screen buttons work while you hold another button.
// Original code for SK Code (Chausima Systems, HWL Systems). Only works in SK Code.
(function (Scratch) {
  "use strict";
  const SK_HOSTS = ["games.civilinitiatives.org", "localhost", "127.0.0.1"];
  if (!SK_HOSTS.includes(location.hostname)) throw new Error("SK Touch is an SK Code extension. Open your project in SK Code: https://games.civilinitiatives.org/editor/");
  if (!Scratch.extensions.unsandboxed) throw new Error("SK Touch needs to run unsandboxed");
  const runtime = Scratch.vm.runtime, renderer = Scratch.renderer;
  const canvas = renderer.canvas;

  // fingers in the order they touched: {id, cx, cy} in canvas pixels
  let fingers = [];
  function update(e) {
    const r = canvas.getBoundingClientRect();
    const before = fingers.length;
    fingers = Array.from(e.touches)
      .map((t) => ({ id: t.identifier, cx: t.clientX - r.left, cy: t.clientY - r.top, w: r.width, h: r.height }))
      .filter((f) => f.cx >= 0 && f.cy >= 0 && f.cx <= f.w && f.cy <= f.h);
    if (fingers.length > before) runtime.startHats("sktouch_whenTouched");
  }
  ["touchstart", "touchmove", "touchend", "touchcancel"].forEach((n) =>
    document.addEventListener(n, update, { passive: true, capture: true }));

  const stageX = (f) => Math.round((f.cx / f.w) * runtime.stageWidth - runtime.stageWidth / 2);
  const stageY = (f) => Math.round(runtime.stageHeight / 2 - (f.cy / f.h) * runtime.stageHeight);
  const nth = (n) => fingers[Math.round(Scratch.Cast.toNumber(n)) - 1];
  // the sprite drawn on top under this finger
  const under = (f) => renderer.pick(f.cx, f.cy);

  class SKTouch {
    getInfo() {
      const N = Scratch.ArgumentType.NUMBER;
      return {
        id: "sktouch",
        name: "SK Touch",
        color1: "#e8862a", color2: "#c86e1c", color3: "#9a5312",
        blocks: [
          { opcode: "whenTouched", blockType: Scratch.BlockType.HAT, isEdgeActivated: false, text: "when a finger touches the stage" },
          "---",
          { opcode: "count", blockType: Scratch.BlockType.REPORTER, text: "number of fingers" },
          { opcode: "fx", blockType: Scratch.BlockType.REPORTER, text: "finger [N] x", arguments: { N: { type: N, defaultValue: 1 } } },
          { opcode: "fy", blockType: Scratch.BlockType.REPORTER, text: "finger [N] y", arguments: { N: { type: N, defaultValue: 1 } } },
          "---",
          { opcode: "touchingMe", blockType: Scratch.BlockType.BOOLEAN, text: "any finger on this sprite?" },
          { opcode: "fingersOnMe", blockType: Scratch.BlockType.REPORTER, text: "fingers on this sprite" },
          { opcode: "fingerOnMe", blockType: Scratch.BlockType.BOOLEAN, text: "finger [N] on this sprite?",
            arguments: { N: { type: N, defaultValue: 1 } } }
        ]
      };
    }
    whenTouched() { return true; }
    count() { return fingers.length; }
    fx(a) { const f = nth(a.N); return f ? stageX(f) : ""; }
    fy(a) { const f = nth(a.N); return f ? stageY(f) : ""; }
    touchingMe(a, util) { return fingers.some((f) => under(f) === util.target.drawableID); }
    fingersOnMe(a, util) { return fingers.filter((f) => under(f) === util.target.drawableID).length; }
    fingerOnMe(a, util) { const f = nth(a.N); return !!f && under(f) === util.target.drawableID; }
  }
  Scratch.extensions.register(new SKTouch());
})(Scratch);
