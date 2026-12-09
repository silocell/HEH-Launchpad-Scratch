// SK Save: keep high scores, levels and settings on this device between visits, for SK Code.
// Saves go in the browser's storage under a save name (one per game), so two games don't mix up their saves.
// Lists can be saved and loaded whole, e.g. a high-score table.
// Original code for SK Code (Chausima Systems, HWL Systems). Only works in SK Code.
(function (Scratch) {
  "use strict";
  const SK_HOSTS = ["games.civilinitiatives.org", "localhost", "127.0.0.1"];
  if (!SK_HOSTS.includes(location.hostname)) throw new Error("SK Save is an SK Code extension. Open your project in SK Code: https://games.civilinitiatives.org/editor/");
  if (!Scratch.extensions.unsandboxed) throw new Error("SK Save needs to run unsandboxed");

  let game = "my game";
  const key = (k) => "skcode:save:" + game + ":" + String(k);
  const store = {
    get(k) { try { return localStorage.getItem(key(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(key(k), v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(key(k)); } catch (e) { /* storage off */ } },
    all() {
      const out = [];
      try {
        const p = "skcode:save:" + game + ":";
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(p)) out.push(k.slice(p.length)); }
      } catch (e) { /* storage off */ }
      return out;
    }
  };
  // a list on this sprite, or on the stage if the sprite has none by that name
  const findList = (util, name) => util.target.lookupVariableByNameAndType(String(name), "list") ||
    Scratch.vm.runtime.getTargetForStage().lookupVariableByNameAndType(String(name), "list");

  class SKSave {
    getInfo() {
      const S = Scratch.ArgumentType.STRING;
      return {
        id: "sksave",
        name: "SK Save",
        color1: "#2a9d5c", color2: "#217f4a", color3: "#165c35",
        blocks: [
          { opcode: "setGame", blockType: Scratch.BlockType.COMMAND, text: "use save name [GAME]",
            arguments: { GAME: { type: S, defaultValue: "my game" } } },
          "---",
          { opcode: "save", blockType: Scratch.BlockType.COMMAND, text: "save [VALUE] as [KEY]",
            arguments: { VALUE: { type: S, defaultValue: "100" }, KEY: { type: S, defaultValue: "high score" } } },
          { opcode: "load", blockType: Scratch.BlockType.REPORTER, text: "saved [KEY]",
            arguments: { KEY: { type: S, defaultValue: "high score" } } },
          { opcode: "has", blockType: Scratch.BlockType.BOOLEAN, text: "[KEY] saved?",
            arguments: { KEY: { type: S, defaultValue: "high score" } } },
          { opcode: "remove", blockType: Scratch.BlockType.COMMAND, text: "delete saved [KEY]",
            arguments: { KEY: { type: S, defaultValue: "high score" } } },
          "---",
          { opcode: "saveList", blockType: Scratch.BlockType.COMMAND, text: "save list [LIST] as [KEY]",
            arguments: { LIST: { type: S, defaultValue: "scores" }, KEY: { type: S, defaultValue: "score table" } } },
          { opcode: "loadList", blockType: Scratch.BlockType.COMMAND, text: "load [KEY] into list [LIST]",
            arguments: { KEY: { type: S, defaultValue: "score table" }, LIST: { type: S, defaultValue: "scores" } } },
          "---",
          { opcode: "names", blockType: Scratch.BlockType.REPORTER, text: "all saved names" },
          { opcode: "wipe", blockType: Scratch.BlockType.COMMAND, text: "delete every save for this game" },
          { opcode: "works", blockType: Scratch.BlockType.BOOLEAN, text: "saving works here?" }
        ]
      };
    }
    setGame(args) { game = String(args.GAME).trim() || "my game"; }
    save(args) { store.set(args.KEY, String(args.VALUE)); }
    load(args) { const v = store.get(args.KEY); return v === null ? "" : v; }
    has(args) { return store.get(args.KEY) !== null; }
    remove(args) { store.del(args.KEY); }
    saveList(args, util) {
      const l = findList(util, args.LIST);
      if (l) store.set(args.KEY, JSON.stringify(l.value.map(String)));
    }
    loadList(args, util) {
      const l = findList(util, args.LIST), v = store.get(args.KEY);
      if (!l || v === null) return;
      try { const a = JSON.parse(v); if (Array.isArray(a)) { l.value = a.map(String); l._monitorUpToDate = false; } } catch (e) { /* not a list */ }
    }
    names() { return store.all().join(", "); }
    wipe() { store.all().forEach((k) => store.del(k)); }
    works() { try { localStorage.setItem("skcode:test", "1"); localStorage.removeItem("skcode:test"); return true; } catch (e) { return false; } }
  }
  Scratch.extensions.register(new SKSave());
})(Scratch);
