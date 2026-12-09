// SK Text: text tools Scratch doesn't have, for SK Code. All of them tell capitals from small letters
// (Scratch's own "contains" and "=" don't), so "Apple" and "apple" are different here.
// Original code for SK Code (Chausima Systems, HWL Systems). Only works in SK Code.
(function (Scratch) {
  "use strict";
  const SK_HOSTS = ["games.civilinitiatives.org", "localhost", "127.0.0.1"];
  if (!SK_HOSTS.includes(location.hostname)) throw new Error("SK Text is an SK Code extension. Open your project in SK Code: https://games.civilinitiatives.org/editor/");
  if (!Scratch.extensions.unsandboxed) throw new Error("SK Text needs to run unsandboxed");
  const str = (v) => Scratch.Cast.toString(v), num = (v) => Scratch.Cast.toNumber(v);
  const parts = (t, s) => (s === "" ? Array.from(t) : t.split(s));

  class SKText {
    getInfo() {
      const S = Scratch.ArgumentType.STRING, N = Scratch.ArgumentType.NUMBER;
      const R = Scratch.BlockType.REPORTER, B = Scratch.BlockType.BOOLEAN;
      return {
        id: "sktext",
        name: "SK Text",
        color1: "#8a4fd8", color2: "#7140b5", color3: "#532f86",
        blocks: [
          { opcode: "join3", blockType: R, text: "join [A] [B] [C]",
            arguments: { A: { type: S, defaultValue: "Hello" }, B: { type: S, defaultValue: " " }, C: { type: S, defaultValue: "world" } } },
          { opcode: "newline", blockType: R, text: "new line" },
          "---",
          { opcode: "contains", blockType: B, text: "[T] contains [A]? (exact case)",
            arguments: { T: { type: S, defaultValue: "Apple pie" }, A: { type: S, defaultValue: "Apple" } } },
          { opcode: "starts", blockType: B, text: "[T] starts with [A]?",
            arguments: { T: { type: S, defaultValue: "Apple pie" }, A: { type: S, defaultValue: "App" } } },
          { opcode: "ends", blockType: B, text: "[T] ends with [A]?",
            arguments: { T: { type: S, defaultValue: "Apple pie" }, A: { type: S, defaultValue: "pie" } } },
          "---",
          { opcode: "replace", blockType: R, text: "replace [A] with [B] in [T]",
            arguments: { A: { type: S, defaultValue: "cat" }, B: { type: S, defaultValue: "rabbit" }, T: { type: S, defaultValue: "the cat sat" } } },
          { opcode: "position", blockType: R, text: "position of [A] in [T]",
            arguments: { A: { type: S, defaultValue: "sat" }, T: { type: S, defaultValue: "the cat sat" } } },
          { opcode: "count", blockType: R, text: "how many [A] in [T]",
            arguments: { A: { type: S, defaultValue: "a" }, T: { type: S, defaultValue: "banana" } } },
          { opcode: "slice", blockType: R, text: "letters [FROM] to [TO] of [T]",
            arguments: { FROM: { type: N, defaultValue: 1 }, TO: { type: N, defaultValue: 5 }, T: { type: S, defaultValue: "Hello world" } } },
          "---",
          { opcode: "item", blockType: R, text: "item [N] of [T] split by [S]",
            arguments: { N: { type: N, defaultValue: 2 }, T: { type: S, defaultValue: "red,green,blue" }, S: { type: S, defaultValue: "," } } },
          { opcode: "items", blockType: R, text: "number of items in [T] split by [S]",
            arguments: { T: { type: S, defaultValue: "red,green,blue" }, S: { type: S, defaultValue: "," } } },
          "---",
          { opcode: "repeatText", blockType: R, text: "repeat [T] [N] times",
            arguments: { T: { type: S, defaultValue: "ha" }, N: { type: N, defaultValue: 3 } } },
          { opcode: "reverse", blockType: R, text: "reverse [T]", arguments: { T: { type: S, defaultValue: "stressed" } } },
          { opcode: "trim", blockType: R, text: "remove spaces at the ends of [T]", arguments: { T: { type: S, defaultValue: "  hi  " } } },
          { opcode: "isNumber", blockType: B, text: "[T] is a number?", arguments: { T: { type: S, defaultValue: "42" } } }
        ]
      };
    }
    join3(a) { return str(a.A) + str(a.B) + str(a.C); }
    newline() { return "\n"; }
    contains(a) { return str(a.T).includes(str(a.A)); }
    starts(a) { return str(a.T).startsWith(str(a.A)); }
    ends(a) { return str(a.T).endsWith(str(a.A)); }
    replace(a) { const f = str(a.A); return f === "" ? str(a.T) : str(a.T).split(f).join(str(a.B)); }
    position(a) { return str(a.T).indexOf(str(a.A)) + 1; }
    count(a) { const f = str(a.A); return f === "" ? 0 : str(a.T).split(f).length - 1; }
    slice(a) { const t = Array.from(str(a.T)); return t.slice(Math.max(0, Math.round(num(a.FROM)) - 1), Math.max(0, Math.round(num(a.TO)))).join(""); }
    item(a) { const p = parts(str(a.T), str(a.S)), n = Math.round(num(a.N)); return n >= 1 && n <= p.length ? p[n - 1] : ""; }
    items(a) { const t = str(a.T); return t === "" ? 0 : parts(t, str(a.S)).length; }
    repeatText(a) { const n = Math.max(0, Math.min(10000, Math.floor(num(a.N)))); return str(a.T).repeat(n).slice(0, 1000000); }
    reverse(a) { return Array.from(str(a.T)).reverse().join(""); }
    trim(a) { return str(a.T).trim(); }
    isNumber(a) { const t = str(a.T).trim(); return t !== "" && !isNaN(Number(t)); }
  }
  Scratch.extensions.register(new SKText());
})(Scratch);
