function SunIcon() {
  return React.createElement("svg", {
    width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
    style: { verticalAlign: "middle" }
  },
    React.createElement("circle", { cx: 12, cy: 12, r: 5 }),
    React.createElement("line", { x1: 12, y1: 1, x2: 12, y2: 3 }),
    React.createElement("line", { x1: 12, y1: 21, x2: 12, y2: 23 }),
    React.createElement("line", { x1: 4.22, y1: 4.22, x2: 5.64, y2: 5.64 }),
    React.createElement("line", { x1: 18.36, y1: 18.36, x2: 19.78, y2: 19.78 }),
    React.createElement("line", { x1: 1, y1: 12, x2: 3, y2: 12 }),
    React.createElement("line", { x1: 21, y1: 12, x2: 23, y2: 12 }),
    React.createElement("line", { x1: 4.22, y1: 19.78, x2: 5.64, y2: 18.36 }),
    React.createElement("line", { x1: 18.36, y1: 5.64, x2: 19.78, y2: 4.22 })
  );
}

function MoonIcon() {
  return React.createElement("svg", {
    width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
    style: { verticalAlign: "middle" }
  },
    React.createElement("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" })
  );
}

function BotonTema() {
  function handleClick() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var current = Kernel.vars("ModoOscuro");
      Kernel.vars("ModoOscuro", !current);
    }
    if (typeof refresh === "function") {
      refresh();
    }
  }
  var dark = false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    dark = !!Kernel.vars("ModoOscuro");
  }
  var label = dark ? "Tema oscuro" : "Tema claro";
  if (typeof getStr === "function") {
    label = dark ? getStr("Tema-2") : getStr("Tema-1");
  }

  return React.createElement("button", { onClick: handleClick, className: "button is-link", "aria-label": label },
    dark ? MoonIcon() : SunIcon()
  );
}

if (typeof window !== "undefined") {
  window.BotonTema = BotonTema;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BotonTema;
}
