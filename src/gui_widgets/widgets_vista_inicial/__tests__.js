//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("VistaInicio existe", "Verifica vista disponible", function () {
    return typeof VistaInicio === "function";
  }, true);

  nuevo_test("VistaInicio renderiza", "Verifica que VistaInicio no crashea al montarse", function () {
    var el = VistaInicio();
    return !!el && typeof el === "object";
  }, true);

  nuevo_test("VistaArchivos3DD existe", "Verifica widget disponible", function () {
    return typeof VistaArchivos3DD === "function";
  }, true);

  nuevo_test("VistaPreviaModelo existe", "Verifica widget disponible", function () {
    return typeof VistaPreviaModelo === "function";
  }, true);

  nuevo_test("eliminarModeloGuardado existe", "Verifica funcion disponible", function () {
    return typeof eliminarModeloGuardado === "function";
  }, true);
}
