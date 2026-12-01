// Informacion de tests correctos y datos adicionales.

function info_tests() {
  if (typeof window === "undefined" || !window.TestRegistry) {
    console.warn("info_tests: TestRegistry no disponible");
    return;
  }

  var tests = window.TestRegistry.tests || [];
  var total = tests.length;
  var correctos = tests.filter(function (t) { return t.estado === "OK"; }).length;
  var fallidos = tests.filter(function (t) { return t.estado === "ERROR"; }).length;
  var pendientes = tests.filter(function (t) { return !t.ran; }).length;
  var demorados = tests.filter(function (t) { return t.estado === "-"; }).length;

  console.group("Tests info");
  console.log("Total:", total);
  console.log("Correctos:", correctos);
  console.log("Fallidos:", fallidos);
  console.log("Pendientes:", pendientes);
  console.log("Demorados (-):", demorados);
  console.groupEnd();

  return {
    total: total,
    correctos: correctos,
    fallidos: fallidos,
    pendientes: pendientes,
    demorados: demorados,
  };
}

if (typeof window !== "undefined") {
  window.info_tests = info_tests;
  window["info-tests"] = info_tests;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = info_tests;
}
