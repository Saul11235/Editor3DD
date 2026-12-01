//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("Navbar existe", "Verifica widget disponible", function () {
    return typeof Navbar === "function";
  }, true);

  nuevo_test("CuerpoEditor existe", "Verifica widget disponible", function () {
    return typeof CuerpoEditor === "function";
  }, true);

  nuevo_test("VistaEditor existe", "Verifica vista disponible", function () {
    return typeof VistaEditor === "function";
  }, true);

  nuevo_test("VistaEditor renderiza", "Verifica que VistaEditor no crashea al montarse", function () {
    var el = VistaEditor();
    return !!el && typeof el === "object";
  }, true);
}
