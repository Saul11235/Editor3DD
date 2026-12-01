// Comando que muestra una ventana con el estado de los tests en tiempo real.

function testsCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") {
    return null;
  }

  if (typeof ejecutar_tests === "function") {
    ejecutar_tests();
  }

  var container = document.createElement("div");
  container.className = "comando-tests";
  document.body.appendChild(container);

  var root = ReactDOM.createRoot(container);
  var intervalId = null;

  function obtenerFilas() {
    var tests = (typeof test_info === "function") ? test_info() : [];
    return tests.map(function (t) {
      return [t.nombre, t.estado, t.error || ""];
    });
  }

  function renderVentana() {
    var rows = obtenerFilas();
    var tabla = null;
    if (typeof TablaWidget === "function") {
      tabla = TablaWidget({ columns: ["Test", "Estado", "Error"], rows: rows });
    }

    var pie = null;
    if (typeof BarraBotonesVentana === "function") {
      var aceptarLabel = (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar";
      pie = BarraBotonesVentana([{ label: aceptarLabel, onClick: cerrar, className: "is-primary" }]);
    }

    var ventana = null;
    if (typeof Ventana === "function") {
      ventana = Ventana({
        titulo: (typeof getStr === "function") ? getStr("extras-tests") : "Tests",
        cuerpo: tabla,
        pie: pie,
        onClose: cerrar,
      });
    } else {
      ventana = (typeof cr === "function" ? cr : React.createElement)("div", null, tabla, pie);
    }

    root.render(ventana);
  }

  function cerrar() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    try {
      root.unmount();
    } catch (e) {
      // Ignora errores de desmontaje.
    }
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }

  // Renderiza primero y actualiza conforme aparecen resultados.
  renderVentana();
  intervalId = window.setInterval(function () {
    renderVentana();
    var tests = (typeof test_info === "function") ? test_info() : [];
    var pendientes = tests.filter(function (t) { return !t.ran; }).length;
    var ejecutando = tests.filter(function (t) { return t.estado === "ejecutando"; }).length;
    if (pendientes === 0 && ejecutando === 0) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }, 500);

  return true;
}

if (typeof window !== "undefined") {
  window.testsCommand = testsCommand;
  window["tests-command"] = testsCommand;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = testsCommand;
}
