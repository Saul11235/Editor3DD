// Ventana sobre un fondo borroso, con titulo, cuerpo y pie opcional.

function Ventana(props) {
  props = props || {};
  var titulo = props.titulo || "";
  var cuerpo = (typeof props.cuerpo !== "undefined") ? props.cuerpo : null;
  var pie = (typeof props.pie !== "undefined") ? props.pie : null;
  var onClose = props.onClose;
  var sinFondo = props.sinFondo === true;

  // Detecta el sentido de lectura actual.
  var rtl = false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var sentido = Kernel.vars("SentidoLectura");
    if (typeof sentido === "boolean") rtl = sentido;
  }

  // Evita el scroll global mientras la ventana esta abierta.
  if (typeof document !== "undefined") {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }
  var wrappedClose = function () {
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    if (typeof onClose === "function") {
      onClose();
    }
  };

  // Nivel de apilamiento dinamico para que una ventana nueva tape a las anteriores.
  var zIndex = 50;
  if (typeof window !== "undefined") {
    window.__ventanaZ = (typeof window.__ventanaZ === "number" ? window.__ventanaZ : 50) + 10;
    zIndex = window.__ventanaZ;
  }

  var children = [];

  if (!sinFondo && typeof FondoBorroso === "function") {
    children.push(cr(FondoBorroso, { key: "fondo", onClick: wrappedClose, zIndex: zIndex - 1 }));
  }

    children.push(
    cr("div", {
      key: "ventana",
      className: "ventana",
      dir: rtl ? "rtl" : "ltr",
      onClick: function (e) {
        if (e && e.target === e.currentTarget) {
          wrappedClose();
        }
      },
      style: {
        position: "fixed",
        inset: "0",
        zIndex: zIndex,
        height: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        overflow: "hidden",
        overscrollBehavior: "contain",
        boxSizing: "border-box",
      },
    },
      cr("div", { className: "box", style: { width: "min(90vw, 640px)", maxHeight: "calc(100vh - 2rem)", display: "flex", flexDirection: "column", overflow: "hidden", margin: "0 auto", boxSizing: "border-box", border: "1px solid #dbdbdb" } },
        cr("div", { className: "level is-mobile mb-3", style: { flexShrink: 0 } },
         cr("div", { className: "level-left", style: { flex: "1 1 auto", minWidth: 0, overflow: "hidden", alignItems: "flex-start", flexDirection: "row" } },
           cr("h2", { className: "title is-4 mb-0", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%", width: "100%" } }, titulo)
         ),
         cr("div", { className: "level-right", style: { flexShrink: 0 } },
           cr("button", { className: "delete", "aria-label": "close", onClick: wrappedClose })
         )
        ),
        cr("div", { className: "ventana-cuerpo", style: { flexGrow: 1, display: "flex", flexDirection: "column", overflowY: "hidden", overflowX: "hidden", minHeight: 0, padding: "1rem", boxSizing: "border-box" } }, cuerpo),
        pie ? cr("div", { className: "ventana-pie mt-3", style: { flexShrink: 0 } }, pie) : null
      )
    )
  );

  return cr("div", { className: "ventana-contenedor" }, children);
}

if (typeof window !== "undefined") {
  window.Ventana = Ventana;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Ventana;
}
