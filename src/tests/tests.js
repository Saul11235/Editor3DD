// Registro compartido de tests del Editor3DD.
if (typeof window !== "undefined") {
  window.TestRegistry = window.TestRegistry || { tests: [] };
}

// Contenedor principal de tests (parecido al Kernel).
const Tests = (function () {
  // Lista interna de tests registrados.
  const _tests = (typeof window !== "undefined" && window.TestRegistry)
    ? window.TestRegistry.tests
    : [];

  // Devuelve una copia de los tests registrados.
  function list() {
    return _tests.slice();
  }

  // Cantidad total de tests registrados.
  function count() {
    return _tests.length;
  }

  return {
    list: list,
    count: count,
  };
})();

if (typeof window !== "undefined") {
  window.Tests = Tests;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Tests;
}
