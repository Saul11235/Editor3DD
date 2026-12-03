// Creador de menus para el navbar: titulo + lista de items.
// items: array de entradas. Cada entrada es ["key", "comando"] o [] (separador).

function NavbarMenu(tituloMenu, items) {
  var rtl = false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var sentido = Kernel.vars("SentidoLectura");
    if (typeof sentido === "boolean") rtl = sentido;
  }

  var label = (typeof getStr === "function") ? getStr(tituloMenu) : tituloMenu;

  var list = Array.isArray(items) ? items : [];
  var children = list.map(function (item, index) {
    if (!Array.isArray(item) || item.length === 0) {
      return cr("hr", { key: "sep-" + index, className: "navbar-divider" });
    }
    var key = item[0];
    var comando = (item.length > 1) ? item[1] : null;
    var itemLabel = (typeof getStr === "function") ? getStr(key) : key;
    return cr("a", {
      key: index,
      className: "navbar-item",
      href: "#",
      onClick: function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        if (comando && typeof ejecutar_comando === "function") {
          ejecutar_comando(comando);
        } else if (comando && typeof kernel === "function") {
          kernel(comando);
        }
        // Cerrar el dropdown actual tras elegir una opcion.
        var parent = (e && e.currentTarget) ? e.currentTarget.parentElement : null;
        var dropdownParent = parent ? parent.parentElement : null;
        if (dropdownParent && typeof dropdownParent.classList !== "undefined") {
          dropdownParent.classList.remove("is-active");
        }
        if (typeof window !== "undefined" && window.innerWidth < 1024 && typeof window.cerrarMenuNavbar === "function") {
          window.cerrarMenuNavbar();
        }
      }
    }, itemLabel);
  });

  return cr("div", { className: "navbar-item has-dropdown", dir: rtl ? "rtl" : "ltr" },
    cr("a", {
      className: "navbar-link",
      href: "#",
      onClick: function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        var parent = (e && e.currentTarget) ? e.currentTarget.parentElement : null;
        if (parent && typeof parent.classList !== "undefined") {
          var wasActive = parent.classList.contains("is-active");
          // Cerrar todos los demas dropdowns antes de abrir este.
          if (typeof document !== "undefined") {
            var otros = document.querySelectorAll(".navbar-item.has-dropdown.is-active");
            otros.forEach(function (el) { if (el !== parent) el.classList.remove("is-active"); });
          }
          if (wasActive) {
            parent.classList.remove("is-active");
          } else {
            parent.classList.add("is-active");
          }
        }
      }
    }, label),
    cr("div", { className: "navbar-dropdown" }, children)
  );
}

if (typeof window !== "undefined") {
  window.NavbarMenu = NavbarMenu;
  window["navbar-menu"] = NavbarMenu;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = NavbarMenu;
}
