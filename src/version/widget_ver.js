// Widget de texto con la version de la aplicacion.

function widget_ver() {
  var v = (typeof version === "string" && version.trim() !== "") ? version : "0.0.0";
  return React.createElement("span", { className: "widget-ver is-size-6" }, "ver. " + v);
}

if (typeof window !== "undefined") {
  window.widget_ver = widget_ver;
  window.WidgetVer = widget_ver;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = widget_ver;
}
