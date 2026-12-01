function first_run() {
  console.log("first_run: inicializando Editor3DD");

  // Registra variables y comandos por defecto.
  if (typeof add_vars === "function") {
    add_vars();
  }
  if (typeof add_commands === "function") {
    add_commands();
  }

  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    console.log("first_run: vars =", Kernel.vars());
  }
  if (typeof kernel_info === "function") {
    kernel_info();
  }
  if (typeof refresh_gui === "function") {
    refresh_gui();
  } else if (typeof refresh === "function") {
    refresh();
  }
}
