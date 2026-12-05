// Panel derecho (3D): vista 3D con plano de corte.
// Widgets: coordenadas (ejes) + gizmo3D (cubo) + plano-corte-str (ecuacion del plano).

function setupPanelDer(canvas, key) {
  if (!canvas) return;
  if (typeof bindCanvasEvents === "function") bindCanvasEvents(canvas);
  if (!canvas._coordWidget) crearWidgetCoordenadas(canvas, key || "vr");
  if (!canvas._gizmoWidget) crearWidgetGizmo3D(canvas);
  if (!canvas._planoCorteStrWidget) crearWidgetPlanoCorteStr(canvas);
  canvas._sistemaCoordenadasActivo = true;
  canvas._gizmo = canvas._gizmo || { activo: true };
  canvas._gizmo.activo = true;
  if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
  if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();
  if (canvas._planoCorteStrUpdate) canvas._planoCorteStrUpdate();
}

if (typeof window !== "undefined") {
  window.setupPanelDer = setupPanelDer;
  window["setup-panel-der"] = setupPanelDer;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = setupPanelDer;
}
