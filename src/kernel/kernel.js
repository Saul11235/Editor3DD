// Kernel del Editor3DD.
// Gestor de variables en memoria y sistema de comandos.
// Por defecto esta vacio: las variables y comandos se registran en first_run.

console.log("hola desde el kernel");

// Registro compartido de comandos.
if (typeof window !== "undefined") {
  window.CommandRegistry = window.CommandRegistry || { commands: {} };
}

// Kernel principal: solo variables del programa.
const Kernel = (function () {
  // Variables guardadas (incluye flags/estado unificados).
  const _vars = {};

  // Registro de comandos disponibles para Kernel-help.
  const _commands = {};

  // Registra un comando del kernel (help).
  function register(name, fn, description) {
    _commands[String(name).toUpperCase()] = { fn: fn, description: description || "" };
  }

  // Gestiona variables: get/set.
  // Si una variable guarda una funcion, se ejecuta al leerla (var dinamica).
  function vars(key, value) {
    if (arguments.length === 0) {
      var copia = {};
      Object.keys(_vars).forEach(function (k) {
        var v = _vars[k];
        copia[k] = (typeof v === "function") ? v() : v;
      });
      return copia;
    }
    if (arguments.length === 1) {
      var v = _vars[key];
      return (typeof v === "function") ? v() : v;
    }
    _vars[key] = value;
    return (typeof value === "function") ? value() : value;
  }

  // Lista comandos registrados.
  function help() {
    return Object.keys(_commands).map(function (name) {
      return name + ": " + _commands[name].description;
    });
  }

  const api = {
    vars: vars,
    help: help,
    register: register,
  };

  // Alias con guion para navegador.
  if (typeof window !== "undefined") {
    window["Kernel-vars"] = vars;
    window["Kernel-help"] = help;
  }

  return api;
})();

// Mapa interno de fallos repetidos por comando.
var _panicFailures = {};

// Contador de intentos fallidos antes de panico por comando.
var PANIC_FAILURE_THRESHOLD = 3;

// Reinicia el estado de panico tras una recuperacion total.
function funcion_panico(mensaje, contexto) {
  console.log("KERNEL PANIC: " + (mensaje || "fallo no recuperable"));
  console.error(contexto);

  // Intenta salvar el estado actual.
  try {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var snapshot = Kernel.vars();
      if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.set === "function") {
        Memoria.set("kernel_panic_snapshot", snapshot);
      } else if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem("kernel_panic_snapshot", JSON.stringify(snapshot));
      }
    }
  } catch (e) {}

  // Muestra el problema al usuario.
  try {
    if (typeof window !== "undefined" && typeof window.alert === "function") {
      window.alert("KERNEL PANIC\n" + (mensaje || "fallo no recuperable") + "\nLa aplicacion se reiniciara.");
    }
  } catch (e) {}

  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("kernel-panic-count", 5);
  }
  _panicFailures = {};

  // Reinicia todo.
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") {
    window.location.reload();
  } else if (typeof refresh === "function") {
    refresh();
  }

  return { ok: false, panic: true, mensaje: mensaje || "" };
}

// Ejecuta un comando registrado por nombre con argumentos.
function kernel(comando) {
  var args = Array.prototype.slice.call(arguments, 1);

  if (typeof window === "undefined" || !window.CommandRegistry || !window.CommandRegistry.commands) {
    console.log("Comando: " + comando + " desconocido");
    return { ok: false, comando: comando, error: "Registro de comandos no disponible" };
  }

  // Busqueda por version en mayusculas.
  var registro = window.CommandRegistry.commands;
  var clave = String(comando).toUpperCase();
  var entrada = registro[clave];
  if (!entrada || typeof entrada.fn !== "function") {
    console.log("Comando: " + comando + " desconocido");
    var unknownFailures = (_panicFailures[clave] || 0) + 1;
    _panicFailures[clave] = unknownFailures;
    if (unknownFailures >= PANIC_FAILURE_THRESHOLD) {
      _panicFailures[clave] = 0;
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
        var currentCount = Kernel.vars("kernel-panic-count");
        if (typeof currentCount !== "number") currentCount = 5;
        Kernel.vars("kernel-panic-count", currentCount - 1);
        console.log("KERNEL PANIC: Comando desconocido repetido: " + comando + " (restantes: " + Kernel.vars("kernel-panic-count") + ")");
        if (Kernel.vars("kernel-panic-count") <= 0) {
          return funcion_panico("Comando desconocido repetido: " + comando, null);
        }
      }
    }
    return { ok: false, comando: comando, error: "Comando no encontrado: " + comando };
  }

  console.log("Ejecutando comando: " + clave + (args.length ? " " + args.join(" ") : ""));

  try {
    var resultado = entrada.fn.apply(null, args);
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("kernel-panic-count", 5);
    }
    delete _panicFailures[clave];
    return { ok: true, comando: comando, resultado: resultado };
  } catch (error) {
    var commandFailures = (_panicFailures[clave] || 0) + 1;
    _panicFailures[clave] = commandFailures;
    if (commandFailures >= PANIC_FAILURE_THRESHOLD) {
      _panicFailures[clave] = 0;
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
        var panicCount = Kernel.vars("kernel-panic-count");
        if (typeof panicCount !== "number") panicCount = 5;
        Kernel.vars("kernel-panic-count", panicCount - 1);
        console.log("KERNEL PANIC: Fallo repetido del comando: " + comando + " (restantes: " + Kernel.vars("kernel-panic-count") + ")");
        if (Kernel.vars("kernel-panic-count") <= 0) {
          return funcion_panico("Fallo repetido del comando: " + comando, error);
        }
      }
    }
    return {
      ok: false,
      comando: comando,
      error: (error && error.message) ? error.message : String(error),
    };
  }
}

if (typeof window !== "undefined") {
  window.Kernel = Kernel;
  window.kernel = kernel;
  window["kernel-execute"] = kernel;
  // Alias de ejecucion de comandos.
  window.ejecutar_comando = kernel;
  window["ejecutar-comando"] = kernel;
  window.funcion_panico = funcion_panico;
  window["funcion-panico"] = funcion_panico;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { Kernel: Kernel, kernel: kernel, funcion_panico: funcion_panico };
}
