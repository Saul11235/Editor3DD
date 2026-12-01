// Devuelve informacion de todos los tests registrados y su estado.

function test_info() {
  if (typeof window === "undefined" || !window.TestRegistry) {
    console.warn("test_info: TestRegistry no disponible");
    return [];
  }

  var tests = window.TestRegistry.tests || [];

  var info = tests.map(function (test) {
    return {
      nombre: test.nombre,
      descripcion: test.descripcion,
      estado: test.estado,
      ran: test.ran,
      actual: test.actual,
      esperado: test.esperado,
      error: test.error,
      duracion: test.duracion,
    };
  });

  console.group("Test info");
  console.table(info);
  console.groupEnd();

  return info;
}

if (typeof window !== "undefined") {
  window.test_info = test_info;
  window["test-info"] = test_info;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = test_info;
}
