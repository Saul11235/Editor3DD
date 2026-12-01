// Ejecucion de tests registrados.

// Ejecuta los tests que aun no han corrido.
// timeoutMs: tiempo maximo por test antes de marcar "-".
function ejecutar_tests(timeoutMs) {
  if (typeof window === "undefined" || !window.TestRegistry) {
    return;
  }

  timeoutMs = (typeof timeoutMs === "number" && timeoutMs > 0) ? timeoutMs : 1000;
  var tests = window.TestRegistry.tests || [];

  // Solo ejecuta tests que no hayan corrido.
  var pendientes = tests.filter(function (test) {
    return !test.ran;
  });

  pendientes.forEach(function (test) {
    test.estado = "ejecutando";
    var terminado = false;
    var temporizador = null;

    // Marca "-" si el test demora demasiado.
    temporizador = setTimeout(function () {
      if (!terminado) {
        test.estado = "-";
        test.ran = true;
      }
    }, timeoutMs);

    // Ejecuta el test en el siguiente ciclo.
    setTimeout(function () {
      var inicio = Date.now();
      try {
        var actual;
        if (typeof test.codigo === "function") {
          actual = test.codigo();
        } else if (typeof test.codigo === "string") {
          actual = (0, eval)(test.codigo);
        } else {
          actual = test.codigo;
        }

        terminado = true;
        clearTimeout(temporizador);
        test.actual = actual;
        test.estado = (actual === test.esperado) ? "OK" : "ERROR";
      } catch (error) {
        terminado = true;
        clearTimeout(temporizador);
        test.actual = undefined;
        test.error = (error && error.message) ? error.message : String(error);
        test.estado = "ERROR";
      }

      test.ran = true;
      test.duracion = Date.now() - inicio;
    }, 0);
  });
}

if (typeof window !== "undefined") {
  window.ejecutar_tests = ejecutar_tests;
  window["ejecutar-tests"] = ejecutar_tests;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = ejecutar_tests;
}
