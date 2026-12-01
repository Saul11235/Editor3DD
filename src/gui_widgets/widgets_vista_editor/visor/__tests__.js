// Tests de visor
if (typeof nuevo_test === "function") {
  nuevo_test("Visor existe", "Verifica widget disponible", function () {
    return typeof Visor === "function";
  }, true);

  nuevo_test("Visor renderiza", "Verifica que Visor no crashea al montarse", function () {
    var el = Visor();
    return !!el && typeof el === "object";
  }, true);
}
