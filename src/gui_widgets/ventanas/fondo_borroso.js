// Fondo borroso que cubre todo el viewport.

function FondoBorroso(props) {
  props = props || {};
  var onClick = props.onClick;
  var zIndex = (typeof props.zIndex === "number") ? props.zIndex : 40;

  return cr("div", {
    className: "fondo-borroso",
    onClick: onClick,
    style: {
      position: "fixed",
      inset: "0",
      zIndex: zIndex,
      background: "rgba(0, 0, 0, 0.45)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
    },
  });
}

if (typeof window !== "undefined") {
  window.FondoBorroso = FondoBorroso;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = FondoBorroso;
}
