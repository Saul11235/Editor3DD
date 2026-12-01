function first_run() {

  // Registra variables y comandos por defecto.
  if (typeof add_vars === "function") {
    add_vars();
  }
  if (typeof add_commands === "function") {
    add_commands();
  }

  if (typeof refresh_gui === "function") {
    refresh_gui();
  } else if (typeof refresh === "function") {
    refresh();
  }
}
