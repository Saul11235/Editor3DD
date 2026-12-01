function VistaEditor() {
  return React.createElement("div", { className: "vista-editor is-flex is-flex-direction-column", style: { height: "100vh", minHeight: "100vh", overflow: "hidden" } },
    typeof Navbar === "function" ? React.createElement(Navbar) : null,
    typeof Visor === "function" ? React.createElement(Visor) : null
  );
}

if (typeof window !== "undefined") {
  window.VistaEditor = VistaEditor;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = VistaEditor;
}
