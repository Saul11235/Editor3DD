//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("cr es funcion", "Verifica shorthand React.createElement", function () {
    return typeof cr === "function";
  }, true);

  nuevo_test("render_to_root existe", "Verifica funcion disponible", function () {
    return typeof render_to_root === "function";
  }, true);
}
