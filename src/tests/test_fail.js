// Informacion de tests fallados o no completados.

function test_fail() {
  if (typeof window === "undefined" || !window.TestRegistry) {
    console.warn("test_fail: TestRegistry no disponible");
    return;
  }

  var tests = window.TestRegistry.tests || [];

  var correctos = tests.filter(function (t) {
    return t.estado === "OK";
  }).length;

  // ERROR con excepcion registrada: el codigo crasheo.
  var crasheados = tests.filter(function (t) {
    return t.estado === "ERROR" && !!t.error;
  });

  // ERROR sin excepcion: el valor obtenido es diferente al esperado.
  var diferentes = tests.filter(function (t) {
    return t.estado === "ERROR" && !t.error;
  });

  // Tests que no terminaron a tiempo.
  var demorados = tests.filter(function (t) {
    return t.estado === "-";
  });

  var noCompletados = crasheados.length + diferentes.length + demorados.length;

  console.group("Tests fallidos");
  console.log("Funcionan bien (OK):", correctos);
  console.log("Crash (excepcion):", crasheados.length);
  console.log("Valor diferente:", diferentes.length);
  console.log("No completados (-):", demorados.length);
  console.log("Total fallidos/no completados:", noCompletados);

  var detalleCrash = crasheados.map(function (t) {
    return {
      nombre: t.nombre,
      descripcion: t.descripcion,
      codigo: (typeof t.codigo === "function") ? t.codigo.toString() : t.codigo,
      tipo: "crash",
      error: t.error,
    };
  });

  var detalleDiferente = diferentes.map(function (t) {
    return {
      nombre: t.nombre,
      descripcion: t.descripcion,
      codigo: (typeof t.codigo === "function") ? t.codigo.toString() : t.codigo,
      tipo: "valor diferente",
      actual: t.actual,
      esperado: t.esperado,
    };
  });

  var detalleDemorado = demorados.map(function (t) {
    return {
      nombre: t.nombre,
      descripcion: t.descripcion,
      codigo: (typeof t.codigo === "function") ? t.codigo.toString() : t.codigo,
      tipo: "no completado",
    };
  });

  var detalles = detalleCrash.concat(detalleDiferente).concat(detalleDemorado);

  if (detalleCrash.length > 0) {
    console.log("Detalle crash:", JSON.stringify(detalleCrash));
  }

  if (detalleDiferente.length > 0) {
    console.log("Detalle valor diferente:", JSON.stringify(detalleDiferente));
  }

  if (detalleDemorado.length > 0) {
    console.log("Detalle no completados (-):", JSON.stringify(detalleDemorado));
  }

  console.groupEnd();

  return {
    correctos: correctos,
    crasheados: crasheados.length,
    diferentes: diferentes.length,
    demorados: demorados.length,
    total: noCompletados,
    detalles: detalles,
  };
}

if (typeof window !== "undefined") {
  window.test_fail = test_fail;
  window["test-fail"] = test_fail;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = test_fail;
}
