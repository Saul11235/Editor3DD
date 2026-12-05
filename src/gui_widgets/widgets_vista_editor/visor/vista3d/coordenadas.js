// Widget: sistema de coordenadas 3D
function crearWidgetCoordenadas(canvas, canvasKey) {
  var key = canvasKey || "v3";
  var tam = Math.max(16, Math.min(30, Math.floor(((canvas && canvas.ancho) || 320) / 10)));
  var lado = tam * 2 + 40;
  var cont = document.createElement("div");
  cont.style.position = "absolute";
  cont.style.bottom = "10px";
  cont.style.left = "10px";
  cont.style.width = lado + "px";
  cont.style.height = lado + "px";
  cont.style.pointerEvents = "none";
  cont.style.zIndex = "10";
  cont.style.fontFamily = "sans-serif";

  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", lado);
  svg.setAttribute("height", lado);
  svg.setAttribute("viewBox", "0 0 " + lado + " " + lado);
  cont.appendChild(svg);

  var cx = lado / 2, cy = lado / 2;
  var escala = (lado * 0.30) / tam;
  svg.style.overflow = "visible";

  function actualizar() {
    // Usar el canvas actual del registro global (evita referencias stale tras re-render).
    var c = (typeof window !== "undefined" && window.__visorCanvases && window.__visorCanvases[key]) ? window.__visorCanvases[key] : canvas;
    if (!c || !c._proyectar) return;
    cont.style.display = (c.widgetsOcultos) ? "none" : (c._sistemaCoordenadasActivo ? "block" : "none");

    var t = (typeof c.theta === "number") ? c.theta : 0;
    var p = (typeof c.phi === "number") ? c.phi : 0.8;
    var r = (typeof c.roll === "number") ? c.roll : 0;
    var _th = t + (c.volteo ? Math.PI : 0);
    var _ph = p + (c.volteo ? Math.PI : 0);
    var cosT = Math.cos(_th), sinT = Math.sin(_th);
    var cosP = Math.cos(_ph), sinP = Math.sin(_ph);
    var cosR = Math.cos(r), sinR = Math.sin(r);
    var flipH = !!c._flipHorizontal;
    var flipV = !!c._flipVertical;

    function proyectar3D(x, y, z) {
      var x1 = x * cosT + y * sinT;
      var y1 = -x * sinT + y * cosT;
      var z1 = z;
      var x2 = x1 * cosP - z1 * sinP;
      var y2 = y1;
      var z2 = x1 * sinP + z1 * cosP;
      // Aplicar roll.
      var rx = x2 * cosR - y2 * sinR;
      var ry = x2 * sinR + y2 * cosR;
      if (flipH) rx = -rx;
      if (flipV) ry = -ry;
      // Proyeccion ortografica: estable para cualquier orientacion (sin
      // division por perspectiva que pueda dispararse al infinito).
      return {
        x: cx + rx * escala,
        y: cy - ry * escala
      };
    }

    svg.innerHTML = "";

    // Eje X (rojo) - solo si no es perpendicular a la vista.
    var viewDotX = Math.abs(Math.sin(p) * Math.cos(t));
    if (viewDotX < 0.9) {
    var ex = proyectar3D(tam, 0, 0);
      var exLabel = proyectar3D(tam * 1.15, 0, 0);
      var lineaX = document.createElementNS("http://www.w3.org/2000/svg", "line");
      lineaX.setAttribute("x1", cx); lineaX.setAttribute("y1", cy);
      lineaX.setAttribute("x2", ex.x); lineaX.setAttribute("y2", ex.y);
      lineaX.setAttribute("stroke", "#ef4444"); lineaX.setAttribute("stroke-width", "3");
      svg.appendChild(lineaX);
      var txtX = document.createElementNS("http://www.w3.org/2000/svg", "text");
      txtX.setAttribute("x", exLabel.x); txtX.setAttribute("y", exLabel.y + 4);
      txtX.setAttribute("fill", "#ef4444"); txtX.setAttribute("font-weight", "bold");
      txtX.setAttribute("font-size", "12"); txtX.textContent = "X";
      svg.appendChild(txtX);
    }

    // Eje Y (verde) - solo si no es perpendicular a la vista.
    var viewDotY = Math.abs(Math.sin(p) * Math.sin(t));
    if (viewDotY < 0.9) {
    var ey = proyectar3D(0, tam, 0);
      var eyLabel = proyectar3D(0, tam * 1.15, 0);
      var lineaY = document.createElementNS("http://www.w3.org/2000/svg", "line");
      lineaY.setAttribute("x1", cx); lineaY.setAttribute("y1", cy);
      lineaY.setAttribute("x2", ey.x); lineaY.setAttribute("y2", ey.y);
      lineaY.setAttribute("stroke", "#22c55e"); lineaY.setAttribute("stroke-width", "3");
      svg.appendChild(lineaY);
      var txtY = document.createElementNS("http://www.w3.org/2000/svg", "text");
      txtY.setAttribute("x", eyLabel.x); txtY.setAttribute("y", eyLabel.y - 4);
      txtY.setAttribute("fill", "#22c55e"); txtY.setAttribute("font-weight", "bold");
      txtY.setAttribute("font-size", "12"); txtY.textContent = "Y";
      svg.appendChild(txtY);
    }

    // Eje Z (azul) - solo si no es perpendicular a la vista.
    var viewDotZ = Math.abs(Math.cos(p));
    if (viewDotZ < 0.9) {
    var ez = proyectar3D(0, 0, tam);
      var ezLabel = proyectar3D(0, 0, tam * 1.15);
      var lineaZ = document.createElementNS("http://www.w3.org/2000/svg", "line");
      lineaZ.setAttribute("x1", cx); lineaZ.setAttribute("y1", cy);
      lineaZ.setAttribute("x2", ez.x); lineaZ.setAttribute("y2", ez.y);
      lineaZ.setAttribute("stroke", "#3b82f6"); lineaZ.setAttribute("stroke-width", "3");
      svg.appendChild(lineaZ);
      var txtZ = document.createElementNS("http://www.w3.org/2000/svg", "text");
      txtZ.setAttribute("x", ezLabel.x); txtZ.setAttribute("y", ezLabel.y - 4);
      txtZ.setAttribute("fill", "#3b82f6"); txtZ.setAttribute("font-weight", "bold");
      txtZ.setAttribute("font-size", "12"); txtZ.textContent = "Z";
      svg.appendChild(txtZ);
    }
  }

  canvas._coordWidget = cont;
  canvas._coordWidgetUpdate = actualizar;
  cont.appendChild(svg);
  if (canvas.wrapper && typeof canvas.wrapper.appendChild === "function") {
    canvas.wrapper.appendChild(cont);
  }
  actualizar();
}
