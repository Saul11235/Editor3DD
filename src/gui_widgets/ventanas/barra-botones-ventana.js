// Barra de botones para el pie de una ventana.
// Detecta el sentido de lectura para colocar los botones.

function BarraBotonesVentana(buttons) {
  var list = Array.isArray(buttons) ? buttons : [];

  // Detecta si el idioma actual se lee de derecha a izquierda.
  var rtl = false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var sentido = Kernel.vars("SentidoLectura");
    if (typeof sentido === "boolean") {
      rtl = sentido;
    }
  }

  var children = list.map(function (btn, index) {
    var label = (btn && btn.label) ? btn.label : "";
    var onClick = (btn && typeof btn.onClick === "function") ? btn.onClick : null;
    var className = "button is-fullwidth " + ((btn && btn.className) ? btn.className : "is-primary");
    return cr("button", { key: index, onClick: onClick, className: className }, label);
  });

  // El orden se invierte por el atributo dir en RTL.
  return cr("div", {
    className: "barra-botones-ventana is-flex is-fullwidth",
    dir: rtl ? "rtl" : "ltr",
    style: { gap: "0.5rem", width: "100%" },
  }, children);
}

if (typeof window !== "undefined") {
  window.BarraBotonesVentana = BarraBotonesVentana;
  window["barra-botones-ventana"] = BarraBotonesVentana;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BarraBotonesVentana;
}
