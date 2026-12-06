// Widget 2D: gizmo y controles del plano
function crearWidgetGizmo2D(canvas2) {
  var cont = document.createElement("div");
  cont.style.position = "absolute";
  cont.style.top = "10px";
  cont.style.right = "10px";
  cont.style.pointerEvents = "auto";
  cont.style.zIndex = "10";
  cont.style.fontFamily = "sans-serif";
  cont.style.background = "rgba(0,0,0,0.35)";
  cont.style.borderRadius = "6px";
  cont.style.padding = "4px";
  cont.style.display = "none";
  cont.style.flexDirection = "column";
  cont.style.alignItems = "center";
  cont.style.gap = "0.2rem";

  function mkBtn(txt, onClick, w) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = txt;
    btn.className = "button is-small canvas3d-widget-button";
    btn.style.padding = "0.3rem 0.5rem";
    btn.style.fontSize = "0.85rem";
    btn.style.fontWeight = "bold";
    btn.style.minWidth = (w || "2.2rem");
    btn.addEventListener("click", function (e) { e.stopPropagation(); onClick(); });
    return btn;
  }

  var rowTop = document.createElement("div");
  rowTop.style.display = "flex";
  rowTop.style.gap = "0.2rem";
  rowTop.style.justifyContent = "center";
  var btnUp = mkBtn("\u25b2", function () { canvas2.panearVista(0, -20); });
  rowTop.appendChild(btnUp);
  cont.appendChild(rowTop);

  var rowMid = document.createElement("div");
  rowMid.style.display = "flex";
  rowMid.style.gap = "0.2rem";
  rowMid.style.justifyContent = "center";
  var btnLeft = mkBtn("\u25c0", function () { canvas2.panearVista(-20, 0); });
  var btnFit = mkBtn("\u2302", function () { canvas2.resetearVista(); }, "2.6rem");
  var btnRight = mkBtn("\u25b6", function () { canvas2.panearVista(20, 0); });
  rowMid.appendChild(btnLeft);
  rowMid.appendChild(btnFit);
  rowMid.appendChild(btnRight);
  cont.appendChild(rowMid);

  var rowBot = document.createElement("div");
  rowBot.style.display = "flex";
  rowBot.style.gap = "0.2rem";
  rowBot.style.justifyContent = "center";
  var btnDown = mkBtn("\u25bc", function () { canvas2.panearVista(0, 20); });
  rowBot.appendChild(btnDown);
  cont.appendChild(rowBot);

  var rowPlane = document.createElement("div");
  rowPlane.style.display = "flex";
  rowPlane.style.gap = "0.2rem";
  rowPlane.style.justifyContent = "center";
  rowPlane.style.marginTop = "0.2rem";
  var btnXYZ = mkBtn("XYZ", function () { (canvas2._visorCtx && canvas2._visorCtx.cambiarOrientacionPlano && canvas2._visorCtx.cambiarOrientacionPlano()); }, "2.6rem");
  var btnArriba = mkBtn("\u25b2P", function () { (canvas2._visorCtx && canvas2._visorCtx.moverPlanoArriba && canvas2._visorCtx.moverPlanoArriba()); });
  var btnAbajo = mkBtn("\u25bcP", function () { (canvas2._visorCtx && canvas2._visorCtx.moverPlanoAbajo && canvas2._visorCtx.moverPlanoAbajo()); });
  rowPlane.appendChild(btnXYZ);
  rowPlane.appendChild(btnArriba);
  rowPlane.appendChild(btnAbajo);
  cont.appendChild(rowPlane);

  // Fila: zoom - / + y ajustar vista.
  var rowZoom = document.createElement("div");
  rowZoom.style.display = "flex";
  rowZoom.style.gap = "0.2rem";
  rowZoom.style.justifyContent = "center";
  rowZoom.style.marginTop = "0.2rem";
  var btnMinus = mkBtn("-", function () { canvas2.alejar(); });
  var btnPlus = mkBtn("+", function () { canvas2.acercar(); });
  var btnFit2 = mkBtn("⌂", function () { canvas2.resetearVista(); });
  rowZoom.appendChild(btnMinus);
  rowZoom.appendChild(btnPlus);
  rowZoom.appendChild(btnFit2);
  cont.appendChild(rowZoom);

  var btnRef = mkBtn("Referencia", function () {
    if (typeof window === "undefined") return;
    window.__panelDerechoVisible = (typeof window.__panelDerechoVisible === "undefined") ? true : window.__panelDerechoVisible;
    window.__panelDerechoVisible = !window.__panelDerechoVisible;
    var panelDerechoVisible = window.__panelDerechoVisible;
    var canvases = window.__visorCanvases || {};
    var refs = window.__visorRefs || {};
    var vrWrap = (canvases.vr && canvases.vr.wrapper) ? canvases.vr.wrapper : null;
    var divNode = refs.divider || null;
    if (vrWrap && vrWrap.parentElement) vrWrap.parentElement.style.display = panelDerechoVisible ? "" : "none";
    if (divNode) divNode.style.display = panelDerechoVisible ? "" : "none";
    if (panelDerechoVisible) {
      if (refs.v2 && refs.vr) { refs.v2.style.flex = "1"; refs.vr.style.flex = "1"; }
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("visor-2d-panel", 0.5);
      if (canvases.vr) canvases.vr.redimensionar();
    } else {
      if (refs.v2) refs.v2.style.flex = "1 1 100%";
    }
    if (canvases.v2) canvases.v2.redimensionar();
    (canvas2._visorCtx && canvas2._visorCtx.redibujarVisor && canvas2._visorCtx.redibujarVisor());
    btnRef.textContent = panelDerechoVisible ? "Referencia" : "Referencia (oculto)";
  }, "6rem");
  btnRef.style.marginTop = "0.2rem";
  cont.appendChild(btnRef);

  canvas2._gizmo2DWidget = cont;
  if (canvas2.wrapper && typeof canvas2.wrapper.appendChild === "function") {
    canvas2.wrapper.appendChild(cont);
  }
  return cont;
}