// Registro de nuevas variables en el Kernel.

// Registra una variable con su valor por defecto.
// variable: nombre de la variable (string).
// valorPorDefecto: valor inicial de la variable.
function nueva_var(variable, valorPorDefecto) {
  if (typeof variable !== "string" || variable.trim() === "") {
    return false;
  }

  if (typeof Kernel === "undefined" || !Kernel) {
    return false;
  }

  if (typeof Kernel.vars === "function") {
    if (Kernel.vars(variable) === undefined) {
      Kernel.vars(variable, valorPorDefecto);
    }
  }

  return true;
}

// Alias de compatibilidad para flags (unificadas como variables).
function nueva_flag(flag, valorPorDefecto) {
  return nueva_var(flag, valorPorDefecto);
}

// Expone las funciones globalmente (con alias con guion).
if (typeof window !== "undefined") {
  window.nueva_var = nueva_var;
  window["nueva-var"] = nueva_var;
  window.nueva_flag = nueva_flag;
  window["nueva-flag"] = nueva_flag;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { nueva_var: nueva_var, nueva_flag: nueva_flag };
}
