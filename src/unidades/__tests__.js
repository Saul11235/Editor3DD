// Tests de unidades
if (typeof nuevo_test === "function") {
  nuevo_test("Unidades existe", "Verifica funciones disponibles", function () {
    return typeof get_unidades === "function" && typeof convertir === "function";
  }, true);

  nuevo_test("get_unidades longitud", "Devuelve unidades de longitud", function () {
    var u = get_unidades("longitud");
    return Array.isArray(u) && u.indexOf("m") >= 0 && u.indexOf("mm") >= 0;
  }, true);

  nuevo_test("convertir m a mm", "Conversion lineal basica", function () {
    return convertir(3, "m", "mm") === 3000;
  }, true);

  nuevo_test("convertir temperatura C a F", "Conversion no lineal", function () {
    return Math.abs(convertir(0, "C", "F") - 32) < 1e-9;
  }, true);

  nuevo_test("convertir K a C", "Conversion no lineal Kelvin", function () {
    return Math.abs(convertir(273.15, "K", "C") - 0) < 1e-9;
  }, true);

  nuevo_test("convertir unidades incompatibles", "Devuelve null", function () {
    return convertir(1, "m", "kg") === null;
  }, true);

  nuevo_test("deducir unidades de titulos de ejemplo", "Prueba todos los titulos", function () {
    var titulos = [
      "Example A: linear static analysis of a 2D truss with support settlement (kips,in)",
      "Example B: a pyramid-shaped frame --- static and dynamic analysis (N,mm,ton)",
      "Example C: a tetrahedral frame - static and dynamic analysis (in, kip)",
      "Example D: dynamic properties of an un-restrained frame with a triangular section",
      "Example E: a three dimensional structure showing lateral-torsional dynamic modes (units: kip, in)",
      "Example F: a seismically-isolated building model (units: N, mm, ton)",
      "Example G: a building with a set-back  (in,kip)",
      "Example H: a pedestrian ramp  (units: kip, in)",
      "Example I: a triangular tower  (kip,in)",
      "Example J: tesseract  (N, mm, ton)"
    ];
    var ok = true;
    titulos.forEach(function (t) {
      var d = deducirUnidadesDelTitulo(t);
      if (t.indexOf("(") === -1) {
        if (!d.adimensional) ok = false;
      } else {
        if (d.adimensional) ok = false;
      }
    });
    return ok;
  }, true);
}