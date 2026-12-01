// Visor 3D para el editor con soporte 2D/3D.

function Visor() {
  var refs = { v3: null, v2: null, vr: null, split: null, single: null, divider: null };
  var canvases = { v3: null, v2: null, vr: null };
  var modo2D = false;

  function poblarCanvas(canvas, modelo) {
    if (!canvas) return;
    canvas.limpiar();
    if (modelo && Array.isArray(modelo.nodos) && modelo.nodos.length) {
      var nodeMap = {};
      modelo.nodos.forEach(function (n) { nodeMap[n.id] = n; });
      (modelo.elementos || []).forEach(function (e) {
        var a = nodeMap[e.n1];
        var b = nodeMap[e.n2];
        if (a && b) canvas.agregarLinea({ x: a.x, y: a.y, z: a.z }, { x: b.x, y: b.y, z: b.z });
      });
      (modelo.nodos || []).forEach(function (n) {
        canvas.agregarPunto(n.x, n.y, n.z, null, 3);
      });
    } else {
      var s = 1;
      var verts = [[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]];
      var edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      edges.forEach(function (e) { canvas.agregarLinea(verts[e[0]], verts[e[1]]); });
    }
    canvas.renderizar();
  }

  function modeloActual() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      return Kernel.vars("ModeloActual");
    }
    return null;
  }

  function crearSwapWidget(canvas, texto, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = texto;
    btn.className = "button is-small canvas3d-widget-button";
    btn.style.padding = "0.5rem 0.75rem";
    btn.style.fontSize = "1rem";
    btn.style.fontWeight = "bold";
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      onClick();
    });
    if (canvas && typeof canvas.agregarWidget === "function") {
      canvas.agregarWidget("topLeft", btn);
    }
    return btn;
  }

  function initCanvas(node, key) {
    if (!node || node._canvas3d) return;
    node._canvas3d = true;
    var ancho = node.clientWidth || 320;
    var alto = node.clientHeight || 240;
    if (ancho < 50) ancho = 320;
    if (alto < 50) alto = 240;
    var canvas = new Canvas3D(node, { ancho: ancho, alto: alto, limiteEtiquetas: 100 });
    canvases[key] = canvas;
    if (typeof window !== "undefined") {
      window.__visorCanvas = canvas;
      window.__visorCanvases = canvases;
    }
    poblarCanvas(canvas, modeloActual());

    if (key === "v3") {
      crearSwapWidget(canvas, "2D", function () { activar2D(); });
    }
    if (key === "v2") {
      crearSwapWidget(canvas, "3D", function () { activar3D(); });
    }
  }

  function activar2D() {
    modo2D = true;
    if (refs.single) refs.single.style.display = "none";
    if (refs.split) refs.split.style.display = "flex";
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("Modo2D", true);
      Kernel.vars("Modo3D", false);
    }
    if (canvases.v2) canvases.v2.renderizar();
    if (canvases.vr) canvases.vr.renderizar();
  }

  function activar3D() {
    modo2D = false;
    if (refs.split) refs.split.style.display = "none";
    if (refs.single) refs.single.style.display = "block";
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("Modo2D", false);
      Kernel.vars("Modo3D", true);
    }
    if (canvases.v3) canvases.v3.renderizar();
  }

  function bindDivider(node) {
    if (!node || node._dividerBound) return;
    node._dividerBound = true;
    var startX = 0;
    var startLeftWidth = 0;
    var dragging = false;

    node.addEventListener("mousedown", function (e) {
      dragging = true;
      startX = e.clientX;
      if (refs.v2 && refs.v2.parentElement) {
        startLeftWidth = refs.v2.getBoundingClientRect().width;
      }
      e.preventDefault();
    });

    var onMove = function (e) {
      if (!dragging || !refs.v2 || !refs.vr) return;
      var delta = e.clientX - startX;
      var newLeft = Math.max(80, startLeftWidth + delta);
      var total = (refs.v2.parentElement ? refs.v2.parentElement.getBoundingClientRect().width : 0) - 6;
      if (newLeft > total - 80) newLeft = total - 80;
      refs.v2.style.flex = "0 0 " + newLeft + "px";
      refs.vr.style.flex = "0 0 " + (total - newLeft) + "px";
      if (canvases.v2) canvases.v2.renderizar();
      if (canvases.vr) canvases.vr.renderizar();
    };

    var onUp = function () {
      dragging = false;
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  function bindSplit(node) {
    if (!node || node._splitBound) return;
    node._splitBound = true;
    node.style.display = "none";
  }

  return React.createElement("div", { className: "visor-3d", style: { flex: 1, minHeight: 0, width: "100%", position: "relative", display: "flex", flexDirection: "column" } },
    React.createElement("div", {
      ref: function (node) { refs.single = node; initCanvas(node, "v3"); },
      className: "visor-single",
      style: { flex: 1, minHeight: 0, display: "block" }
    }),
    React.createElement("div", {
      ref: function (node) { refs.split = node; bindSplit(node); },
      className: "visor-split",
      style: { flex: 1, minHeight: 0, display: "none" }
    },
      React.createElement("div", { ref: function (node) { initCanvas(node, "v2"); }, style: { flex: 1, minWidth: 0, height: "100%" } }),
      React.createElement("div", { ref: function (node) { bindDivider(node); }, style: { width: "6px", cursor: "col-resize", background: "#4b5563" } }),
      React.createElement("div", { ref: function (node) { initCanvas(node, "vr"); }, style: { flex: 1, minWidth: 0, height: "100%" } })
    )
  );
}

if (typeof window !== "undefined") {
  window.Visor = Visor;
  window["visor-3d"] = Visor;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Visor;
}
