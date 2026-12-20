(function () {
  "use strict";

  var B = window.__BRAND__ || {};
  var L = B.limits || { links: 20, socials: 8, name: 60, bio: 200, label: 60, url: 500 };
  var KEY = "enlazo:v1";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); } }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var G = window.EnlazoGen;
  var themeById = G.themeById, networkById = G.networkById, buildPage = G.buildPage, initials = G.initials;

  var state = null;
  var el = {};

  /* ---------------------------------------------------------
     Datos: carga / guardado
     --------------------------------------------------------- */
  function withIds(arr) {
    return (arr || []).map(function (x) { var c = clone(x); c.id = uid(); return c; });
  }

  function freshState() {
    var d = clone(B.defaults);
    d.links = withIds(d.links);
    d.socials = withIds(d.socials);
    return d;
  }

  function loadState() {
    var base = freshState();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var s = JSON.parse(raw);
      if (!s || typeof s !== "object") return base;
      var out = {
        name: String(s.name == null ? "" : s.name).slice(0, L.name),
        bio: String(s.bio == null ? "" : s.bio).slice(0, L.bio),
        avatar: typeof s.avatar === "string" && s.avatar.indexOf("data:image/") === 0 ? s.avatar : "",
        avatarUrl: G.safeImageUrl(String(s.avatarUrl || "").slice(0, L.url)),
        theme: themeById(s.theme) ? s.theme : base.theme,
        accent: /^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : base.accent,
        shape: ["pill", "round", "square"].indexOf(s.shape) > -1 ? s.shape : "pill",
        style: ["fill", "outline", "soft"].indexOf(s.style) > -1 ? s.style : "fill",
        credit: !!s.credit,
        links: [],
        socials: []
      };
      (Array.isArray(s.links) ? s.links : []).slice(0, L.links).forEach(function (l) {
        out.links.push({ id: uid(), label: String(l.label || "").slice(0, L.label), url: String(l.url || "").slice(0, L.url) });
      });
      (Array.isArray(s.socials) ? s.socials : []).slice(0, L.socials).forEach(function (n) {
        out.socials.push({ id: uid(), net: networkById(n.net) ? n.net : "web", value: String(n.value || "").slice(0, L.url) });
      });
      return out;
    } catch (e) {
      return base;
    }
  }

  var saveTimer = 0;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { setStatus("error", "No he podido guardar en este navegador. Descarga el archivo para no perder tus cambios."); }
    }, 300);
  }

  /* ---------------------------------------------------------
     Estado visual: avisos y vista previa
     --------------------------------------------------------- */
  var statusTimer = 0;
  function setStatus(kind, msg) {
    el.tool.setAttribute("data-state", kind);
    el.status.textContent = msg || "";
    clearTimeout(statusTimer);
    if (msg) {
      statusTimer = setTimeout(function () {
        el.tool.setAttribute("data-state", "idle");
        el.status.textContent = "";
      }, 4500);
    }
  }

  var previewTimer = 0;
  function updatePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () { el.preview.srcdoc = buildPage(state); }, 120);
  }

  function changed() {
    scheduleSave();
    updatePreview();
    if (!el.share.hidden) {
      el.share.classList.add("stale");
      el.shareNote.textContent = "Has cambiado algo después de crear este enlace. Pulsa “Crear mi enlace” otra vez para tener la versión nueva.";
    }
  }

  /* ---------------------------------------------------------
     Editor: montaje
     --------------------------------------------------------- */
  function mountThemes() {
    if (el.themes.children.length) return;
    el.themes.innerHTML = (B.themes || []).map(function (t) {
      return '<div class="theme">' +
        '<input type="radio" name="theme" id="th-' + t.id + '" value="' + t.id + '">' +
        '<label for="th-' + t.id + '"><span class="sw" style="background:' + t.swatch + '"></span>' + escHTML(t.label) + "</label>" +
        "</div>";
    }).join("");
  }

  function linkRow(l, i, total) {
    return '<li class="row" data-id="' + l.id + '">' +
      '<div class="row-fields">' +
      '<input type="text" data-field="label" maxlength="' + L.label + '" placeholder="Texto del botón" aria-label="Texto del botón ' + (i + 1) + '" value="' + escHTML(l.label) + '">' +
      '<input type="text" data-field="url" inputmode="url" maxlength="' + L.url + '" placeholder="https://tuweb.com" aria-label="Dirección del enlace ' + (i + 1) + '" value="' + escHTML(l.url) + '">' +
      "</div>" +
      '<div class="row-btns">' +
      '<button type="button" data-act="up" aria-label="Subir enlace ' + (i + 1) + '"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
      '<button type="button" data-act="down" aria-label="Bajar enlace ' + (i + 1) + '"' + (i === total - 1 ? " disabled" : "") + ">↓</button>" +
      '<button type="button" class="del" data-act="del" aria-label="Eliminar enlace ' + (i + 1) + '">✕</button>' +
      "</div></li>";
  }

  function socialRow(n, i) {
    var opts = (B.networks || []).map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === n.net ? " selected" : "") + ">" + escHTML(x.label) + "</option>";
    }).join("");
    var def = networkById(n.net) || networkById("web");
    return '<li class="row" data-id="' + n.id + '">' +
      '<div class="row-fields">' +
      '<select data-field="net" aria-label="Red ' + (i + 1) + '">' + opts + "</select>" +
      '<input type="text" data-field="value" maxlength="' + L.url + '" placeholder="' + escHTML(def.placeholder) + '" aria-label="Usuario o dirección de la red ' + (i + 1) + '" value="' + escHTML(n.value) + '">' +
      "</div>" +
      '<div class="row-btns">' +
      '<button type="button" class="del" data-act="del" aria-label="Eliminar red ' + (i + 1) + '">✕</button>' +
      "</div></li>";
  }

  function renderLists() {
    el.links.innerHTML = state.links.map(function (l, i) { return linkRow(l, i, state.links.length); }).join("");
    el.socials.innerHTML = state.socials.map(socialRow).join("");
    el.addLink.disabled = state.links.length >= L.links;
    el.addSocial.disabled = state.socials.length >= L.socials;
  }

  function renderFields() {
    el.name.value = state.name;
    el.avatarUrl.value = state.avatarUrl || "";
    el.bio.value = state.bio;
    el.bioCount.textContent = state.bio.length + "/" + L.bio;
    el.accent.value = state.accent;
    el.style.value = state.style;
    el.shape.value = state.shape;
    el.credit.checked = !!state.credit;
    $$('input[name="theme"]', el.themes).forEach(function (r) { r.checked = r.value === state.theme; });
    renderAvatar();
  }

  function renderAvatar() {
    if (state.avatar) {
      el.avatarBox.style.backgroundImage = "url(" + state.avatar + ")";
      el.avatarBox.textContent = "";
      el.avatarRemove.hidden = false;
    } else {
      el.avatarBox.style.backgroundImage = "";
      el.avatarBox.textContent = initials(state.name);
      el.avatarRemove.hidden = true;
    }
  }

  /* ---------------------------------------------------------
     Editor: eventos
     --------------------------------------------------------- */
  function findItem(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return -1;
  }

  function onListInput(listName, e) {
    var row = e.target.closest(".row");
    var field = e.target.getAttribute("data-field");
    if (!row || !field) return;
    var idx = findItem(state[listName], row.getAttribute("data-id"));
    if (idx < 0) return;
    state[listName][idx][field] = e.target.value;
    if (listName === "socials" && field === "net") {
      var def = networkById(e.target.value);
      var inp = $('[data-field="value"]', row);
      if (def && inp) inp.placeholder = def.placeholder;
    }
    changed();
  }

  function onListClick(listName, e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    var row = b.closest(".row");
    var list = state[listName];
    var idx = findItem(list, row.getAttribute("data-id"));
    if (idx < 0) return;
    var act = b.getAttribute("data-act");
    if (act === "del") list.splice(idx, 1);
    else if (act === "up" && idx > 0) { var a = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = a; }
    else if (act === "down" && idx < list.length - 1) { var c = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = c; }
    renderLists();
    changed();
  }

  function processAvatar(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setStatus("error", "Usa una foto PNG, JPG o WebP.");
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      try {
        var size = 192;
        var cv = document.createElement("canvas");
        cv.width = size; cv.height = size;
        var ctx = cv.getContext("2d");
        var side = Math.min(img.naturalWidth, img.naturalHeight);
        var sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        state.avatar = cv.toDataURL("image/jpeg", 0.85);
        renderAvatar();
        changed();
        setStatus("done", "✓ Foto añadida");
      } catch (err) {
        setStatus("error", "No he podido leer esa foto. Prueba con otra.");
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      setStatus("error", "No he podido abrir esa imagen. Prueba con un JPG o PNG.");
    };
    img.src = url;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy")); }
      catch (e) { reject(e); }
      finally { document.body.removeChild(ta); }
    });
  }

  function bindEvents() {
    el.name.addEventListener("input", function () {
      state.name = el.name.value;
      if (!state.avatar) renderAvatar();
      changed();
    });
    el.bio.addEventListener("input", function () {
      state.bio = el.bio.value;
      el.bioCount.textContent = state.bio.length + "/" + L.bio;
      changed();
    });

    el.links.addEventListener("input", function (e) { onListInput("links", e); });
    el.links.addEventListener("change", function (e) { onListInput("links", e); });
    el.links.addEventListener("click", function (e) { onListClick("links", e); });
    el.socials.addEventListener("input", function (e) { onListInput("socials", e); });
    el.socials.addEventListener("change", function (e) { onListInput("socials", e); });
    el.socials.addEventListener("click", function (e) { onListClick("socials", e); });

    el.addLink.addEventListener("click", function () {
      if (state.links.length >= L.links) return;
      state.links.push({ id: uid(), label: "", url: "" });
      renderLists();
      var last = $$("#links-list .row").pop();
      if (last) { var f = $("input", last); if (f) f.focus(); }
      changed();
    });
    el.addSocial.addEventListener("click", function () {
      if (state.socials.length >= L.socials) return;
      state.socials.push({ id: uid(), net: "instagram", value: "" });
      renderLists();
      var last = $$("#socials-list .row").pop();
      if (last) { var f = $("input", last); if (f) f.focus(); }
      changed();
    });

    el.themes.addEventListener("change", function (e) {
      if (e.target.name !== "theme") return;
      state.theme = e.target.value;
      var t = themeById(state.theme);
      if (t) { state.accent = t.accent; el.accent.value = t.accent; }
      changed();
    });
    el.accent.addEventListener("input", function () { state.accent = el.accent.value; changed(); });
    el.style.addEventListener("change", function () { state.style = el.style.value; changed(); });
    el.shape.addEventListener("change", function () { state.shape = el.shape.value; changed(); });
    el.credit.addEventListener("change", function () { state.credit = el.credit.checked; changed(); });

    el.avatarInput.addEventListener("change", function () {
      processAvatar(el.avatarInput.files && el.avatarInput.files[0]);
      el.avatarInput.value = "";
    });
    el.avatarRemove.addEventListener("click", function () {
      state.avatar = "";
      renderAvatar();
      changed();
    });

    el.reset.addEventListener("click", function () {
      if (!window.confirm("¿Borrar todo lo que has escrito y empezar de cero?")) return;
      state = {
        name: "", bio: "", avatar: "", avatarUrl: "", theme: "claro", accent: themeById("claro").accent,
        shape: "pill", style: "fill", credit: false,
        links: [{ id: uid(), label: "", url: "" }],
        socials: []
      };
      renderFields();
      renderLists();
      changed();
      setStatus("done", "Listo, página en blanco.");
    });

    el.avatarUrl.addEventListener("input", function () {
      state.avatarUrl = el.avatarUrl.value.trim();
      changed();
    });

    el.btnLink.addEventListener("click", function () {
      var shareState = clone(state);
      shareState.avatar = "";
      shareState.avatarUrl = G.safeImageUrl(state.avatarUrl);
      el.btnLink.disabled = true;
      G.encode(shareState).then(function (code) {
        var base = new URL("p.html", location.href);
        var link = base.href + "#" + code;
        el.shareUrl.value = link;
        el.shareOpen.href = link;
        el.share.hidden = false;
        el.share.classList.remove("stale");
        var note = "Pégalo en la biografía de tus redes. Guarda este enlace: si cambias algo, tendrás que crear uno nuevo.";
        if (state.avatar && !shareState.avatarUrl) note += " Tu foto subida no va dentro del enlace; para que salga, pega la dirección de una imagen en el campo de foto.";
        if (link.length > 2000) note += " Ojo: es un enlace muy largo; algunas redes podrían cortarlo. Prueba con menos enlaces o textos más cortos.";
        el.shareNote.textContent = note;
        setStatus("done", "✓ Enlace creado");
        el.share.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }, function () {
        setStatus("error", "No he podido crear el enlace. Prueba a descargar el archivo.");
      }).then(function () { el.btnLink.disabled = false; });
    });

    el.shareCopy.addEventListener("click", function () {
      copyText(el.shareUrl.value).then(
        function () { setStatus("done", "✓ Enlace copiado"); },
        function () { el.shareUrl.focus(); el.shareUrl.select(); setStatus("error", "Cópialo a mano: ya lo he seleccionado."); }
      );
    });

    el.download.addEventListener("click", function () {
      var html = buildPage(state);
      var blob = new Blob([html], { type: "text/html;charset=utf-8" });
      var a = document.createElement("a");
      var href = URL.createObjectURL(blob);
      a.href = href;
      a.download = "index.html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
      setStatus("done", "✓ Descargado: index.html. Es tu propia copia; súbela a tu hosting si quieres alojarla tú.");
      document.dispatchEvent(new CustomEvent("enlazo:downloaded"));
    });

    el.copy.addEventListener("click", function () {
      copyText(buildPage(state)).then(
        function () { setStatus("done", "✓ Código copiado"); },
        function () { setStatus("error", "No he podido copiar. Usa el botón de descargar."); }
      );
    });

    $$("[data-view-btn]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-view-btn");
        el.tool.setAttribute("data-view", v);
        $$("[data-view-btn]").forEach(function (x) {
          x.setAttribute("aria-selected", x === b ? "true" : "false");
        });
        if (v === "preview") el.preview.srcdoc = buildPage(state);
      });
    });
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  function collect() {
    el.tool = $("#tool");
    el.status = $("#status");
    el.preview = $("#preview");
    el.name = $("#f-name");
    el.bio = $("#f-bio");
    el.bioCount = $("#bio-count");
    el.links = $("#links-list");
    el.socials = $("#socials-list");
    el.addLink = $("#add-link");
    el.addSocial = $("#add-social");
    el.themes = $("#themes");
    el.accent = $("#f-accent");
    el.style = $("#f-style");
    el.shape = $("#f-shape");
    el.credit = $("#f-credit");
    el.avatarBox = $("#avatar-box");
    el.avatarUrl = $("#f-avatar-url");
    el.btnLink = $("#btn-link");
    el.share = $("#share");
    el.shareUrl = $("#share-url");
    el.shareNote = $("#share-note");
    el.shareCopy = $("#share-copy");
    el.shareOpen = $("#share-open");
    el.avatarInput = $("#avatar-input");
    el.avatarRemove = $("#avatar-remove");
    el.reset = $("#btn-reset");
    el.download = $("#btn-download");
    el.copy = $("#btn-copy");
  }

  function boot() {
    var y = $("#year");
    if (y) y.textContent = new Date().getFullYear();
    if (!$("#tool") || !B.themes) return;

    collect();
    state = loadState();
    safe(mountThemes, "mountThemes");
    safe(renderFields, "renderFields");
    safe(renderLists, "renderLists");
    safe(bindEvents, "bindEvents");
    safe(function () { el.preview.srcdoc = buildPage(state); }, "preview");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
