// Comando que muestra una ventana con los comandos registrados.

function comandosCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined" || typeof Kernel === "undefined") {
    return null;
  }

  var help = (typeof Kernel.help === "function") ? Kernel.help() : [];
  var columns = ["Comando", "Descripcion", (typeof getStr === "function") ? getStr("Ejecutar") : "Ejecutar"];
  var rows = help.map(function (line) {
    var parts = String(line).split(": ");
    var nombre = parts[0];
    var descripcion = parts.slice(1).join(": ");
    var ejecutarLabel = (typeof getStr === "function") ? getStr("Ejecutar") : "Ejecutar";
    var boton = cr("button", {
      className: "button is-small is-info",
      onClick: function () {
        if (typeof ejecutar_comando === "function") {
          ejecutar_comando(nombre);
        } else if (typeof kernel === "function") {
          kernel(nombre);
        }
      }
    }, ejecutarLabel);
    return [nombre, descripcion, boton];
  });

  var container = document.createElement("div");
  container.className = "comando-comandos";
  document.body.appendChild(container);

  var root = ReactDOM.createRoot(container);

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }

  var tabla = null;
  if (typeof TablaWidget === "function") {
    tabla = TablaWidget({ columns: columns, rows: rows });
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var aceptarLabel = (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar";
    pie = BarraBotonesVentana([{ label: aceptarLabel, onClick: cerrar, className: "is-primary" }]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({
      titulo: (typeof getStr === "function") ? getStr("extra-comandos") : "Comandos",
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
  window.comandosCommand = comandosCommand;
  window["comandos-command"] = comandosCommand;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = comandosCommand;
}
