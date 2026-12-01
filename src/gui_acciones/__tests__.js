//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("refresh_gui existe", "Verifica funcion disponible", function () {
    return typeof refresh_gui === "function";
  }, true);
}
