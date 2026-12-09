// SK Web: show a website in a window on the stage, for SK Code.
// Fixes the usual problems with TurboWarp's Iframe blocks: "google.com" (no https://) opened a page inside the
// editor's own site and showed "File not found", and sites that refuse to be shown inside other pages just
// stayed blank. Here the address is completed for you, and a small bar under the window offers to open the
// site in a new tab instead.
// Original code for SK Code (Chausima Systems, HWL Systems). Only works in SK Code.
(function (Scratch) {
  "use strict";
  const SK_HOSTS = ["games.civilinitiatives.org", "localhost", "127.0.0.1"];
  if (!SK_HOSTS.includes(location.hostname)) throw new Error("SK Web is an SK Code extension. Open your project in SK Code: https://games.civilinitiatives.org/editor/");
  if (!Scratch.extensions.unsandboxed) throw new Error("SK Web needs to run unsandboxed");
  const vm = Scratch.vm, runtime = vm.runtime;

  // "google.com" -> "https://google.com/"; anything already starting with http(s):// is kept
  function fixAddress(raw) {
    let a = String(raw).trim();
    if (!a) return "";
    if (/^https?:\/\//i.test(a)) return a;
    if (/^\/\//.test(a)) return "https:" + a;
    a = "https://" + a.replace(/^\/+/, "");
    try {
      const u = new URL(a);
      // Google's home page refuses to be shown inside other pages unless asked this way
      if (/^(www\.)?google\.[a-z.]+$/i.test(u.hostname) && (u.pathname === "/" || u.pathname === "")) { u.hostname = u.hostname.replace(/^(www\.)?/i, "www."); u.search = "?igu=1"; }
      return u.href;
    } catch (e) { return a; }
  }

  let box = null, frame = null, bar = null, current = "";
  let x = 0, y = 0, width = -1, height = -1, showBar = true, interactive = true;

  function place() {
    if (!box) return;
    const sw = runtime.stageWidth, sh = runtime.stageHeight;
    const w = width >= 0 ? width : sw, h = height >= 0 ? height : sh;
    box.style.width = w + "px";
    box.style.height = h + "px";
    box.style.top = "0"; box.style.left = "0";
    box.style.transform = `translate(${-w / 2 + x}px, ${-h / 2 - y}px)`;
    box.style.pointerEvents = interactive ? "auto" : "none";
    bar.style.display = showBar ? "flex" : "none";
    frame.style.height = showBar ? "calc(100% - 22px)" : "100%";
  }

  function close() {
    if (box) { Scratch.renderer.removeOverlay(box); box = frame = bar = null; current = ""; }
  }

  function open(url) {
    close();
    current = url;
    box = document.createElement("div");
    box.style.position = "absolute";
    box.style.background = "#fff";
    box.style.display = "flex"; box.style.flexDirection = "column";
    frame = document.createElement("iframe");
    frame.style.border = "none"; frame.style.width = "100%"; frame.style.flex = "none";
    frame.setAttribute("sandbox", "allow-same-origin allow-scripts allow-forms allow-modals allow-popups");
    frame.setAttribute("allow", "fullscreen; autoplay; encrypted-media");
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.src = url;
    bar = document.createElement("div");
    bar.style.cssText = "height:22px;flex:none;align-items:center;justify-content:space-between;gap:6px;padding:0 6px;" +
      "font:11px Helvetica,Arial,sans-serif;background:#1c2a6b;color:#dfe5ff;overflow:hidden;white-space:nowrap";
    const note = document.createElement("span");
    note.textContent = "Blank? Some sites don't allow being shown inside games.";
    note.style.overflow = "hidden"; note.style.textOverflow = "ellipsis";
    const link = document.createElement("a");
    link.textContent = "Open in new tab ↗";
    link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.style.cssText = "color:#fff;font-weight:bold;text-decoration:none;flex:none";
    bar.append(note, link);
    box.append(frame, bar);
    Scratch.renderer.addOverlay(box, "scale-centered");
    place();
  }

  runtime.on("RUNTIME_DISPOSED", close);
  runtime.on("STAGE_SIZE_CHANGED", place);

  class SKWeb {
    getInfo() {
      const S = Scratch.ArgumentType.STRING, N = Scratch.ArgumentType.NUMBER;
      return {
        id: "skweb",
        name: "SK Web",
        color1: "#2f7de1", color2: "#2266bd", color3: "#174a8c",
        blocks: [
          { opcode: "show", blockType: Scratch.BlockType.COMMAND, text: "show website [URL]",
            arguments: { URL: { type: S, defaultValue: "wikipedia.org" } } },
          { opcode: "showHTML", blockType: Scratch.BlockType.COMMAND, text: "show my own page [HTML]",
            arguments: { HTML: { type: S, defaultValue: "<h1>Hello from SK Code!</h1>" } } },
          { opcode: "close", blockType: Scratch.BlockType.COMMAND, text: "close website window" },
          { opcode: "hide", blockType: Scratch.BlockType.COMMAND, text: "hide website window" },
          { opcode: "unhide", blockType: Scratch.BlockType.COMMAND, text: "show website window again" },
          { opcode: "newTab", blockType: Scratch.BlockType.COMMAND, text: "open [URL] in a new tab",
            arguments: { URL: { type: S, defaultValue: "google.com" } } },
          "---",
          { opcode: "size", blockType: Scratch.BlockType.COMMAND, text: "set window size to width [W] height [H]",
            arguments: { W: { type: N, defaultValue: 480 }, H: { type: N, defaultValue: 360 } } },
          { opcode: "move", blockType: Scratch.BlockType.COMMAND, text: "move window to x: [X] y: [Y]",
            arguments: { X: { type: N, defaultValue: 0 }, Y: { type: N, defaultValue: 0 } } },
          { opcode: "clickable", blockType: Scratch.BlockType.COMMAND, text: "let people click in the window [ON]",
            arguments: { ON: { type: S, menu: "onoff" } } },
          { opcode: "helpBar", blockType: Scratch.BlockType.COMMAND, text: "show the 'open in new tab' bar [ON]",
            arguments: { ON: { type: S, menu: "onoff" } } },
          "---",
          { opcode: "isOpen", blockType: Scratch.BlockType.BOOLEAN, text: "website window open?" },
          { opcode: "address", blockType: Scratch.BlockType.REPORTER, text: "website address" },
          { opcode: "fixed", blockType: Scratch.BlockType.REPORTER, text: "full address for [URL]",
            arguments: { URL: { type: S, defaultValue: "google.com" } } }
        ],
        menus: { onoff: { acceptReporters: true, items: ["on", "off"] } }
      };
    }
    async show(args) {
      const url = fixAddress(args.URL);
      if (url && await Scratch.canEmbed(url)) open(url);
    }
    async showHTML(args) {
      const url = "data:text/html;charset=utf-8," + encodeURIComponent(String(args.HTML));
      if (await Scratch.canEmbed(url)) { open(url); showBar = false; place(); }
    }
    close() { close(); }
    hide() { if (box) box.style.display = "none"; }
    unhide() { if (box) box.style.display = "flex"; }
    async newTab(args) {
      const url = fixAddress(args.URL);
      if (url && await Scratch.canOpenWindow(url)) Scratch.openWindow(url);
    }
    size(args) { width = Math.max(40, Scratch.Cast.toNumber(args.W)); height = Math.max(30, Scratch.Cast.toNumber(args.H)); place(); }
    move(args) { x = Scratch.Cast.toNumber(args.X); y = Scratch.Cast.toNumber(args.Y); place(); }
    clickable(args) { interactive = String(args.ON) !== "off"; place(); }
    helpBar(args) { showBar = String(args.ON) !== "off"; place(); }
    isOpen() { return !!box && box.style.display !== "none"; }
    address() { return current.startsWith("data:") ? "" : current; }
    fixed(args) { return fixAddress(args.URL); }
  }
  Scratch.extensions.register(new SKWeb());
})(Scratch);
