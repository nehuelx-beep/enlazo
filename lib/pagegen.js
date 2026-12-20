(function () {
  "use strict";

  // Lógica compartida: la usan el editor (main.js) y el visor de enlaces (view.js).
  var B = window.__BRAND__ || {};
  var L = B.limits || { links: 20, socials: 8, name: 60, bio: 200, label: 60, url: 500 };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------------------------------------------------------
     Utilidades de dominio
     --------------------------------------------------------- */
  function themeById(id) { return (B.themes || []).filter(function (t) { return t.id === id; })[0]; }
  function networkById(id) { return (B.networks || []).filter(function (n) { return n.id === id; })[0]; }

  function sanitizeUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u) && !/^https?:\/\//i.test(u)) return "";   // javascript:, data:, etc.
    if (/^[^\s\/@]+@[^\s\/@]+\.[^\s\/@]+$/.test(u)) return "mailto:" + u;
    if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
    try { return new URL(u).href; } catch (e) { return ""; }
  }

  function resolveSocial(net, value) {
    var n = networkById(net) || networkById("web");
    var v = String(value || "").trim();
    if (!v) return "";
    if (n.kind === "email") return /^mailto:/i.test(v) ? v : "mailto:" + v;
    if (n.kind === "phone") { var d = v.replace(/\D/g, ""); return d ? "https://wa.me/" + d : ""; }
    if (n.kind === "url" || /^https?:\/\//i.test(v)) return sanitizeUrl(v);
    var handle = v.replace(/^@+/, "").replace(/^\/+/, "");
    return handle ? n.base + encodeURIComponent(handle) : "";
  }

  function readableOn(hex) {
    var h = hex.replace("#", "");
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    var lin = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    var lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    return lum > 0.4 ? "#111111" : "#FFFFFF";
  }

  function iconSvg(name) {
    var d = (B.icons || {})[name] || (B.icons || {}).link || "";
    return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "·";
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }

  /* ---------------------------------------------------------
     Generador de la página final (archivo autónomo, sin JS)
     --------------------------------------------------------- */
  function buildPage(s) {
    var t = themeById(s.theme) || B.themes[0];
    var accent = /^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : t.accent;
    var onAccent = readableOn(accent);
    var radius = s.shape === "square" ? "6px" : s.shape === "round" ? "16px" : "999px";

    var btn;
    if (s.style === "outline") {
      btn = "background:transparent;color:var(--text);border:2px solid var(--accent);";
    } else if (s.style === "soft") {
      btn = "background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--text);border:2px solid transparent;";
    } else {
      btn = "background:var(--accent);color:" + onAccent + ";border:2px solid var(--accent);";
    }

    var name = (s.name || "").trim();
    var bio = (s.bio || "").trim();

    var photo = s.avatar && String(s.avatar).indexOf("data:image/") === 0 ? s.avatar : safeImageUrl(s.avatarUrl);
    var avatar = photo
      ? '<img class="av" src="' + escHTML(photo) + '" alt="' + escHTML(name ? "Foto de " + name : "Foto de perfil") + '" width="96" height="96" referrerpolicy="no-referrer">'
      : '<div class="av ini" aria-hidden="true">' + escHTML(initials(name)) + "</div>";

    var socials = (s.socials || []).map(function (n) {
      var href = resolveSocial(n.net, n.value);
      if (!href) return "";
      var def = networkById(n.net) || networkById("web");
      return '<a class="so" href="' + escHTML(href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escHTML(def.label) + '">' + iconSvg(def.icon) + "</a>";
    }).join("");

    var links = (s.links || []).map(function (l) {
      var href = sanitizeUrl(l.url);
      var label = String(l.label || "").trim();
      if (!href || !label) return "";
      return '<li><a class="lk" href="' + escHTML(href) + '" target="_blank" rel="noopener noreferrer">' + escHTML(label) + "</a></li>";
    }).join("");

    var css =
      ":root{--bg:" + t.bg + ";--text:" + t.text + ";--muted:" + t.muted + ";--accent:" + accent + ";}" +
      "*{box-sizing:border-box;margin:0}" +
      "html{-webkit-text-size-adjust:100%}" +
      "body{min-height:100vh;background:var(--bg);background-attachment:fixed;color:var(--text);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.5;display:flex;justify-content:center;padding:40px 18px 32px}" +
      "main{width:100%;max-width:480px;text-align:center}" +
      ".av{width:96px;height:96px;border-radius:50%;object-fit:cover;margin:0 auto 14px;display:block;box-shadow:0 0 0 3px var(--accent)}" +
      ".ini{display:grid;place-items:center;background:var(--accent);color:" + onAccent + ";font-size:34px;font-weight:700}" +
      "h1{font-size:1.5rem;line-height:1.2;overflow-wrap:anywhere}" +
      ".bio{margin-top:6px;color:var(--muted);overflow-wrap:anywhere}" +
      ".socials{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:18px 0 6px}" +
      ".so{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:var(--text);border:1.5px solid color-mix(in srgb,var(--text) 25%,transparent);text-decoration:none}" +
      ".so:hover{border-color:var(--accent);color:var(--accent)}" +
      "ul{list-style:none;padding:0;margin:20px 0 0;display:grid;gap:12px}" +
      ".lk{display:block;padding:15px 20px;border-radius:" + radius + ";font-weight:600;text-decoration:none;overflow-wrap:anywhere;transition:transform .15s,filter .15s;" + btn + "}" +
      ".lk:hover{transform:translateY(-2px);filter:brightness(1.06)}" +
      ".lk:focus-visible,.so:focus-visible{outline:3px solid var(--text);outline-offset:3px}" +
      "footer{margin-top:34px;font-size:.78rem;color:var(--muted)}" +
      "footer a{color:inherit}" +
      "@media (prefers-reduced-motion:reduce){.lk{transition:none}}";

    var title = name || "Mis enlaces";
    var desc = bio || "Todos mis enlaces en un solo sitio.";

    return "<!doctype html>\n" +
      '<html lang="es">\n<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      "<title>" + escHTML(title) + "</title>\n" +
      '<meta name="description" content="' + escHTML(desc) + '">\n' +
      '<meta property="og:title" content="' + escHTML(title) + '">\n' +
      '<meta property="og:description" content="' + escHTML(desc) + '">\n' +
      '<meta name="theme-color" content="' + escHTML(/^#/.test(t.bg) ? t.bg : accent) + '">\n' +
      "<style>" + css + "</style>\n" +
      "</head>\n<body>\n<main>\n" +
      "<header>" + avatar +
      (name ? "<h1>" + escHTML(name) + "</h1>" : "") +
      (bio ? '<p class="bio">' + escHTML(bio) + "</p>" : "") +
      "</header>\n" +
      (socials ? '<nav class="socials" aria-label="Redes">' + socials + "</nav>\n" : "") +
      (links ? "<ul>" + links + "</ul>\n" : "") +
      (s.credit ? '<footer>Hecha con Enlazo</footer>\n' : "") +
      "</main>\n</body>\n</html>\n";
  }


  /* ---------------------------------------------------------
     Enlace compartible: los datos viajan dentro de la dirección (#...)
     --------------------------------------------------------- */
  function safeImageUrl(u) {
    u = String(u || "").trim();
    if (!/^https?:\/\//i.test(u)) return "";
    try { return new URL(u).href; } catch (e) { return ""; }
  }

  // Valida y recorta cualquier dato externo (la dirección es entrada no fiable).
  function normalize(raw) {
    raw = raw && typeof raw === "object" ? raw : {};
    var str = function (v, n) { return String(v == null ? "" : v).slice(0, n); };
    var arr = function (v, n) { return Array.isArray(v) ? v.slice(0, n) : []; };
    var t = themeById(raw.theme) || B.themes[0];
    return {
      name: str(raw.name, L.name),
      bio: str(raw.bio, L.bio),
      avatar: "",
      avatarUrl: safeImageUrl(str(raw.avatarUrl, L.url)),
      theme: t.id,
      accent: /^#[0-9a-f]{6}$/i.test(raw.accent) ? raw.accent : t.accent,
      shape: ["pill", "round", "square"].indexOf(raw.shape) > -1 ? raw.shape : "pill",
      style: ["fill", "outline", "soft"].indexOf(raw.style) > -1 ? raw.style : "fill",
      credit: !!raw.credit,
      links: arr(raw.links, L.links).map(function (l) {
        l = l || {};
        return { label: str(l.label, L.label), url: str(l.url, L.url) };
      }),
      socials: arr(raw.socials, L.socials).map(function (n) {
        n = n || {};
        return { net: networkById(n.net) ? n.net : "web", value: str(n.value, L.url) };
      })
    };
  }

  function pack(s) {
    var n = normalize(s);
    var o = { n: n.name, b: n.bio, a: n.avatarUrl, t: n.theme, c: n.accent, y: n.style, r: n.shape, k: n.credit ? 1 : 0,
      l: n.links.map(function (l) { return [l.label, l.url]; }),
      o: n.socials.map(function (x) { return [x.net, x.value]; }) };
    return JSON.stringify(o);
  }

  function unpack(json) {
    var o = JSON.parse(json);
    return normalize({
      name: o.n, bio: o.b, avatarUrl: o.a, theme: o.t, accent: o.c, style: o.y, shape: o.r, credit: !!o.k,
      links: (o.l || []).map(function (x) { return { label: x && x[0], url: x && x[1] }; }),
      socials: (o.o || []).map(function (x) { return { net: x && x[0], value: x && x[1] }; })
    });
  }

  function bytesToB64url(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64urlToBytes(str) {
    var b = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    var bin = atob(b), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function streamBytes(bytes, stream) {
    var w = stream.writable.getWriter();
    w.write(bytes); w.close();
    return new Response(stream.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  // "z" = comprimido (deflate), "j" = sin comprimir (navegadores antiguos)
  function encode(s) {
    var bytes = new TextEncoder().encode(pack(s));
    if (typeof CompressionStream === "function") {
      return streamBytes(bytes, new CompressionStream("deflate-raw")).then(function (z) { return "z" + bytesToB64url(z); });
    }
    return Promise.resolve("j" + bytesToB64url(bytes));
  }

  function decode(code) {
    code = String(code || "").replace(/^#/, "");
    if (!code || code.length > 20000) return Promise.reject(new Error("vacío"));
    var kind = code.charAt(0), bytes;
    try { bytes = b64urlToBytes(code.slice(1)); } catch (e) { return Promise.reject(e); }
    var done = function (u8) { return unpack(new TextDecoder().decode(u8)); };
    if (kind === "j") return Promise.resolve().then(function () { return done(bytes); });
    if (kind === "z" && typeof DecompressionStream === "function") {
      return streamBytes(bytes, new DecompressionStream("deflate-raw")).then(done);
    }
    return Promise.reject(new Error("formato"));
  }

  window.EnlazoGen = {
    themeById: themeById, networkById: networkById, sanitizeUrl: sanitizeUrl, resolveSocial: resolveSocial,
    buildPage: buildPage, initials: initials, safeImageUrl: safeImageUrl, normalize: normalize,
    encode: encode, decode: decode
  };
})();
