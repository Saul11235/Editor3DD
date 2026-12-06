// Tests de materiales
if (typeof nuevo_test === "function") {
  nuevo_test("Materiales existe", "Verifica funciones disponibles", function () {
    return typeof get_materiales_estandar === "function";
  }, true);

  nuevo_test("Materiales lista", "Tiene materiales estandar", function () {
    var ms = get_materiales_estandar();
    return Array.isArray(ms) && ms.length > 0;
  }, true);
}