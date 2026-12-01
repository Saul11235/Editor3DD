// Tests de color
if (typeof nuevo_test === "function") {
  nuevo_test("getColor existe", "Verifica funcion disponible", function () {
    return typeof getColor === "function";
  }, true);

  nuevo_test("color existe", "Verifica objeto color", function () {
    return typeof color === "object" && color !== null;
  }, true);
}
