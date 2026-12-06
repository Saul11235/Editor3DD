// Modulo de conversion de unidades.

var UNIDADES_CATALOGO = {
  longitud: {
    m: { factor: 1, offset: 0 },
    mm: { factor: 0.001, offset: 0 },
    cm: { factor: 0.01, offset: 0 },
    km: { factor: 1000, offset: 0 },
    in: { factor: 0.0254, offset: 0 },
    ft: { factor: 0.3048, offset: 0 },
    yd: { factor: 0.9144, offset: 0 },
    mi: { factor: 1609.344, offset: 0 }
  },
  masa: {
    kg: { factor: 1, offset: 0 },
    g: { factor: 0.001, offset: 0 },
    mg: { factor: 0.000001, offset: 0 },
    t: { factor: 1000, offset: 0 },
    ton: { factor: 1000, offset: 0 },
    Tn: { factor: 1000, offset: 0 },
    lb: { factor: 0.45359237, offset: 0 },
    Lb: { factor: 0.45359237, offset: 0 },
    oz: { factor: 0.0283495231, offset: 0 }
  },
  tiempo: {
    s: { factor: 1, offset: 0 },
    min: { factor: 60, offset: 0 },
    h: { factor: 3600, offset: 0 },
    d: { factor: 86400, offset: 0 }
  },
  temperatura: {
    C: { factor: 1, offset: 0 },
    F: { factor: 5 / 9, offset: -160 / 9 },
    K: { factor: 1, offset: -273.15 }
  },
  area: {
    "m2": { factor: 1, offset: 0 },
    "cm2": { factor: 0.0001, offset: 0 },
    "mm2": { factor: 0.000001, offset: 0 },
    "km2": { factor: 1000000, offset: 0 },
    "ft2": { factor: 0.09290304, offset: 0 },
    "in2": { factor: 0.00064516, offset: 0 }
  },
  volumen: {
    "m3": { factor: 1, offset: 0 },
    L: { factor: 0.001, offset: 0 },
    mL: { factor: 0.000001, offset: 0 },
    "ft3": { factor: 0.0283168466, offset: 0 },
    gal: { factor: 0.00378541178, offset: 0 }
  },
  fuerza: {
    N: { factor: 1, offset: 0 },
    kN: { factor: 1000, offset: 0 },
    lbf: { factor: 4.448221615, offset: 0 },
    kip: { factor: 4448.221615, offset: 0 },
    kips: { factor: 4448.221615, offset: 0 },
    TnF: { factor: 9806.65, offset: 0 }
  },
  presion: {
    Pa: { factor: 1, offset: 0 },
    kPa: { factor: 1000, offset: 0 },
    MPa: { factor: 1000000, offset: 0 },
    psi: { factor: 6894.757293, offset: 0 },
    bar: { factor: 100000, offset: 0 }
  },
  energia: {
    J: { factor: 1, offset: 0 },
    kJ: { factor: 1000, offset: 0 },
    kcal: { factor: 4184, offset: 0 },
    kWh: { factor: 3600000, offset: 0 }
  },
  velocidad: {
    "m/s": { factor: 1, offset: 0 },
    "km/h": { factor: 0.2777777778, offset: 0 },
    "ft/s": { factor: 0.3048, offset: 0 },
    mph: { factor: 0.44704, offset: 0 }
  }
};

var _UNIDADES_MAPA = {};
Object.keys(UNIDADES_CATALOGO).forEach(function (dim) {
  Object.keys(UNIDADES_CATALOGO[dim]).forEach(function (u) {
    _UNIDADES_MAPA[u] = dim;
  });
});

function get_dimensiones() {
  return Object.keys(UNIDADES_CATALOGO);
}

function get_unidades(dimension) {
  if (typeof dimension !== "string") return [];
  var d = UNIDADES_CATALOGO[dimension];
  if (!d) return [];
  return Object.keys(d);
}

function get_dimension(unidad) {
  return _UNIDADES_MAPA[unidad] || null;
}

var UNIDADES_ALIAS = {
  "m": "longitud", "mm": "longitud", "cm": "longitud", "km": "longitud", "in": "longitud", "ft": "longitud", "yd": "longitud", "mi": "longitud",
  "kg": "masa", "g": "masa", "mg": "masa", "t": "masa", "ton": "masa", "Tn": "masa", "lb": "masa", "Lb": "masa", "oz": "masa",
  "N": "fuerza", "kN": "fuerza", "lbf": "fuerza", "kip": "fuerza", "kips": "fuerza", "kipf": "fuerza", "TnF": "fuerza"
};

function defaultLongitud(fuerza) {
  if (fuerza && /kip|lbf|in|ft|yd/i.test(fuerza)) return "in";
  return "mm";
}
function defaultFuerza(longitud) {
  if (longitud && /in|ft|yd|mi/i.test(longitud)) return "kip";
  return "N";
}
function defaultMasa(fuerza) {
  if (fuerza && /kip|lbf/i.test(fuerza)) return "lb";
  if (fuerza && /TnF/i.test(fuerza)) return "Tn";
  return "ton";
}

function deducirUnidadesDelTitulo(titulo) {
  var res = { adimensional: true, longitud: "", fuerza: "", masa: "" };
  if (typeof titulo !== "string") return res;
  var m = titulo.match(/\(([^)]*)\)/);
  if (!m) return res;
  var content = m[1].replace(/units:/gi, "");
  var tokens = content.split(/[,;]/);
  tokens.forEach(function (tok) {
    var t = String(tok).trim();
    if (!t) return;
    var dim = UNIDADES_ALIAS[t] || get_dimension(t);
    if (dim && (dim === "longitud" || dim === "fuerza" || dim === "masa")) {
      if (!res[dim]) res[dim] = t;
      res.adimensional = false;
    }
  });
  // Si se detecto alguna unidad, rellenar las dimensiones faltantes con valores por defecto.
  if (!res.adimensional) {
    if (!res.longitud) res.longitud = defaultLongitud(res.fuerza);
    if (!res.fuerza) res.fuerza = defaultFuerza(res.longitud);
    if (!res.masa) res.masa = defaultMasa(res.fuerza);
  }
  return res;
}

function grabarUnidadesEnTitulo(titulo, unidades) {
  if (typeof titulo !== "string") titulo = "";
  // Elimina parentesis de unidades existentes (patrones comunes).
  var base = titulo.replace(/\s*\((units:)?[^)]*\)\s*$/i, "").trim();
  if (unidades && String(unidades).trim() !== "") {
    return base + " (" + String(unidades).trim() + ")";
  }
  return base;
}

function convertir(valor, de, a) {
  if (typeof valor !== "number" || isNaN(valor)) return null;
  var dimDe = _UNIDADES_MAPA[de];
  var dimA = _UNIDADES_MAPA[a];
  if (!dimDe || !dimA || dimDe !== dimA) return null;
  var uDe = UNIDADES_CATALOGO[dimDe][de];
  var uA = UNIDADES_CATALOGO[dimA][a];
  if (!uDe || !uA) return null;
  var base = valor * uDe.factor + uDe.offset;
  var res = (base - uA.offset) / uA.factor;
  return res;
}

if (typeof window !== "undefined") {
  window.UNIDADES_CATALOGO = UNIDADES_CATALOGO;
  window.get_dimensiones = get_dimensiones;
  window.get_unidades = get_unidades;
  window.get_dimension = get_dimension;
  window.convertir = convertir;
  window.deducirUnidadesDelTitulo = deducirUnidadesDelTitulo;
  window.grabarUnidadesEnTitulo = grabarUnidadesEnTitulo;
  window.defaultLongitud = defaultLongitud;
  window.defaultFuerza = defaultFuerza;
  window.defaultMasa = defaultMasa;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { UNIDADES_CATALOGO: UNIDADES_CATALOGO, get_dimensiones: get_dimensiones, get_unidades: get_unidades, get_dimension: get_dimension, convertir: convertir, deducirUnidadesDelTitulo: deducirUnidadesDelTitulo, grabarUnidadesEnTitulo: grabarUnidadesEnTitulo };
}