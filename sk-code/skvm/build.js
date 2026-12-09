// SK VM builder: write SK Code / Scratch projects as code and save them as .skc (or .sb3).
// A project is stages + sprites with costumes, sounds, variables, lists and scripts. Scripts are lists of
// blocks made with the helpers below, e.g.
//   s.script(ev.flag(), [mo.gotoxy(0, -140), ctl.forever([ctl.if(se.key("right arrow"), [mo.changex(8)])])])
// Extension blocks use the extension's own block list: x("sktouch_count"), x("skkeys_whenTyped", {KEY: "A"}).
// Original code for SK Code (Chausima Systems, HWL Systems).
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const JSZip = require("@turbowarp/jszip");
const { extensionInfo, SK_URLS } = require("./sk-extensions");

const md5 = (b) => crypto.createHash("md5").update(b).digest("hex");
// shadow types in sb3's compact form
const SH = { n: 4, pos: 5, whole: 6, int: 7, angle: 8, color: 9, t: 10 };
const SCRATCH_EXTS = new Set(["pen", "music", "videoSensing", "text2speech", "translate", "makeymakey", "microbit", "ev3", "boost", "wedo2", "gdxfor"]);

// ---- block helpers: each returns a node {op, inputs, fields, ...} that the project turns into blocks ----
const node = (op, inputs = {}, fields = {}, extra = {}) => ({ op, inputs, fields, ...extra });
// input kinds: "n"/"t"/"angle"/... literal shadows, "b" boolean, "s" substack, {menu, field, kind} menu shadow
const SPECS = {};
function def(op, spec = {}, fields = []) {
  SPECS[op] = spec;
  const names = [...Object.keys(spec), ...fields];
  return (...args) => {
    const inputs = {}, flds = {};
    names.forEach((k, i) => { if (args[i] === undefined) return; if (fields.includes(k)) flds[k] = args[i]; else inputs[k] = args[i]; });
    return node(op, inputs, flds);
  };
}
const M = (menu, field, kind = "t") => ({ menu, field, kind });

const mo = {
  move: def("motion_movesteps", { STEPS: "n" }), right: def("motion_turnright", { DEGREES: "n" }), left: def("motion_turnleft", { DEGREES: "n" }),
  goto: def("motion_goto", { TO: M("motion_goto_menu", "TO") }), gotoxy: def("motion_gotoxy", { X: "n", Y: "n" }),
  glide: def("motion_glidesecstoxy", { SECS: "n", X: "n", Y: "n" }), point: def("motion_pointindirection", { DIRECTION: "angle" }),
  towards: def("motion_pointtowards", { TOWARDS: M("motion_pointtowards_menu", "TOWARDS") }),
  changex: def("motion_changexby", { DX: "n" }), setx: def("motion_setx", { X: "n" }),
  changey: def("motion_changeyby", { DY: "n" }), sety: def("motion_sety", { Y: "n" }),
  bounce: def("motion_ifonedgebounce"), style: def("motion_setrotationstyle", {}, ["STYLE"]),
  x: def("motion_xposition"), y: def("motion_yposition"), dir: def("motion_direction")
};
const lo = {
  sayfor: def("looks_sayforsecs", { MESSAGE: "t", SECS: "n" }), say: def("looks_say", { MESSAGE: "t" }),
  costume: def("looks_switchcostumeto", { COSTUME: M("looks_costume", "COSTUME") }), next: def("looks_nextcostume"),
  backdrop: def("looks_switchbackdropto", { BACKDROP: M("looks_backdrops", "BACKDROP") }),
  changesize: def("looks_changesizeby", { CHANGE: "n" }), size: def("looks_setsizeto", { SIZE: "n" }),
  changeeffect: def("looks_changeeffectby", { CHANGE: "n" }, ["EFFECT"]), effect: def("looks_seteffectto", { VALUE: "n" }, ["EFFECT"]),
  cleareffects: def("looks_cleargraphiceffects"), show: def("looks_show"), hide: def("looks_hide"),
  front: def("looks_gotofrontback", {}, ["FRONT_BACK"]), costumeNum: def("looks_costumenumbername", {}, ["NUMBER_NAME"]),
  getsize: def("looks_size")
};
const so = {
  playwait: def("sound_playuntildone", { SOUND_MENU: M("sound_sounds_menu", "SOUND_MENU") }),
  play: def("sound_play", { SOUND_MENU: M("sound_sounds_menu", "SOUND_MENU") }),
  stopall: def("sound_stopallsounds"), volume: def("sound_setvolumeto", { VOLUME: "n" }),
  effect: def("sound_seteffectto", { VALUE: "n" }, ["EFFECT"]), cleareffects: def("sound_cleareffects")
};
const ev = {
  flag: def("event_whenflagclicked"), key: def("event_whenkeypressed", {}, ["KEY_OPTION"]),
  clicked: def("event_whenthisspriteclicked"),
  when: (name) => node("event_whenbroadcastreceived", {}, { BROADCAST_OPTION: { broadcast: name } }),
  send: (name) => node("event_broadcast", { BROADCAST_INPUT: { broadcast: name } }),
  sendwait: (name) => node("event_broadcastandwait", { BROADCAST_INPUT: { broadcast: name } })
};
const ctl = {
  wait: def("control_wait", { DURATION: "pos" }), repeat: def("control_repeat", { TIMES: "whole", SUBSTACK: "s" }),
  forever: def("control_forever", { SUBSTACK: "s" }), if: def("control_if", { CONDITION: "b", SUBSTACK: "s" }),
  ifelse: def("control_if_else", { CONDITION: "b", SUBSTACK: "s", SUBSTACK2: "s" }),
  waituntil: def("control_wait_until", { CONDITION: "b" }), until: def("control_repeat_until", { CONDITION: "b", SUBSTACK: "s" }),
  stop: (opt) => node("control_stop", {}, { STOP_OPTION: opt }, { mutation: { tagName: "mutation", children: [], hasnext: opt === "other scripts in sprite" ? "true" : "false" } }),
  asclone: def("control_start_as_clone"), clone: def("control_create_clone_of", { CLONE_OPTION: M("control_create_clone_of_menu", "CLONE_OPTION") }),
  deleteclone: def("control_delete_this_clone")
};
const se = {
  key: def("sensing_keypressed", { KEY_OPTION: M("sensing_keyoptions", "KEY_OPTION") }), mousedown: def("sensing_mousedown"),
  mousex: def("sensing_mousex"), mousey: def("sensing_mousey"),
  distance: def("sensing_distanceto", { DISTANCETOMENU: M("sensing_distancetomenu", "DISTANCETOMENU") }),
  touching: def("sensing_touchingobject", { TOUCHINGOBJECTMENU: M("sensing_touchingobjectmenu", "TOUCHINGOBJECTMENU") }),
  timer: def("sensing_timer"), resettimer: def("sensing_resettimer"),
  of: (prop, obj) => node("sensing_of", { OBJECT: obj }, { PROPERTY: prop }),
  ask: def("sensing_askandwait", { QUESTION: "t" }), answer: def("sensing_answer")
};
SPECS.sensing_of = { OBJECT: M("sensing_of_object_menu", "OBJECT") };
const op = {
  add: def("operator_add", { NUM1: "n", NUM2: "n" }), sub: def("operator_subtract", { NUM1: "n", NUM2: "n" }),
  mul: def("operator_multiply", { NUM1: "n", NUM2: "n" }), div: def("operator_divide", { NUM1: "n", NUM2: "n" }),
  random: def("operator_random", { FROM: "n", TO: "n" }), gt: def("operator_gt", { OPERAND1: "t", OPERAND2: "t" }),
  lt: def("operator_lt", { OPERAND1: "t", OPERAND2: "t" }), eq: def("operator_equals", { OPERAND1: "t", OPERAND2: "t" }),
  and: def("operator_and", { OPERAND1: "b", OPERAND2: "b" }), or: def("operator_or", { OPERAND1: "b", OPERAND2: "b" }),
  not: def("operator_not", { OPERAND: "b" }), join: def("operator_join", { STRING1: "t", STRING2: "t" }),
  letter: def("operator_letter_of", { LETTER: "whole", STRING: "t" }), length: def("operator_length", { STRING: "t" }),
  contains: def("operator_contains", { STRING1: "t", STRING2: "t" }), mod: def("operator_mod", { NUM1: "n", NUM2: "n" }),
  round: def("operator_round", { NUM: "n" }), math: (fn, n) => node("operator_mathop", { NUM: n }, { OPERATOR: fn })
};
SPECS.operator_mathop = { NUM: "n" };
const da = {
  set: (v, val) => node("data_setvariableto", { VALUE: val }, { VARIABLE: { variable: v } }),
  change: (v, val) => node("data_changevariableby", { VALUE: val }, { VARIABLE: { variable: v } }),
  showvar: (v) => node("data_showvariable", {}, { VARIABLE: { variable: v } }),
  hidevar: (v) => node("data_hidevariable", {}, { VARIABLE: { variable: v } }),
  add: (item, l) => node("data_addtolist", { ITEM: item }, { LIST: { list: l } }),
  clear: (l) => node("data_deletealloflist", {}, { LIST: { list: l } }),
  item: (i, l) => node("data_itemoflist", { INDEX: i }, { LIST: { list: l } }),
  del: (i, l) => node("data_deleteoflist", { INDEX: i }, { LIST: { list: l } }),
  replace: (i, l, item) => node("data_replaceitemoflist", { INDEX: i, ITEM: item }, { LIST: { list: l } }),
  len: (l) => node("data_lengthoflist", {}, { LIST: { list: l } }),
  has: (l, item) => node("data_listcontainsitem", { ITEM: item }, { LIST: { list: l } })
};
Object.assign(SPECS, {
  data_setvariableto: { VALUE: "t" }, data_changevariableby: { VALUE: "n" }, data_addtolist: { ITEM: "t" },
  data_itemoflist: { INDEX: "int" }, data_deleteoflist: { INDEX: "int" }, data_replaceitemoflist: { INDEX: "int", ITEM: "t" },
  data_listcontainsitem: { ITEM: "t" }
});
Object.assign(da, {
  showlist: (lst) => node("data_showlist", {}, { LIST: { list: lst } }),
  hidelist: (lst) => node("data_hidelist", {}, { LIST: { list: lst } }),
  insert: (item, i, lst) => node("data_insertatlist", { ITEM: item, INDEX: i }, { LIST: { list: lst } }),
  indexOf: (item, lst) => node("data_itemnumoflist", { ITEM: item }, { LIST: { list: lst } })
});
SPECS.data_insertatlist = { ITEM: "t", INDEX: "int" };
SPECS.data_itemnumoflist = { ITEM: "t" };
Object.assign(se, {
  current: (what) => node("sensing_current", {}, { CURRENTMENU: what }), // YEAR MONTH DATE DAYOFWEEK HOUR MINUTE SECOND
  days: def("sensing_dayssince2000"), loudness: def("sensing_loudness")
});
Object.assign(ev, { stageclicked: def("event_whenstageclicked") });
// pen (a Scratch extension)
const pen = {
  clear: def("pen_clear"), stamp: def("pen_stamp"), down: def("pen_penDown"), up: def("pen_penUp"),
  color: def("pen_setPenColorToColor", { COLOR: "color" }), size: def("pen_setPenSizeTo", { SIZE: "n" }),
  param: (param, val) => node("pen_setPenColorParamTo", { COLOR_PARAM: param, VALUE: val }),
  changeparam: (param, val) => node("pen_changePenColorParamBy", { COLOR_PARAM: param, VALUE: val })
};
SPECS.pen_setPenColorParamTo = SPECS.pen_changePenColorParamBy = { COLOR_PARAM: M("pen_menu_colorParam", "colorParam"), VALUE: "n" };
// custom blocks: s.define("write %s at %n %n", ["text", "x", "y"], [...body], {warp: true});
//   pr.call("write %s at %n %n", "hello", 0, 0);  inside the definition, pr.arg("text")
const pr = {
  call: (proccode, ...args) => node("procedures_call", {}, {}, { proc: proccode, args }),
  arg: (name) => node("argument_reporter_string_number", {}, { VALUE: name }),
  bool: (name) => node("argument_reporter_boolean", {}, { VALUE: name })
};
// a variable or list as a value: v("score"), l("names")
const v = (name) => ({ varRef: name }), l = (name) => ({ listRef: name });
// any extension block, with its inputs and fields taken from the extension's own block list
function x(opcode, args = {}) {
  const ext = opcode.split("_")[0];
  const info = extensionInfo(ext);
  if (!info) throw new Error(`unknown extension in ${opcode}`);
  const b = info.blocks.find((bl) => typeof bl === "object" && `${ext}_${bl.opcode}` === opcode);
  if (!b) throw new Error(`no block ${opcode}`);
  const spec = {};
  for (const [k, a] of Object.entries(b.arguments || {})) {
    if (a.menu) {
      const m = info.menus[a.menu];
      spec[k] = (m && m.acceptReporters === false) ? { fieldMenu: true } : M(`${ext}_menu_${a.menu}`, a.menu);
    } else spec[k] = a.type === "Boolean" ? "b" : a.type === "number" ? "n" : "t";
  }
  SPECS[opcode] = spec;
  const fields = {}, inputs = {};
  for (const [k, val] of Object.entries(args)) (spec[k] && spec[k].fieldMenu ? fields : inputs)[k] = val;
  return node(opcode, inputs, fields, { ext });
}

// ---- assets ----
function svgCostume(name, svg, cx, cy) {
  const data = Buffer.from(svg);
  const m = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)/.exec(svg);
  return { name, data, dataFormat: "svg", rotationCenterX: cx !== undefined ? cx : (m ? +m[1] / 2 : 0), rotationCenterY: cy !== undefined ? cy : (m ? +m[2] / 2 : 0) };
}
// a short sound made from tones: [[frequency Hz, seconds, volume 0-1, "square"|"sine"|"noise"], ...]
function tones(name, parts, rate = 22050) {
  const samples = [];
  for (const [f, secs, vol = 0.5, wave = "square", slideTo] of parts) {
    const n = Math.floor(secs * rate);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const fr = slideTo ? f + (slideTo - f) * (i / n) : f;
      ph += fr / rate;
      const env = Math.min(1, i / 200, (n - i) / 400);
      let s = wave === "sine" ? Math.sin(2 * Math.PI * ph) : wave === "noise" ? Math.random() * 2 - 1 : (ph % 1 < 0.5 ? 1 : -1);
      samples.push(Math.round(s * vol * env * 32767 * 0.6));
    }
  }
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write("RIFF", 0); data.writeUInt32LE(36 + samples.length * 2, 4); data.write("WAVE", 8); data.write("fmt ", 12);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write("data", 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => data.writeInt16LE(Math.max(-32768, Math.min(32767, s)), 44 + i * 2));
  return { name, data, dataFormat: "wav", rate, sampleCount: samples.length };
}

// ---- project ----
class Target {
  constructor(project, name, isStage, opts) {
    Object.assign(this, { project, name, isStage, opts, variables: {}, lists: {}, blocks: {}, costumes: [], sounds: [], scripts: 0 });
    (opts.costumes || []).forEach((c) => this.costumes.push(c));
    (opts.sounds || []).forEach((s) => this.sounds.push(s));
    for (const [k, val] of Object.entries(opts.vars || {})) this.variables[k] = { id: project.id("v"), value: val };
    for (const [k, val] of Object.entries(opts.lists || {})) this.lists[k] = { id: project.id("l"), value: val };
  }
  define(proccode, names = [], body = [], opts = {}) {
    const p = this.project, ids = names.map(() => p.id("a"));
    const kinds = (proccode.match(/%[snb]/g) || []).map((k) => k[1]);
    if (kinds.length !== names.length) throw new Error(`${proccode}: ${kinds.length} inputs but ${names.length} names`);
    this.procs = this.procs || {};
    this.procs[proccode] = { ids, names, kinds, warp: !!opts.warp };
    const defId = p.id(), protoId = p.id();
    const proto = { opcode: "procedures_prototype", next: null, parent: defId, inputs: {}, fields: {}, shadow: true, topLevel: false,
      mutation: { tagName: "mutation", children: [], proccode, argumentids: JSON.stringify(ids), argumentnames: JSON.stringify(names),
        argumentdefaults: JSON.stringify(kinds.map((k) => (k === "b" ? "false" : ""))), warp: String(!!opts.warp) } };
    this.blocks[protoId] = proto;
    ids.forEach((aid, i) => {
      const sid = p.id();
      this.blocks[sid] = { opcode: kinds[i] === "b" ? "argument_reporter_boolean" : "argument_reporter_string_number", next: null, parent: protoId,
        inputs: {}, fields: { VALUE: [names[i], null] }, shadow: true, topLevel: false };
      proto.inputs[aid] = [1, sid];
    });
    this.blocks[defId] = { opcode: "procedures_definition", next: null, parent: null, inputs: { custom_block: [1, protoId] }, fields: {}, shadow: false,
      topLevel: true, x: (this.scripts % 3) * 420, y: Math.floor(this.scripts / 3) * 600 };
    this.scripts++;
    const first = p.stack(body, this, defId);
    if (first) { this.blocks[defId].next = first; }
    return this;
  }
  script(hat, body = [], pos) {
    const ids = this.project.stack([hat, ...body], this, null, true);
    const top = this.blocks[ids];
    top.topLevel = true; top.x = pos ? pos[0] : (this.scripts % 3) * 420; top.y = pos ? pos[1] : Math.floor(this.scripts / 3) * 600;
    this.scripts++;
    return this;
  }
}
class Project {
  constructor() { this.n = 0; this.targets = []; this.broadcasts = {}; this.exts = new Set(); this.monitors = []; }
  id(p = "b") { return p + (++this.n).toString(36); }
  stage(opts = {}) { const t = new Target(this, "Stage", true, opts); this.targets.unshift(t); this._stage = t; return t; }
  sprite(name, opts = {}) { const t = new Target(this, name, false, opts); this.targets.push(t); return t; }
  findVar(target, name, kind) {
    const key = kind === "list" ? "lists" : "variables";
    const hit = target[key][name] ? target : (this._stage[key][name] ? this._stage : null);
    if (!hit) throw new Error(`${target.name}: no ${kind} called "${name}" (add it to the sprite or stage)`);
    return hit[key][name].id;
  }
  broadcastId(name) { return this.broadcasts[name] || (this.broadcasts[name] = this.id("m")); }
  // a list of nodes into linked blocks; returns the first block's id
  stack(nodes, target, parent) {
    let first = null, prev = null;
    for (const nd of nodes.flat(Infinity).filter(Boolean)) {   // lists inside lists are flattened
      const id = this.block(nd, target, parent, false);
      if (prev) { target.blocks[prev].next = id; target.blocks[id].parent = prev; } else { first = id; target.blocks[id].parent = parent; }
      prev = id;
    }
    return first;
  }
  block(nd, target, parent, shadow) {
    if (nd.ext) this.exts.add(nd.ext);
    if (nd.op.startsWith("pen_") || nd.op.startsWith("music_")) this.exts.add(nd.op.split("_")[0]);
    const id = this.id();
    const b = { opcode: nd.op, next: null, parent, inputs: {}, fields: {}, shadow, topLevel: false };
    target.blocks[id] = b;
    if (nd.mutation) b.mutation = nd.mutation;
    if (nd.op === "procedures_call") {
      const pdef = (target.procs || {})[nd.proc];
      if (!pdef) throw new Error(`${target.name}: custom block "${nd.proc}" used before it's defined`);
      b.mutation = { tagName: "mutation", children: [], proccode: nd.proc, argumentids: JSON.stringify(pdef.ids), warp: String(pdef.warp) };
      pdef.ids.forEach((aid, i) => {
        const val = nd.args[i];
        if (val === undefined) return;
        if (pdef.kinds[i] === "b") { b.inputs[aid] = [2, this.block(val, target, id, false)]; return; }
        b.inputs[aid] = (val && typeof val === "object") ? [3, this.reporter(val, target, id), [10, ""]] : [1, [10, String(val)]];
      });
      return id;
    }
    const spec = SPECS[nd.op] || {};
    for (const [k, f] of Object.entries(nd.fields)) {
      if (f && f.variable) b.fields[k] = [f.variable, this.findVar(target, f.variable, "var")];
      else if (f && f.list) b.fields[k] = [f.list, this.findVar(target, f.list, "list")];
      else if (f && f.broadcast) b.fields[k] = [f.broadcast, this.broadcastId(f.broadcast)];
      else b.fields[k] = [String(f), null];
    }
    for (const [k, val] of Object.entries(nd.inputs)) {
      const kind = spec[k] || "t";
      if (kind === "s") { const sub = this.stack(val, target, id); if (sub) b.inputs[k] = [2, sub]; continue; }
      if (val && val.broadcast) { b.inputs[k] = [1, [11, val.broadcast, this.broadcastId(val.broadcast)]]; continue; }
      if (kind === "b") { b.inputs[k] = [2, this.block(val, target, id, false)]; continue; }
      if (kind.menu) {
        const sid = this.id();
        const isNode = val && typeof val === "object" && (val.op || val.varRef || val.listRef);
        target.blocks[sid] = { opcode: kind.menu, next: null, parent: id, inputs: {}, fields: { [kind.field]: [isNode ? "" : String(val), null] }, shadow: true, topLevel: false };
        if (isNode) b.inputs[k] = [3, this.reporter(val, target, id), sid]; else b.inputs[k] = [1, sid];
        continue;
      }
      const empty = [SH[kind] || 10, ""];
      if (val && typeof val === "object") b.inputs[k] = [3, this.reporter(val, target, id), empty];
      else b.inputs[k] = [1, [SH[kind] || 10, String(val)]];
    }
    return id;
  }
  reporter(val, target, parent) {
    if (val.varRef) return [12, val.varRef, this.findVar(target, val.varRef, "var")];
    if (val.listRef) return [13, val.listRef, this.findVar(target, val.listRef, "list")];
    return this.block(val, target, parent, false);
  }
  // a big readout of a variable on the stage
  monitor(name, x = 5, y = 5, mode = "large", target = null) {
    this.monitors.push({ name, x, y, mode, target });
  }
  toJSON() {
    let layer = 0;
    const targets = this.targets.map((t) => {
      const variables = {}, lists = {};
      for (const [k, val] of Object.entries(t.variables)) variables[val.id] = [k, val.value];
      for (const [k, val] of Object.entries(t.lists)) lists[val.id] = [k, val.value];
      const asset = (a) => { const id = md5(a.data); return { assetId: id, md5ext: `${id}.${a.dataFormat}` }; };
      const out = {
        isStage: t.isStage, name: t.name, variables, lists, broadcasts: {}, blocks: t.blocks, comments: {},
        currentCostume: 0,
        costumes: t.costumes.map((c) => ({ name: c.name, bitmapResolution: 1, dataFormat: c.dataFormat, ...asset(c), rotationCenterX: c.rotationCenterX, rotationCenterY: c.rotationCenterY })),
        sounds: t.sounds.map((s) => ({ name: s.name, ...asset(s), dataFormat: "wav", format: "", rate: s.rate, sampleCount: s.sampleCount })),
        volume: 100, layerOrder: layer++
      };
      if (t.isStage) {
        Object.assign(out, { tempo: 60, videoTransparency: 50, videoState: "on", textToSpeechLanguage: null });
        for (const [k, val] of Object.entries(this.broadcasts)) out.broadcasts[val] = k;
      } else {
        const o = t.opts;
        Object.assign(out, { visible: o.visible !== false, x: o.x || 0, y: o.y || 0, size: o.size || 100, direction: o.direction || 90, draggable: false, rotationStyle: o.rotationStyle || "all around" });
      }
      return out;
    });
    const monitors = this.monitors.map((m) => {
      const t = m.target ? this.targets.find((tt) => tt.name === m.target) : this._stage;
      const vr = t.variables[m.name];
      return { id: vr.id, mode: m.mode, opcode: "data_variable", params: { VARIABLE: m.name }, spriteName: t.isStage ? null : t.name,
        value: vr.value, width: 0, height: 0, x: m.x, y: m.y, visible: true, sliderMin: 0, sliderMax: 100, isDiscrete: true };
    });
    const extensions = [...this.exts];
    const extensionURLs = {};
    extensions.forEach((e) => { if (SK_URLS[e]) extensionURLs[e] = SK_URLS[e]; });
    const json = { targets, monitors, extensions, meta: { semver: "3.0.0", vm: "0.2.0", agent: "SK VM (SK Code)" } };
    if (Object.keys(extensionURLs).length) json.extensionURLs = extensionURLs;
    return json;
  }
  // .sb3 only if every extension is one of Scratch's own; otherwise .skc
  get fileType() { return [...this.exts].every((e) => SCRATCH_EXTS.has(e)) ? "sb3" : "skc"; }
  async save(file) {
    const zip = new JSZip();
    zip.file("project.json", JSON.stringify(this.toJSON()));
    for (const t of this.targets) for (const a of [...t.costumes, ...t.sounds]) zip.file(`${md5(a.data)}.${a.dataFormat}`, a.data);
    const buf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    const ext = path.extname(file).slice(1);
    if (ext === "sb3" && this.fileType === "skc") throw new Error(`${file}: uses SK/TurboWarp extensions (${[...this.exts]}), so it must be .skc`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, buf);
    return buf;
  }
}
module.exports = { Project, mo, lo, so, ev, ctl, se, op, da, pen, pr, v, l, x, svgCostume, tones, node, def, M, SPECS };
