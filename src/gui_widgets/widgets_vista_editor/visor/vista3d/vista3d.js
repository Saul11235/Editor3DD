// Vista 3D: configura un canvas3D para la vista isometrica 3D.
// Widgets: coordenadas (ejes X/Y/Z) + gizmo3D (cubo biselado).

function setupVista3D(canvas, key) {
  if (!canvas) return;
  if (typeof bindCanvasEvents === "function") bindCanvasEvents(canvas);
  if (!canvas._coordWidget) crearWidgetCoordenadas(canvas, key || "v3");
  if (!canvas._gizmoWidget) crearWidgetGizmo3D(canvas);
  canvas._sistemaCoordenadasActivo = true;
  canvas._gizmo = canvas._gizmo || { activo: true };
  canvas._gizmo.activo = true;
  if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
  if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();
}

if (typeof window !== "undefined") {
  window.setupVista3D = setupVista3D;
  window["setup-vista-3d"] = setupVista3D;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = setupVista3D;
}
