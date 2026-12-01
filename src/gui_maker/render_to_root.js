// Renderiza uno o varios widgets en el contenedor #root usando un root unico.

function render_to_root() {
  var args = Array.prototype.slice.call(arguments);
  var list = [];
  args.forEach(function (item) {
    if (Array.isArray(item)) {
      list = list.concat(item);
    } else {
      list.push(item);
    }
  });
  if (list.length === 0 && args.length === 1 && args[0] == null) {
    list = [];
  }

  var children = list.map(function (widget) {
    if (typeof widget === "function") {
      return React.createElement(widget);
    }
    return widget;
  });

  var containerNode = (typeof document !== "undefined") ? document.getElementById("root") : null;
  if (!containerNode && typeof document !== "undefined") {
    containerNode = document.createElement("div");
    containerNode.id = "root";
    document.body.appendChild(containerNode);
  }

  if (typeof window !== "undefined" && !window._appRoot && typeof ReactDOM !== "undefined" && typeof ReactDOM.createRoot === "function" && containerNode) {
    window._appRoot = ReactDOM.createRoot(containerNode);
  }

  var element = React.createElement.apply(React, [React.Fragment, null].concat(children));

  try {
    if (typeof window !== "undefined" && window._appRoot) {
      window._appRoot.render(element);
    } else if (typeof ReactDOM !== "undefined" && typeof ReactDOM.render === "function" && containerNode) {
      ReactDOM.render(React.createElement("div", null, children), containerNode);
    }
  } catch (e) {
    if (typeof funcion_panico === "function") {
      funcion_panico("Error en render_to_root", e);
    } else {
      console.error(e);
    }
  }
}

if (typeof window !== "undefined") {
  window.render_to_root = render_to_root;
  window["render-to-root"] = render_to_root;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = render_to_root;
}
