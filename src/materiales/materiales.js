// Modulo de materiales estandar.

var MATERIALES_ESTANDAR = [
  { nombre: "Acero", E: 29000, G: 11200, densidad: 0.000283 },
  { nombre: "Aluminio", E: 10000, G: 3750, densidad: 0.000098 },
  { nombre: "Hormigon", E: 3000, G: 1250, densidad: 0.000087 },
  { nombre: "Madera", E: 1600, G: 600, densidad: 0.000016 },
  { nombre: "Titanio", E: 16000, G: 6200, densidad: 0.000163 }
];

function get_materiales_estandar() {
  return MATERIALES_ESTANDAR.slice();
}

function get_material_estandar(nombre) {
  for (var i = 0; i < MATERIALES_ESTANDAR.length; i++) {
    if (MATERIALES_ESTANDAR[i].nombre === nombre) return MATERIALES_ESTANDAR[i];
  }
  return null;
}

if (typeof window !== "undefined") {
  window.MATERIALES_ESTANDAR = MATERIALES_ESTANDAR;
  window.get_materiales_estandar = get_materiales_estandar;
  window.get_material_estandar = get_material_estandar;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { MATERIALES_ESTANDAR: MATERIALES_ESTANDAR, get_materiales_estandar: get_materiales_estandar, get_material_estandar: get_material_estandar };
}