function GlobeIcon() {
  return React.createElement("svg", {
    width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
    style: { verticalAlign: "middle", marginRight: "0.35rem" }
  },
    React.createElement("circle", { cx: 12, cy: 12, r: 10 }),
    React.createElement("ellipse", { cx: 12, cy: 12, rx: 4, ry: 10 }),
    React.createElement("line", { x1: 2, y1: 12, x2: 22, y2: 12 }),
    React.createElement("line", { x1: 12, y1: 2, x2: 12, y2: 22 })
  );
}

function BotonIdioma() {
  function handleClick() {
    var total = 3;
    if (typeof lang !== "undefined" && lang && lang.meta && Array.isArray(lang.meta.codes)) {
      total = lang.meta.codes.length || total;
    }
    var current = 1;
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var v = Kernel.vars("lang");
      if (typeof v === "number" && v >= 1) current = v;
    }
    var next = current + 1;
    if (next > total) {
      next = 1;
    }
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("lang", next);
    }
    if (typeof refresh === "function") {
      refresh();
    }
  }

  var code = "Idioma";
  if (typeof lang !== "undefined" && lang && lang.meta) {
    var idx = 1;
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var v = Kernel.vars("lang");
      if (typeof v === "number" && v >= 1) idx = v;
    }
    var i = idx - 1;
    if (lang.meta.codes && lang.meta.codes[i]) {
      code = lang.meta.codes[i];
    } else if (lang.meta.names && lang.meta.names[i]) {
      code = lang.meta.names[i];
    }
  }

  return React.createElement("button", { onClick: handleClick, className: "button is-link ml-1", "aria-label": "Idioma" },
    GlobeIcon(),
    React.createElement("span", null, code)
  );
}

if (typeof window !== "undefined") {
  window.BotonIdioma = BotonIdioma;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BotonIdioma;
}
