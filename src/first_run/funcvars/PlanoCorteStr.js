// Variable dinamica: ecuacion del plano de corte como string.

function planoCorteStrFn() {
  var plano = null;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    plano = Kernel.vars("plano-corte");
  }
  if (typeof plano_corte_str === "function") {
    return plano_corte_str(plano);
  }
  return "";
}

if (typeof nueva_funcvar === "function") {
  nueva_funcvar("plano-corte-str", planoCorteStrFn);
} else if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
  Kernel.vars("plano-corte-str", planoCorteStrFn);
}

if (typeof window !== "undefined") {
  window.planoCorteStrFn = planoCorteStrFn;
  window["plano-corte-str-fn"] = planoCorteStrFn;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = planoCorteStrFn;
}
PY