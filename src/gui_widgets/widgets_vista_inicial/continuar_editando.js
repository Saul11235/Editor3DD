// Widget de barra para continuar editando o cerrar el modelo actual.

function ContinuarEditando() {
  if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.vars !== "function" || Kernel.vars("ModeloEnMemoria") !== true) {
    return null;
  }

  var nombre = Kernel.vars("NombreArchivo") || Kernel.vars("nombre-archivo") || "";

  function continuar() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("VistaInicio", false);
    }
    if (typeof refresh === "function") refresh();
  }

  function cerrarModelo() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("ModeloEnMemoria", false);
      Kernel.vars("NombreArchivo", "");
      Kernel.vars("nombre-archivo", "");
      Kernel.vars("ubicacion-archivo", "");
      Kernel.vars("archivo-modificado", false);
      Kernel.vars("ModeloActual", null);
    }
    if (typeof refresh === "function") refresh();
  }

  function cerrar() {
    var modified = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? (Kernel.vars("archivo-modificado") === true) : false;
    var actual = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? (Kernel.vars("NombreArchivo") || Kernel.vars("nombre-archivo") || "") : "";

    if (!modified) {
      cerrarModelo();
      return;
    }

    if (typeof document === "undefined" || typeof ReactDOM === "undefined") return;
    var container = document.createElement("div");
    document.body.appendChild(container);
    var root = ReactDOM.createRoot(container);

    function cerrarDialogo() {
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
    }

    function guardarYCerrar() {
      if (typeof guardarModeloCommand === "function") guardarModeloCommand();
      cerrarModelo();
      cerrarDialogo();
    }

    function descartarYCerrar() {
      cerrarModelo();
      cerrarDialogo();
    }

    var cuerpo = null;
    if (typeof RichSpan === "function") {
      cuerpo = RichSpan([
        (typeof getStr === "function") ? getStr("cambios-detectados") : "Se han detectado cambios en ",
        { text: actual, bold: true },
        (typeof getStr === "function") ? getStr("desea-guardar-cambios") : ", desea guardar cambios?"
      ]);
    } else {
      cuerpo = React.createElement("p", null, "Se han detectado cambios en " + actual + ", desea guardar cambios?");
    }

    var pie = null;
    if (typeof BarraBotonesVentana === "function") {
      var guardarLabel = (typeof getStr === "function") ? getStr("Guardar") : "Guardar";
      var descartarLabel = (typeof getStr === "function") ? getStr("Descartar") : "Descartar";
      var cancelarLabel = (typeof getStr === "function") ? getStr("Cancelar") : "Cancelar";
      pie = BarraBotonesVentana([
        { label: guardarLabel, onClick: guardarYCerrar, className: "is-primary" },
        { label: descartarLabel, onClick: descartarYCerrar, className: "is-danger" },
        { label: cancelarLabel, onClick: cerrarDialogo, className: "is-light" }
      ]);
    }

    if (typeof Ventana === "function") {
      root.render(Ventana({ titulo: (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar", cuerpo: cuerpo, pie: pie, onClose: cerrarDialogo }));
    } else {
      root.render(React.createElement("div", null, cuerpo, pie));
    }
  }

  return React.createElement("div", { className: "mt-3 is-flex is-justify-content-center is-flex-wrap-wrap", style: { gap: "0.5rem" } },
    React.createElement("button", {
      className: "button is-primary is-small",
      style: { display: "inline-flex", flexDirection: "column", lineHeight: "1.1", height: "auto", whiteSpace: "normal" },
      onClick: continuar
    },
      React.createElement("span", { className: "has-text-weight-bold" }, (typeof getStr === "function") ? getStr("Continuar-editando") : "Continuar editando"),
      React.createElement("span", { className: "has-text-weight-bold" }, nombre)
    ),
    React.createElement("button", {
      className: "button is-light is-small",
      onClick: cerrar
    }, (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar")
  );
}

if (typeof window !== "undefined") {
  window.ContinuarEditando = ContinuarEditando;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = ContinuarEditando;
}
