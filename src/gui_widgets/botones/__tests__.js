//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("BotonTema existe", "Verifica widget disponible", function () {
    return typeof BotonTema === "function";
  }, true);

  nuevo_test("BotonIdioma existe", "Verifica widget disponible", function () {
    return typeof BotonIdioma === "function";
  }, true);
}
