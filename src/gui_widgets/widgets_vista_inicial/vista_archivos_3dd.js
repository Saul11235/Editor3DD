// Vista de archivos 3DD embebidos y en memoria.

function VistaArchivos3DD() {
  var embedded = (typeof recursos_3dd === "object" && recursos_3dd) ? Object.keys(recursos_3dd) : [];
  var saved = [];
  if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.list === "function") {
    Memoria.list().forEach(function (k) {
      if (k.indexOf("archivo:") === 0) saved.push(k.slice(8));
    });
  }
  var recientes = (typeof Memoria !== "undefined" && Memoria && typeof Memoria.get === "function") ? (Memoria.get("archivos-recientes", []) || []) : [];
  var ultimo = null;
  if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.get === "function") {
    ultimo = Memoria.get("ultimo-archivo", null);
  }
  if (!ultimo && typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    ultimo = Kernel.vars("NombreArchivo");
  }

  function abrir(nombre, tipo) {
    if (typeof abrirModeloEmbebido === "function" && tipo === "embebido") {
      abrirModeloEmbebido(nombre);
    } else if (typeof abrirModeloPorNombre === "function") {
      var code = (tipo === "embebido" && typeof recursos_3dd === "object" && recursos_3dd) ? (recursos_3dd[nombre] || "") : ((typeof Memoria !== "undefined" && Memoria) ? (Memoria.get("archivo:" + nombre, "") || "") : "");
      abrirModeloPorNombre(nombre, code, tipo);
    }
  }

  function eliminarModeloGuardado(nombre) {
    if (typeof window !== "undefined" && typeof window.confirm === "function") {
      if (!window.confirm("Eliminar " + nombre + "?")) return;
    }
    if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.remove === "function") {
      Memoria.remove("archivo:" + nombre);
    }
    if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.get === "function" && typeof Memoria.set === "function") {
      var recientes = Memoria.get("archivos-recientes", []) || [];
      recientes = recientes.filter(function (x) { return x !== nombre; });
      Memoria.set("archivos-recientes", recientes);
      if (Memoria.get("ultimo-archivo") === nombre) {
        Memoria.remove("ultimo-archivo");
      }
    }
    if (typeof refresh === "function") refresh();
  }
  if (typeof window !== "undefined") window.eliminarModeloGuardado = eliminarModeloGuardado;

  function preview(nombre, tipo) {
    var code = (tipo === "embebido" && typeof recursos_3dd === "object" && recursos_3dd) ? (recursos_3dd[nombre] || "") : ((typeof Memoria !== "undefined" && Memoria) ? (Memoria.get("archivo:" + nombre, "") || "") : "");
    var modelo = null;
    try {
      if (typeof codigo3ddAModelo === "function") modelo = codigo3ddAModelo(code);
    } catch (e) {
      modelo = null;
    }
    var nodoPreview = null;
    if (typeof VistaPreviaModelo === "function") {
      nodoPreview = VistaPreviaModelo(modelo, nombre);
    } else {
      nodoPreview = React.createElement("button", { className: "button is-info is-small m-1", onClick: function () { abrir(nombre, tipo); } }, nombre);
    }

    if (tipo === "memoria") {
      return React.createElement("div", { key: "mem:" + nombre, style: { cursor: "pointer" } },
        VistaPreviaModelo(modelo, nombre, function (n) { eliminarModeloGuardado(n); })
      );
    }

    return React.createElement("div", { key: "emb:" + nombre, style: { cursor: "pointer" } },
      VistaPreviaModelo(modelo, nombre)
    );
  }

  var previewsEmbebidos = embedded.map(function (nombre) { return preview(nombre, "embebido"); });
  var previewsMemoria = saved.map(function (nombre) { return preview(nombre, "memoria"); });
  var previewsRecientes = recientes.map(function (nombre) {
    return preview(nombre, saved.indexOf(nombre) >= 0 ? "memoria" : "embebido");
  });

  return React.createElement("div", { className: "vista-archivos-3dd" },
    React.createElement("h3", { className: "title is-5" }, (typeof getStr === "function") ? getStr("Archivos-3dd") : "Archivos 3DD"),
    ultimo ? React.createElement("p", { className: "mb-2" }, (typeof getStr === "function" ? getStr("Ultimo-abierto") : "Ultimo abierto") + ": " + ultimo) : null,
    React.createElement("h4", { className: "title is-6" }, (typeof getStr === "function") ? getStr("Modelos-memoria") : "En memoria"),
    React.createElement("div", { className: "columns is-mobile is-multiline" }, previewsMemoria.length ? previewsMemoria.map(function (p) { return React.createElement("div", { key: p.key, className: "column is-6-mobile is-6-tablet is-3-desktop" }, p); }) : React.createElement("span", { className: "is-size-7" }, "Sin archivos guardados")),
    React.createElement("h4", { className: "title is-6" }, (typeof getStr === "function") ? getStr("Recientes") : "Recientes"),
    React.createElement("div", { className: "columns is-mobile is-multiline" }, previewsRecientes.length ? previewsRecientes.map(function (p) { return React.createElement("div", { key: p.key, className: "column is-6-mobile is-6-tablet is-3-desktop" }, p); }) : React.createElement("span", { className: "is-size-7" }, "Sin recientes")),
    React.createElement("h4", { className: "title is-6" }, (typeof getStr === "function") ? getStr("Modelos-embebidos") : "Modelos embebidos"),
    React.createElement("div", { className: "columns is-mobile is-multiline" }, previewsEmbebidos.map(function (p) { return React.createElement("div", { key: p.key, className: "column is-6-mobile is-6-tablet is-3-desktop" }, p); }))
  );
}

if (typeof window !== "undefined") {
  window.VistaArchivos3DD = VistaArchivos3DD;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = VistaArchivos3DD;
}
