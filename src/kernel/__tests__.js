//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("Kernel.vars set/get", "Verifica lectura y escritura de variables", function () {
    Kernel.vars("testVar", 42);
    return Kernel.vars("testVar");
  }, 42);

  nuevo_test("nueva_var registra variable", "Verifica registro de variable", function () {
    nueva_var("testNuevaVar", 7);
    return Kernel.vars("testNuevaVar");
  }, 7);

  nuevo_test("nueva_flag registra flag", "Verifica registro de flag", function () {
    nueva_flag("testNuevaFlag", true);
    return Kernel.vars("testNuevaFlag");
  }, true);

  nuevo_test("ejecutar_comando inexistente", "Devuelve error para comando no registrado", function () {
    var r = ejecutar_comando("COMANDO-QUE-NO-EXISTE");
    return r.ok;
  }, false);

  nuevo_test("nuevo_comando registra comando", "Verifica registro de comando", function () {
    return nuevo_comando("TEST-CMD", "cmd de prueba", [], function () { return "ok"; });
  }, true);
}
