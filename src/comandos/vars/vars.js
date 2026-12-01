// Comando que muestra una ventana con todas las variables del Kernel.

function varsCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined" || typeof Kernel === "undefined") {
    return null;
  }

  var vars = (typeof Kernel.vars === "function") ? Kernel.vars() : {};
  var columns = ["Variable", "Valor"];
  var rows = Object.keys(vars).map(function (key) {
    return [key, String(vars[key])];
  });

  var container = document.createElement("div");
  container.className = "comando-vars";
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

  var tabla = null;
  if (typeof TablaWidget === "function") {
    tabla = TablaWidget({ columns: columns, rows: rows });
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var aceptarLabel = (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar";
    pie = BarraBotonesVentana([
      { label: aceptarLabel, onClick: cerrar, className: "is-primary" },
    ]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({
      titulo: (typeof getStr === "function") ? getStr("extra-variables") : "Variables",
      cuerpo: tabla,
      pie: pie,
      onClose: cerrar,
    });
  } else {
    ventana = (typeof cr === "function" ? cr : React.createElement)("div", null, tabla, pie);
  }

  root.render(ventana);
  return ventana;
}

if (typeof window !== "undefined") {
  window.varsCommand = varsCommand;
  window["vars-command"] = varsCommand;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = varsCommand;
}
