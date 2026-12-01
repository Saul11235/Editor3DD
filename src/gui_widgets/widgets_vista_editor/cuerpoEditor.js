function CuerpoEditor() {
  return React.createElement("div", { className: "box p-3 m-0 is-flex-grow-1 is-fullwidth" }, "cuerpo editor");
}

if (typeof window !== "undefined") {
  window.CuerpoEditor = CuerpoEditor;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = CuerpoEditor;
}
