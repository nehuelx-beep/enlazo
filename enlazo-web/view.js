(function () {
  "use strict";

  // Visor: lee la página codificada en la dirección (#...) y la dibuja.
  function showError(msg) {
    var box = document.getElementById("view-msg");
    if (box) box.textContent = msg;
    var wrap = document.getElementById("view-error");
    if (wrap) wrap.hidden = false;
  }

  function boot() {
    var G = window.EnlazoGen;
    if (!G || !location.hash || location.hash.length < 3) {
      showError("Este enlace no tiene ninguna página dentro. Puede que se haya cortado al copiarlo.");
      return;
    }
    G.decode(location.hash).then(function (state) {
      var html = G.buildPage(state);
      document.open();
      document.write(html);
      document.close();
    }, function () {
      showError("No he podido abrir esta página. El enlace parece incompleto o dañado.");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
