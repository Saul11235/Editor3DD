// Informa por consola las variables y comandos registrados en el Kernel.

function kernel_info() {
  if (typeof Kernel === "undefined" || !Kernel) {
    console.warn("kernel-info: Kernel no disponible");
    return;
  }

  console.group("Kernel info");

  if (typeof Kernel.vars === "function") {
    console.log("Variables:", Kernel.vars());
  }

  if (typeof Kernel.help === "function") {
    console.log("Comandos kernel:", Kernel.help());
  }

  if (typeof window !== "undefined" && window.CommandRegistry && window.CommandRegistry.commands) {
    console.log("Comandos registrados:", Object.keys(window.CommandRegistry.commands));
  }

  console.groupEnd();
}

// No se ejecuta automaticamente: first_run lo llama despues de registrar.

if (typeof window !== "undefined") {
  window.kernel_info = kernel_info;
  window["kernel-info"] = kernel_info;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = kernel_info;
}
