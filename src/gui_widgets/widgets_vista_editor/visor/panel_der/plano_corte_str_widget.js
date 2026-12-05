// Widget: ecuacion del plano de corte
function crearWidgetPlanoCorteStr(canvas2) {
  var cont = document.createElement("div");
  cont.style.position = "absolute";
  cont.style.bottom = "130px";
  cont.style.left = "10px";
  cont.style.pointerEvents = "auto";
  cont.style.zIndex = "10";
  cont.style.fontFamily = "sans-serif";

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "button is-small canvas3d-widget-button";
  btn.style.padding = "0.25rem 0.5rem";
  btn.style.fontSize = "0.75rem";
  btn.style.fontWeight = "bold";
  btn.style.maxWidth = "180px";
  btn.style.overflow = "hidden";
  btn.style.textOverflow = "ellipsis";
  btn.style.whiteSpace = "nowrap";

  function actualizar() {
    var val = "";
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      val = Kernel.vars("plano-corte-str");
      if (typeof val !== "string") val = (val == null) ? "" : String(val);
    }
    btn.textContent = val || "plano de corte";
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (typeof ejecutar_comando === "function") ejecutar_comando("CORTE-2D");
  });

  cont.appendChild(btn);
  canvas2._planoCorteStrWidget = cont;
  canvas2._planoCorteStrUpdate = actualizar;
  if (canvas2.wrapper && typeof canvas2.wrapper.appendChild === "function") {
    canvas2.wrapper.appendChild(cont);
  }
  actualizar();
  return cont;
}
