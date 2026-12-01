//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("app_logo_1 existe", "Verifica widget disponible", function () {
    return typeof app_logo_1 === "function";
  }, true);

  nuevo_test("app_logo_2 existe", "Verifica widget disponible", function () {
    return typeof app_logo_2 === "function";
  }, true);
}
