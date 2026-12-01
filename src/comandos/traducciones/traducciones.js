// Comando que muestra una ventana con todas las traducciones (keys e idiomas).

function traduccionesCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined" || typeof Kernel === "undefined") {
    return null;
  }

  var langObj = (typeof lang !== "undefined") ? lang : ((typeof window !== "undefined") ? window.lang : null);
  var codes = (langObj && langObj.meta && Array.isArray(langObj.meta.codes)) ? langObj.meta.codes : [];
  var names = (langObj && langObj.meta && Array.isArray(langObj.meta.names)) ? langObj.meta.names : codes;
  var columns = ["Key"].concat(names.length ? names : codes);

  var entries = (langObj && langObj.entries) ? langObj.entries : {};
  var metadataKeys = { "data1": true, "data2": true, "data3": true, "00-1": true, "00-2": true, "00-3": true };
  var rows = Object.keys(entries)
    .filter(function (key) { return !Object.prototype.hasOwnProperty.call(metadataKeys, key); })
    .map(function (key) {
      var values = Array.isArray(entries[key]) ? entries[key].slice() : [];
      var row = [key];
      for (var i = 0; i < columns.length - 1; i++) {
        row.push((typeof values[i] === "string") ? values[i] : "");
      }
      return row;
    });

  var container = document.createElement("div");
  container.className = "comando-traducciones";
  document.body.appendChild(container);

  var root = ReactDOM.createRoot(container);

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }

  var tabla = null;
  if (typeof TablaWidget === "function") {
    tabla = TablaWidget({ columns: columns, rows: rows });
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var aceptarLabel = (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar";
    pie = BarraBotonesVentana([{ label: aceptarLabel, onClick: cerrar, className: "is-primary" }]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({
      titulo: (typeof getStr === "function") ? getStr("extra-traducciones") : "Traducciones",
      cuerpo: tabla,
      pie: pie,
      onClose: cerrar,
    });
  } else {
    ventana = (typeof cr === "function" ? cr : React.createElement)("div", null, tabla, pie);
  }

  root.render(ventana);
  return ventana;
}

if (typeof window !== "undefined") {
  window.traduccionesCommand = traduccionesCommand;
  window["traducciones-command"] = traduccionesCommand;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = traduccionesCommand;
}
