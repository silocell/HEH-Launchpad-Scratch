/* SK Gallery: makes a project smaller before it's posted, without changing how it plays.
   - sounds saved as plain (PCM) WAV become MP3 (often 5-10 times smaller); Scratch-recorded ADPCM sounds,
     already small, are kept as they are
   - drawings (SVG) lose comments, editor notes and line-break padding
   - pictures and sounds that no sprite uses are dropped
   - everything is packed again at the tightest setting
   Needs JSZip, lamejs and SparkMD5 loaded first. Use:  SKShrink(arrayBuffer, onProgress) -> {data, before, after, notes}
   Original code for SK Code (Chausima Systems, HWL Systems). */
(function (root) {
  "use strict";
  var RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];

  // a plain PCM WAV (8 or 16 bit) -> {rate, channels, samples: Int16Array (mono)}, or null if it isn't one
  function readPCM(u8) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var tag = function (o) { return String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]); };
    if (u8.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
    var o = 12, fmt = null, data = null;
    while (o + 8 <= u8.length) {
      var id = tag(o), size = dv.getUint32(o + 4, true);
      if (id === "fmt ") fmt = { format: dv.getUint16(o + 8, true), channels: dv.getUint16(o + 10, true), rate: dv.getUint32(o + 12, true), bits: dv.getUint16(o + 22, true) };
      if (id === "data") { data = { start: o + 8, size: Math.min(size, u8.length - o - 8) }; break; }
      o += 8 + size + (size & 1);
    }
    if (!fmt || !data || fmt.format !== 1 || (fmt.bits !== 16 && fmt.bits !== 8) || RATES.indexOf(fmt.rate) < 0) return null;
    var bytes = fmt.bits / 8, frames = Math.floor(data.size / (bytes * fmt.channels)), out = new Int16Array(frames);
    for (var i = 0; i < frames; i++) {
      var sum = 0;
      for (var c = 0; c < fmt.channels; c++) {
        var p = data.start + (i * fmt.channels + c) * bytes;
        sum += bytes === 2 ? dv.getInt16(p, true) : (u8[p] - 128) << 8;
      }
      out[i] = Math.round(sum / fmt.channels);
    }
    return { rate: fmt.rate, samples: out };
  }

  function toMP3(pcm) {
    var kbps = pcm.rate <= 24000 ? 48 : 80;
    var enc = new root.lamejs.Mp3Encoder(1, pcm.rate, kbps), parts = [], step = 1152;
    for (var i = 0; i < pcm.samples.length; i += step) {
      var b = enc.encodeBuffer(pcm.samples.subarray(i, i + step));
      if (b.length) parts.push(new Uint8Array(b));
    }
    var end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
    var n = 0; parts.forEach(function (p) { n += p.length; });
    var all = new Uint8Array(n), at = 0;
    parts.forEach(function (p) { all.set(p, at); at += p.length; });
    return all;
  }

  function tidySVG(text) {
    return text.replace(/<!--[\s\S]*?-->/g, "").replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
      .replace(/<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/gi, "")
      .replace(/>\s*\n\s*</g, "><").trim();
  }

  var md5 = function (u8) { return root.SparkMD5.ArrayBuffer.hash(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength)); };

  root.SKShrink = async function (buf, progress) {
    progress = progress || function () {};
    var zip = await root.JSZip.loadAsync(buf);
    var pj = zip.file("project.json");
    if (!pj) throw new Error("That isn't an SK Code or Scratch 3 project.");
    var project = JSON.parse(await pj.async("string"));
    var notes = [], renamed = {}, used = {};
    (project.targets || []).forEach(function (t) {
      (t.costumes || []).concat(t.sounds || []).forEach(function (a) { used[a.md5ext || (a.assetId + "." + a.dataFormat)] = a; });
    });
    var out = new root.JSZip(), names = Object.keys(used), done = 0, dropped = 0;
    zip.forEach(function (path) { if (path !== "project.json" && !used[path]) dropped++; });
    if (dropped) notes.push(dropped + " unused picture" + (dropped > 1 ? "s/sounds" : "/sound") + " left out");
    var mp3s = 0, svgs = 0;
    for (var i = 0; i < names.length; i++) {
      var name = names[i], f = zip.file(name);
      progress("Shrinking " + (i + 1) + " of " + names.length);
      if (!f) continue;
      var data = await f.async("uint8array"), ext = name.split(".").pop().toLowerCase(), newExt = ext;
      if (ext === "wav" && data.length > 30000) {
        var pcm = readPCM(data);
        if (pcm) {
          var mp3 = toMP3(pcm);
          if (mp3.length < data.length * 0.8) { data = mp3; newExt = "mp3"; mp3s++; }
        }
      } else if (ext === "svg") {
        var text = new TextDecoder().decode(data), tidy = tidySVG(text);
        if (tidy.length < text.length) { data = new TextEncoder().encode(tidy); svgs++; }
      }
      var id = md5(data), fresh = id + "." + newExt;
      renamed[name] = { assetId: id, md5ext: fresh, dataFormat: newExt };
      out.file(fresh, data);
      done++;
    }
    if (mp3s) notes.push(mp3s + " sound" + (mp3s > 1 ? "s" : "") + " made into MP3");
    if (svgs) notes.push(svgs + " drawing" + (svgs > 1 ? "s" : "") + " tidied");
    (project.targets || []).forEach(function (t) {
      (t.costumes || []).concat(t.sounds || []).forEach(function (a) {
        var r = renamed[a.md5ext || (a.assetId + "." + a.dataFormat)];
        if (r) { a.assetId = r.assetId; a.md5ext = r.md5ext; a.dataFormat = r.dataFormat; }
      });
    });
    out.file("project.json", JSON.stringify(project));
    progress("Packing");
    var result = await out.generateAsync({ type: "uint8array", compression: "DEFLATE", compressionOptions: { level: 9 } });
    if (result.length >= buf.byteLength) {
      return { data: new Uint8Array(buf), before: buf.byteLength, after: buf.byteLength, notes: ["already as small as it gets"] };
    }
    return { data: result, before: buf.byteLength, after: result.length, notes: notes };
  };
})(typeof window !== "undefined" ? window : globalThis);
