// Componente React que renderiza una serie de keys o literales con estilos.

function RichSpan(props) {
  var createElement = (typeof cr === "function") ? cr : React.createElement;

  var items = [];
  if (Array.isArray(props)) {
    items = props;
  } else if (props && Array.isArray(props.items)) {
    items = props.items;
  } else if (arguments.length > 1) {
    items = Array.prototype.slice.call(arguments);
  }

  var langObj = (typeof lang !== "undefined") ? lang : ((typeof window !== "undefined") ? window.lang : null);

  function resolveKernelVar(name) {
    if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.vars !== "function") {
      return null;
    }
    try {
      if (Kernel.vars(name) === undefined) return null;
      var value = Kernel.vars(name);
      return (typeof value === "string") ? value : String(value);
    } catch (e) {
      return null;
    }
  }

  function resolveText(item) {
    if (typeof item === "string") {
      if (langObj && langObj.entries && Object.prototype.hasOwnProperty.call(langObj.entries, item)) {
        return (typeof getStr === "function") ? getStr(item) : item;
      }
      var kernelValue = resolveKernelVar(item);
      if (kernelValue !== null) {
        return kernelValue;
      }
      return item;
    }
    if (item && typeof item === "object") {
      if (item.key) {
        if (langObj && langObj.entries && Object.prototype.hasOwnProperty.call(langObj.entries, item.key)) {
          return (typeof getStr === "function") ? getStr(item.key) : item.key;
        }
        var kernelItemValue = resolveKernelVar(item.key);
        if (kernelItemValue !== null) {
          return kernelItemValue;
        }
        return item.key;
      }
      if (typeof item.text === "string") return item.text;
      if (typeof item.literal === "string") return item.literal;
    }
    return "";
  }

  function renderItem(item, index) {
    var text = resolveText(item);
    var bold = false;
    var href = null;
    var command = null;
    var target = null;
    var className = "";
    var isButton = false;

    if (item && typeof item === "object") {
      bold = (item.bold === true) || (item.style === "bold") || (item.fontWeight === "bold");
      href = item.href || item.url || null;
      command = item.command || item.cmd || null;
      target = item.target || null;
      className = item.className || item.class || "";
      isButton = !!(href || command);
    }

    var classes = (bold ? "has-text-weight-bold " : "") + className;
    classes = classes.trim();

    var style = isButton
      ? { display: "inline-flex", alignItems: "center", height: "1.75rem", verticalAlign: "middle" }
      : { display: "inline", verticalAlign: "baseline" };

    if (item && typeof item === "object" && item.style && typeof item.style === "object") {
      style = Object.assign({}, style, item.style);
    }

    if (href) {
      return createElement("a", {
        key: index,
        href: href,
        target: target || "_blank",
        rel: "noopener noreferrer",
        className: classes,
        style: style,
      }, text);
    }

    if (command) {
      return createElement("span", {
        key: index,
        className: (classes + " is-clickable").trim(),
        style: style,
        onClick: function () {
          if (typeof ejecutar_comando === "function") {
            ejecutar_comando(command);
          } else if (typeof kernel === "function") {
            kernel(command);
          }
        },
      }, text);
    }

    return createElement("span", { key: index, className: classes, style: style }, text);
  }

  var children = [];
  items.forEach(function (item, index) {
    if (index > 0) {
      children.push(" ");
    }
    children.push(renderItem(item, index));
  });

  return createElement("span", { className: "rich-span" }, children);
}

if (typeof window !== "undefined") {
  window.RichSpan = RichSpan;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = RichSpan;
}
