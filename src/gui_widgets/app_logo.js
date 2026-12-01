function obtenerLogoSvg() {
  if (typeof recursos_svg === "object" && recursos_svg && typeof recursos_svg["logo.svg"] === "string") {
    return recursos_svg["logo.svg"];
  }
  if (typeof svg_logo === "string") {
    return svg_logo;
  }
  if (typeof recursos_svg === "object" && recursos_svg) {
    var keys = Object.keys(recursos_svg);
    if (keys.length && typeof recursos_svg[keys[0]] === "string") {
      return recursos_svg[keys[0]];
    }
  }
  return "";
}

function app_logo_1() {
  var svg = obtenerLogoSvg();
  var src = (typeof svg === "string" && svg)
    ? "data:image/svg+xml;utf8," + encodeURIComponent(svg)
    : "";
  return React.createElement("a", {
    href: "https://saul11235.github.io/Editor3DD/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "is-block has-text-centered"
  },
    React.createElement("img", { src: src, alt: "Editor3DD", className: "is-fullwidth" })
  );
}

function app_logo_2() {
  function handleClick() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("VistaInicio", true);
      Kernel.vars("Vista3D", false);
    }
    if (typeof refresh === "function") {
      refresh();
    }
  }
  var svg = obtenerLogoSvg();
  var src = (typeof svg === "string" && svg)
    ? "data:image/svg+xml;utf8," + encodeURIComponent(svg)
    : "";
  return React.createElement("span", {
    className: "is-clickable",
    role: "button",
    onClick: handleClick
  },
    React.createElement("img", { src: src, alt: "Editor3DD" })
  );
}

if (typeof window !== "undefined") {
  window.app_logo_1 = app_logo_1;
  window.app_logo_2 = app_logo_2;
  window.AppLogo1 = app_logo_1;
  window.AppLogo2 = app_logo_2;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { app_logo_1: app_logo_1, app_logo_2: app_logo_2 };
}
