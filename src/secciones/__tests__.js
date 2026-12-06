// Tests de secciones
if (typeof nuevo_test === "function") {
  nuevo_test("Secciones existe", "Verifica clases disponibles", function () {
    return typeof SeccionRectangular === "function" && typeof reconstruirSeccion === "function";
  }, true);

  nuevo_test("Reconstruccion rectangular", "Reconstruye seccion rectangular", function () {
    var s = new SeccionRectangular(0.2, 0.3);
    var p = s.getPropiedades();
    var r = reconstruirSeccion(p.Ax, p.Asy, p.Asz, p.Jx, p.Iy, p.Iz);
    return r && Math.abs(r.b - 0.2) < 1e-9 && Math.abs(r.h - 0.3) < 1e-9;
  }, true);

  nuevo_test("Reconstruccion circular", "Reconstruye seccion circular", function () {
    var s = new SeccionCircular(0.15);
    var p = s.getPropiedades();
    var r = reconstruirSeccion(p.Ax, p.Asy, p.Asz, p.Jx, p.Iy, p.Iz);
    return r && Math.abs(r.r - 0.15) < 1e-9;
  }, true);

  nuevo_test("Reconstruccion falla con tolerancia", "Devuelve false si no cierra", function () {
    var r = reconstruirSeccion(1, 2, 3, 4, 5, 6, 1e-9);
    return r === false;
  }, true);
}