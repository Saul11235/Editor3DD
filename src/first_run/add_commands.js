// Registro de todos los comandos por defecto del programa.

function add_commands() {
  if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.register !== "function") {
    return false;
  }

  function varsFn(key, value) {
    return Kernel.vars(key, value);
  }

  function helpFn() {
    return Kernel.help();
  }

  function comandoEjemploFn() {
    console.log("hola desde comando");
    return "hola desde comando";
  }

  function holaMundoFn() {
    if (typeof holaMundoCommand === "function") {
      return holaMundoCommand();
    }
    return null;
  }

  function varsFnCommand() {
    if (typeof varsCommand === "function") {
      return varsCommand();
    }
    return null;
  }

  function testsFnCommand() {
    if (typeof testsCommand === "function") {
      return testsCommand();
    }
    return null;
  }

  function comandosFnCommand() {
    if (typeof comandosCommand === "function") {
      return comandosCommand();
    }
    return null;
  }

  function comandoQueVaAFallarFn() {
    if (typeof comando_que_va_a_fallar === "function") {
      return comando_que_va_a_fallar();
    }
    return null;
  }

  function traduccionesFnCommand() {
    if (typeof traduccionesCommand === "function") {
      return traduccionesCommand();
    }
    return null;
  }

  function keystringsFnCommand() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var current = Kernel.vars("get_str");
      Kernel.vars("get_str", !current);
    }
    if (typeof refresh === "function") {
      refresh();
    }
    return Kernel.vars("get_str");
  }

  Kernel.register("Kernel-vars", varsFn, "Gestiona las variables (get/set).");
  Kernel.register("Kernel-help", helpFn, "Lista todos los comandos del kernel.");
  Kernel.register("COMANDO-EJEMPLO", comandoEjemploFn, "Comando de ejemplo.");
  Kernel.register("HOLAMUNDO", holaMundoFn, "Muestra ventana hola mundo.");
  Kernel.register("VARS", varsFnCommand, "Muestra variables del sistema.");
  Kernel.register("TESTS", testsFnCommand, "Muestra estado de tests.");
  Kernel.register("COMANDOS", comandosFnCommand, "Muestra comandos registrados.");
  Kernel.register("TRADUCCIONES", traduccionesFnCommand, "Muestra todas las traducciones.");
  Kernel.register("KEYSTRINGS", keystringsFnCommand, "Cambia get_str entre true y false.");
  Kernel.register("COMANDO_QUE_VA_A_FALLAR", comandoQueVaAFallarFn, "Comando que falla intencionalmente.");

  if (typeof nuevo_comando === "function") {
    nuevo_comando("KERNEL-VARS", "Gestiona las variables (get/set).", ["key", "value"], varsFn);
    nuevo_comando("KERNEL-HELP", "Lista todos los comandos del kernel.", [], helpFn);
    nuevo_comando("COMANDO-EJEMPLO", "Comando de ejemplo.", [], comandoEjemploFn);
    nuevo_comando("HOLAMUNDO", "Muestra ventana hola mundo.", [], holaMundoFn);
    nuevo_comando("VARS", "Muestra variables del sistema.", [], varsFnCommand);
    nuevo_comando("TESTS", "Muestra estado de tests.", [], testsFnCommand);
    nuevo_comando("COMANDOS", "Muestra comandos registrados.", [], comandosFnCommand);
    nuevo_comando("TRADUCCIONES", "Muestra todas las traducciones.", [], traduccionesFnCommand);
    nuevo_comando("KEYSTRINGS", "Cambia get_str entre true y false.", [], keystringsFnCommand);
    nuevo_comando("COMANDO_QUE_VA_A_FALLAR", "Comando que falla intencionalmente.", [], comandoQueVaAFallarFn);
  }

  if (typeof window !== "undefined") {
  window["KERNEL-VARS"] = varsFn;
  window["KERNEL-HELP"] = helpFn;
  window["COMANDO-EJEMPLO"] = comandoEjemploFn;
  window["HOLAMUNDO"] = holaMundoFn;
  window["VARS"] = varsFnCommand;
  window["TESTS"] = testsFnCommand;
  window["COMANDOS"] = comandosFnCommand;
  window["TRADUCCIONES"] = traduccionesFnCommand;
  window["KEYSTRINGS"] = keystringsFnCommand;
  window["COMANDO_QUE_VA_A_FALLAR"] = comandoQueVaAFallarFn;
  }

  if (typeof registrarModeloAppCommands === "function") {
    registrarModeloAppCommands();
  }

  return true;
}

if (typeof window !== "undefined") {
  window.add_commands = add_commands;
  window["add-commands"] = add_commands;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = add_commands;
}
