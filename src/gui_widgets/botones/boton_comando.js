// Widget de boton que ejecuta un comando del Kernel al pulsarse.

function BotonComando(key, comando, extraClasses) {
  function handleClick() {
    if (typeof ejecutar_comando === "function") {
      ejecutar_comando(comando);
    } else if (typeof kernel === "function") {
      kernel(comando);
    }
  }

  var label = key;
  if (typeof getStr === "function") {
    label = getStr(key);
  }

  var className = "button";
  var hasColor = false;
  if (typeof extraClasses === "string" && extraClasses.trim() !== "") {
    if (/\bis-(primary|link|info|success|warning|danger|light|dark)\b/.test(extraClasses)) {
      hasColor = true;
    }
    className += " " + extraClasses.trim();
  } else if (Array.isArray(extraClasses)) {
    var joined = extraClasses.join(" ");
    if (/\bis-(primary|link|info|success|warning|danger|light|dark)\b/.test(joined)) {
      hasColor = true;
    }
    className += " " + joined;
  }
  if (!hasColor) {
    className += " is-primary";
  }

  return cr("button", { onClick: handleClick, className: className }, label);
}

if (typeof window !== "undefined") {
  window.BotonComando = BotonComando;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BotonComando;
}
