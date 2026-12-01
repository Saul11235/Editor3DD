function getColor(key) {
  var colorObj = (typeof color !== "undefined") ? color : ((typeof window !== "undefined") ? window.color : null);
  if (!colorObj || !colorObj.entries || !Object.prototype.hasOwnProperty.call(colorObj.entries, key)) {
    return "";
  }
  var entries = colorObj.entries[key];
  if (!Array.isArray(entries)) {
    return "";
  }

  var idx = 0;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var candidate = Kernel.vars("colorTheme");
    if (typeof candidate === "number" && candidate >= 0 && candidate < entries.length) {
      idx = candidate;
    } else {
      var dark = Kernel.vars("ModoOscuro");
      idx = (dark === false) ? 1 : 0;
    }
  }

  var chosen = entries[idx];
  if (typeof chosen === "string" && chosen.trim() !== "") {
    return chosen;
  }
  for (var i = 0; i < entries.length; i++) {
    if (typeof entries[i] === "string" && entries[i].trim() !== "") {
      return entries[i];
    }
  }
  return (typeof chosen === "string") ? chosen : "";
}

if (typeof color !== "undefined" && color) {
  color.getColor = getColor;
}
if (typeof window !== "undefined") {
  window.getColor = getColor;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = getColor;
}
