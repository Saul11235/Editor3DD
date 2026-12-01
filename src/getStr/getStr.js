// Wrapper de getStr que respeta la variable del kernel get_str.

function getStr(key) {
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" && Kernel.vars("get_str") === true) {
    if (typeof getStr_lang === "function") {
      return getStr_lang(key);
    }
    return (typeof lang !== "undefined" && lang && lang.getStr_lang) ? lang.getStr_lang(key) : key;
  }

  if (key === "KEYDEEJEMPLO") {
    return "???-KEYDEEJMPLO-???";
  }

  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var vars = Kernel.vars();
    if (vars && Object.prototype.hasOwnProperty.call(vars, key)) {
      return key;
    }
  }

  return "???-" + key + "-???";
}

if (typeof lang !== "undefined" && lang) {
  lang.getStr = getStr;
}
if (typeof window !== "undefined") {
  window.getStr = getStr;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = getStr;
}
