// Registro de nuevos comandos en el sistema kernel.

// Registra un comando nuevo.
// comando: nombre del comando (string), por ejemplo "MI-COMANDO".
// descripcion: texto descriptivo del comando.
// args: array con los argumentos esperados (solo referencia, no ejecuta).
// funcion: funcion JS a la que hace referencia el comando.
function nuevo_comando(comando, descripcion, args, funcion) {
  if (typeof window === "undefined" || !window.CommandRegistry) {
    return false;
  }

  if (typeof comando !== "string" || comando.trim() === "") {
    return false;
  }

  if (typeof funcion !== "function") {
    return false;
  }

  var nombre = String(comando).toUpperCase();

  window.CommandRegistry.commands[nombre] = {
    comando: nombre,
    descripcion: descripcion || "",
    args: Array.isArray(args) ? args : [],
    fn: funcion,
  };

  return true;
}

// Expone la funcion globalmente (con alias con guion).
if (typeof window !== "undefined") {
  window.nuevo_comando = nuevo_comando;
  window["nuevo-comando"] = nuevo_comando;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = nuevo_comando;
}
