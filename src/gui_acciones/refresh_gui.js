// Accion principal de refresh: cambia entre vista inicial y vista de edicion.
function refresh_gui() {
  var vars = {};
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    vars = Kernel.vars();
  }

  var sentidoLectura = true;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var candidate = Kernel.vars("SentidoLectura");
    if (typeof candidate === "boolean") {
      sentidoLectura = candidate;
    }
  }
  // SentidoLectura es una funcvar: no se sobrescribe aqui.
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.dir = sentidoLectura ? "rtl" : "ltr";
  }

  if (vars.ModoOscuro) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
  }

  // El scroll se gestiona en #root (overflow-y: auto). Bloquear en el editor.
  if (typeof document !== "undefined") {
    var esEditor = !vars.VistaInicio;
    var root = document.getElementById("root");
    if (root) root.style.overflowY = esEditor ? "hidden" : "auto";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }

  var view = null;
  if (vars.VistaInicio && typeof VistaInicio === "function") {
    view = React.createElement(VistaInicio);
  } else if (!vars.Vista3D && typeof VistaEditor === "function") {
    view = React.createElement(VistaEditor);
  } else if (typeof VistaEditor === "function") {
    view = React.createElement(VistaEditor);
  }

  if (typeof render_to_root === "function") {
    render_to_root(view || React.createElement("div", null, ""));
  } else if (typeof ReactDOM !== "undefined") {
    if (typeof ReactDOM.createRoot === "function") {
      var root = ReactDOM.createRoot(document.body);
      if (view) {
        root.render(view);
      } else {
        root.render(React.createElement("div", null, ""));
      }
    } else if (typeof ReactDOM.render === "function") {
      ReactDOM.render(view || React.createElement("div", null, ""), document.body);
    }
  }

  if (typeof document !== "undefined") {
    var loader = document.getElementById("app-loader");
    if (loader) {
      loader.classList.add("is-hidden");
    }
    if (typeof window !== "undefined" && window.__visorCanvases) {
      Object.keys(window.__visorCanvases).forEach(function (key) {
        var canvas = window.__visorCanvases[key];
        if (canvas && typeof canvas.renderizar === "function") {
          canvas.renderizar();
        }
      });
    }
  }
}

var refresh = refresh_gui;

if (typeof window !== "undefined") {
  window.refresh = refresh_gui;
  window.refresh_gui = refresh_gui;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = refresh_gui;
}
