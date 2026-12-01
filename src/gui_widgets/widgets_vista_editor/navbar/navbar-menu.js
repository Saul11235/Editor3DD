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
        if (typeof window !== "undefined" && window.innerWidth < 1024 && typeof window.cerrarMenuNavbar === "function") {
          window.cerrarMenuNavbar();
        }
      }
    }, itemLabel);
  });

  return cr("div", { className: "navbar-item has-dropdown is-hoverable", dir: rtl ? "rtl" : "ltr" },
    cr("a", {
      className: "navbar-link",
      href: "#",
      onClick: function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        var parent = (e && e.currentTarget) ? e.currentTarget.parentElement : null;
        if (parent && typeof parent.classList !== "undefined") {
          parent.classList.toggle("is-active");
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
