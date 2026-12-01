// Widget de vista previa de un modelo.

function VistaPreviaModelo(modelo, nombre, onDelete) {
  if (modelo && !Array.isArray(modelo.nodos) && modelo.onDelete) {
    onDelete = modelo.onDelete;
  }
  if (modelo && !Array.isArray(modelo.nodos)) {
    modelo = null;
  }
  if (typeof nombre !== "string") {
    if (nombre && typeof nombre.onDelete === "function") onDelete = nombre.onDelete;
    nombre = null;
  }
  if (!modelo && typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    modelo = Kernel.vars("ModeloActual");
  }
  if (!nombre && typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    nombre = Kernel.vars("NombreArchivo") || Kernel.vars("nombre-archivo");
  }
  nombre = nombre || "modelo.3dd";

  var nodos = (modelo && Array.isArray(modelo.nodos)) ? modelo.nodos : [];
  var elementos = (modelo && Array.isArray(modelo.elementos)) ? modelo.elementos : [];
  var casos = (modelo && Array.isArray(modelo.casosCarga)) ? modelo.casosCarga.length : 0;

  var nodeMap = {};
  nodos.forEach(function (n) { nodeMap[n.id] = n; });

  function proyectar(n) {
    return { x: n.x - n.y, y: (n.x + n.y) / 2 - n.z };
  }

  var puntos = nodos.map(proyectar);
  var minX = 0, maxX = 0, minY = 0, maxY = 0;
  if (puntos.length) {
    minX = puntos[0].x; maxX = puntos[0].x; minY = puntos[0].y; maxY = puntos[0].y;
    puntos.forEach(function (p) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
  }
  var rangeX = maxX - minX || 1;
  var rangeY = maxY - minY || 1;
  var scale = 0.9 / Math.max(rangeX, rangeY);
  var offsetX = (1 - rangeX * scale) / 2;
  var offsetY = (1 - rangeY * scale) / 2;
  function normalizar(p) {
    return { x: (p.x - minX) * scale + offsetX, y: (p.y - minY) * scale + offsetY };
  }
  var vb = "0 0 1 1";

  var darkMode = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" && Kernel.vars("ModoOscuro") === true);
  var baseStroke = darkMode ? "#ffffff" : "#000000";
  var hoverStroke = darkMode ? "#93c5fd" : "#2563eb";

  var lineas = elementos.map(function (e, idx) {
    var a = nodeMap[e.n1];
    var b = nodeMap[e.n2];
    if (!a || !b) return null;
    var pa = normalizar(proyectar(a));
    var pb = normalizar(proyectar(b));
    return React.createElement("line", {
      key: idx,
      x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y,
      stroke: baseStroke, strokeWidth: 1.5, strokeLinecap: "round",
      vectorEffect: "non-scaling-stroke"
    });
  }).filter(function (x) { return x !== null; });

  var svg = React.createElement("svg", {
    viewBox: vb,
    preserveAspectRatio: "xMidYMid meet",
    style: { background: "transparent", display: "block", margin: "0 auto", maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", overflow: "hidden" }
  }, lineas.length ? lineas : React.createElement("text", { x: 0.5, y: 0.5, fontSize: 0.05, fill: "#999", textAnchor: "middle" }, "Sin elementos"));

  return React.createElement("div", {
    className: "vista-previa-modelo box p-2",
    style: { cursor: "pointer", transition: "transform .15s ease, box-shadow .15s ease", textAlign: "center", overflow: "hidden", position: "relative" },
    onMouseEnter: function (e) {
      var dark = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" && Kernel.vars("ModoOscuro") === true);
      e.currentTarget.style.transform = "scale(1.02)";
      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,.2)";
      e.currentTarget.style.backgroundColor = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
      var lineColor = dark ? "#93c5fd" : "#2563eb";
      var lines = e.currentTarget.querySelectorAll("svg line");
      for (var i = 0; i < lines.length; i++) lines[i].setAttribute("stroke", lineColor);
    },
    onMouseLeave: function (e) {
      e.currentTarget.style.transform = "scale(1)";
      e.currentTarget.style.boxShadow = "";
      e.currentTarget.style.backgroundColor = "";
      var lines = e.currentTarget.querySelectorAll("svg line");
      for (var i = 0; i < lines.length; i++) lines[i].setAttribute("stroke", baseStroke);
    },
    onClick: function () {
      if (typeof abrirModeloEmbebido === "function") abrirModeloEmbebido(nombre);
      else if (typeof abrirModeloPorNombre === "function") {
        var code = (typeof recursos_3dd === "object" && recursos_3dd && recursos_3dd[nombre]) ? recursos_3dd[nombre] : "";
        abrirModeloPorNombre(nombre, code, "embebido");
      }
    }
  },
    (typeof onDelete === "function") ? React.createElement("button", {
      className: "button is-danger is-small",
      style: { position: "absolute", top: "0.5rem", left: "0.5rem", zIndex: 3, padding: "0.25rem 0.5rem" },
      onClick: function (e) {
        if (e && typeof e.stopPropagation === "function") e.stopPropagation();
        onDelete(nombre);
      }
    }, (typeof getStr === "function") ? getStr("Eliminar") : "Eliminar") : null,
    React.createElement("div", { style: { aspectRatio: "1 / 1", width: "100%", maxWidth: "120px", margin: "0 auto", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" } }, svg),
    React.createElement("p", { className: "is-size-7 has-text-weight-bold mt-1" }, nombre),
    React.createElement("p", { className: "is-size-7" },
      (typeof getStr === "function" ? getStr("Nodos") : "Nodos") + ": " + nodos.length + " | " +
      (typeof getStr === "function" ? getStr("Elementos") : "Elementos") + ": " + elementos.length + " | " +
      (typeof getStr === "function" ? getStr("Casos-carga") : "Casos de carga") + ": " + casos
    )
  );
}

if (typeof window !== "undefined") {
  window.VistaPreviaModelo = VistaPreviaModelo;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = VistaPreviaModelo;
}
