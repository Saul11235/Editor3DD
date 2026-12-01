// Registro de variables dinamicas (funcvars).

// Registra una var cuyo valor se calcula ejecutando una funcion.
// nombre: nombre de la variable.
// funcion: funcion que devuelve el valor actual de la variable.
function nueva_funcvar(nombre, funcion) {
  if (typeof nombre !== "string" || nombre.trim() === "") {
    return false;
  }
  if (typeof funcion !== "function") {
    return false;
  }
  if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.vars !== "function") {
    return false;
  }

  // Se guarda la funcion como var; Kernel.vars la ejecuta al leerla.
  Kernel.vars(nombre, funcion);
  return true;
}

if (typeof window !== "undefined") {
  window.nueva_funcvar = nueva_funcvar;
  window["nueva-funcvar"] = nueva_funcvar;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = nueva_funcvar;
}
