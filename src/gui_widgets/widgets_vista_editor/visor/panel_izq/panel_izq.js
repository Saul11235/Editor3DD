// Panel izquierdo (2D): vista del plano de corte.
// Widgets: coordenadas (ejes) + gizmo2D (controles del plano).

function setupPanelIzq(canvas, key) {
  if (!canvas) return;
  if (typeof bindCanvasEvents === "function") bindCanvasEvents(canvas);
  if (!canvas._coordWidget) crearWidgetCoordenadas(canvas, key || "v2");
  if (!canvas._gizmo2DWidget) crearWidgetGizmo2D(canvas);
  canvas._sistemaCoordenadasActivo = true;
  if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
  if (canvas._gizmo2DWidgetUpdate) canvas._gizmo2DWidgetUpdate();
}

if (typeof window !== "undefined") {
  window.setupPanelIzq = setupPanelIzq;
  window["setup-panel-izq"] = setupPanelIzq;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = setupPanelIzq;
}
