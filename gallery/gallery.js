/* SK Gallery: shared bits for the gallery pages (sign-in, the server, little helpers).
   The games live on our own server (HEH-Live): https://auth.chausima.com/sk-gallery/
   Original code for SK Code (Chausima Systems, HWL Systems). */
(function () {
  "use strict";
  var API = "https://auth.chausima.com/sk-gallery";
  var SUPABASE_URL = "https://hehs-live.duckdns.org";
  var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzkyODMyMjkwLCJleHAiOjIxMDgxOTIyOTB9.7gFhQa5RBwVtiOPLO7Qf2-aVEbkd5xgpLiN1J06Gybo";
  var EDITOR = "https://games.civilinitiatives.org/editor/";
  var sb = null;
  try {
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true,
      storage: (window.HEHAuth && window.HEHAuth.storage) || undefined } });
  } catch (e) { /* no sign-in library: browsing still works */ }

  function token() {
    if (!sb) return Promise.resolve(null);
    return sb.auth.getSession().then(function (r) { return r.data && r.data.session ? r.data.session.access_token : null; }, function () { return null; });
  }
  function call(method, path, body, headers) {
    return token().then(function (t) {
      var h = Object.assign({}, headers || {});
      if (t) h.Authorization = "Bearer " + t;
      return fetch(API + path, { method: method, headers: h, body: body });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.error || "The gallery didn't answer (" + r.status + "). Try again in a minute.");
        return j;
      });
    }, function (e) { if (e instanceof TypeError) throw new Error("Couldn't reach the gallery. Check your connection."); throw e; });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function ago(t) {
    var s = Date.now() / 1000 - t;
    return s < 90 ? "just now" : s < 5400 ? Math.round(s / 60) + " min ago" : s < 129600 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago";
  }
  function fileURL(g) { return API + g.file.replace(/^\/sk-gallery/, ""); }
  function editURL(g) { return EDITOR + "?project_url=" + encodeURIComponent(fileURL(g)); }
  function playerURL(g) { return EDITOR + "embed.html?autoplay&project_url=" + encodeURIComponent(fileURL(g)); }
  function download(g) {
    return fetch(fileURL(g)).then(function (r) { return r.blob(); }).then(function (b) {
      var a = document.createElement("a"), u = URL.createObjectURL(b);
      a.href = u; a.download = (g.title.replace(/[\\/:*?"<>|]+/g, "").trim() || "game") + "." + g.type;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 2000);
    });
  }
  function signedIn() { return token().then(function (t) { return !!t; }); }

  window.SKG = { API: API, EDITOR: EDITOR, sb: sb, call: call, el: el, size: size, ago: ago, fileURL: fileURL, editURL: editURL,
    playerURL: playerURL, download: download, signedIn: signedIn, token: token };
})();
