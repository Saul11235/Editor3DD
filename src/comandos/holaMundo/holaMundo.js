// Comando que muestra una ventana con RichSpan y barra de botones.

function holaMundoCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") {
    return;
  }

  var container = document.createElement("div");
  container.className = "comando-hola-mundo";
  document.body.appendChild(container);

  var root = ReactDOM.createRoot(container);

  function cerrar() {
    try {
      root.unmount();
    } catch (e) {
      // Ignora errores de desmontaje.
    }
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }

  var contenido = null;
  if (typeof RichSpan === "function") {
    contenido = RichSpan([
      { text: "hola mundo", bold: true },
      "cerrar",
      "extra-comandos",
      "extra-variables",
      "extras-tests",
    ]);
  } else {
    contenido = (typeof cr === "function" ? cr : React.createElement)("span", null, "hola mundo");
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var aceptarLabel = (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar";
    var cancelarLabel = (typeof getStr === "function") ? getStr("Cancelar") : "Cancelar";
    pie = BarraBotonesVentana([
      { label: aceptarLabel, onClick: cerrar, className: "is-primary" },
      { label: cancelarLabel, onClick: cerrar, className: "is-light" },
    ]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({
      titulo: "hola mundo",
      cuerpo: contenido,
      pie: pie,
      onClose: cerrar,
    });
  } else if (typeof cr === "function") {
    ventana = cr("div", null, contenido, pie);
  }

  root.render(ventana);
}

if (typeof window !== "undefined") {
  window.holaMundoCommand = holaMundoCommand;
  window["hola-mundo-command"] = holaMundoCommand;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = holaMundoCommand;
}
