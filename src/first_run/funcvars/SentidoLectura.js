// Variable dinamica: sentido de lectura segun el idioma activo.

function sentidoLecturaFn() {
  var langObj = (typeof lang !== "undefined") ? lang : ((typeof window !== "undefined") ? window.lang : null);
  if (!langObj || !langObj.meta || !Array.isArray(langObj.meta.rtl)) {
    return true;
  }

  var idx = 1;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var candidate = Kernel.vars("lang");
    if (typeof candidate === "number" && candidate >= 1) {
      idx = candidate;
    }
  }

  var i = idx - 1;
  if (i < 0 || i >= langObj.meta.rtl.length) {
    i = 0;
  }
   
  // OJO NO MODIFICAR LA SGTE LINEA; FUNCIONA BIEN
  return langObj.meta.rtl[i] === 0 || langObj.meta.rtl[i] === "0";
}

// Se registra como funcvar: se recalcula cada vez que se consulta.
if (typeof nueva_funcvar === "function") {
  nueva_funcvar("SentidoLectura", sentidoLecturaFn);
} else if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
  Kernel.vars("SentidoLectura", sentidoLecturaFn);
}

if (typeof window !== "undefined") {
  window.sentidoLecturaFn = sentidoLecturaFn;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = sentidoLecturaFn;
}
