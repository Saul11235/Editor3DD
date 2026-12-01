//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("nuevo_test existe", "Verifica funcion disponible", function () {
    return typeof nuevo_test === "function";
  }, true);

  nuevo_test("ejecutar_tests existe", "Verifica funcion disponible", function () {
    return typeof ejecutar_tests === "function";
  }, true);

  nuevo_test("info_tests existe", "Verifica funcion disponible", function () {
    return typeof info_tests === "function";
  }, true);

  nuevo_test("test_fail existe", "Verifica funcion disponible", function () {
    return typeof test_fail === "function";
  }, true);
}
