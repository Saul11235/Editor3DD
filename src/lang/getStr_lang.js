


function getStr_lang(key) {
  var langObj = (typeof lang !== "undefined") ? lang : ((typeof window !== "undefined") ? window.lang : null);
  if (!langObj || !langObj.entries || !Object.prototype.hasOwnProperty.call(langObj.entries, key)) {
    return "????" + key + "????";
  }
  var entries = langObj.entries[key];
  if (!Array.isArray(entries)) {
    return "????" + key + "????";
  }

  var idx = 1;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var candidate = Kernel.vars("lang");
    if (typeof candidate === "number" && candidate >= 1) {
      idx = candidate;
    }
  }

  var langIndex = idx - 1;
  if (langIndex < 0 || langIndex >= entries.length) {
    langIndex = 0;
  }
  var chosen = entries[langIndex];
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

if (typeof lang !== "undefined" && lang) {
  lang.getStr_lang = getStr_lang;
}
if (typeof window !== "undefined") {
  window.getStr_lang = getStr_lang;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = getStr_lang;
}
