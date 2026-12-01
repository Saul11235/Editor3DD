// Registro de nuevos tests.

// Registra un test nuevo.
// nombre: nombre del test.
// descripcion: descripcion del test.
// codigo: codigo testeado (funcion o string a evaluar).
// resultadoEsperado: resultado esperado para comparar.
function nuevo_test(nombre, descripcion, codigo, resultadoEsperado) {
  if (typeof window === "undefined" || !window.TestRegistry) {
    return false;
  }

  if (typeof nombre !== "string" || nombre.trim() === "") {
    return false;
  }

  var test = {
    nombre: nombre,
    descripcion: descripcion || "",
    codigo: codigo,
    esperado: resultadoEsperado,
    estado: "pendiente",
    ran: false,
    actual: undefined,
    error: null,
    duracion: 0,
  };

  window.TestRegistry.tests.push(test);
  return true;
}

if (typeof window !== "undefined") {
  window.nuevo_test = nuevo_test;
  window["nuevo-test"] = nuevo_test;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = nuevo_test;
}
