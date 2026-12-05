function cerrarMenuNavbar() {
  var burger = document.querySelector(".navbar-burger");
  var menu = document.getElementById("navbarContent");
  if (burger) burger.classList.remove("is-active");
  if (menu) menu.classList.remove("is-active");
}
if (typeof window !== "undefined") window.cerrarMenuNavbar = cerrarMenuNavbar;

function abrirMenuNavbar() {
  var burger = document.querySelector(".navbar-burger");
  var menu = document.getElementById("navbarContent");
  if (burger) burger.classList.add("is-active");
  if (menu) menu.classList.add("is-active");
  setTimeout(function () {
    var handler = function (ev) {
      var target = ev && ev.target;
      var dentro = false;
      if (target && typeof target.closest === "function") {
        if (target.closest("#navbarContent") || target.closest(".navbar-burger")) dentro = true;
      }
      if (!dentro) {
        cerrarMenuNavbar();
        document.removeEventListener("click", handler);
      }
    };
    document.addEventListener("click", handler);
  }, 0);
}

function toggleMenu() {
  var menu = document.getElementById("navbarContent");
  if (menu && menu.classList.contains("is-active")) {
    cerrarMenuNavbar();
  } else {
    abrirMenuNavbar();
  }
}

// Cierra todos los dropdowns del navbar al hacer click fuera de ellos.
if (typeof window !== "undefined" && !window.__navbarDropdownCloseBound) {
  window.__navbarDropdownCloseBound = true;
  document.addEventListener("click", function (ev) {
    var target = ev && ev.target;
    var dentroDropdown = false;
    if (target && typeof target.closest === "function") {
      if (target.closest(".navbar-item.has-dropdown")) dentroDropdown = true;
    }
    if (!dentroDropdown) {
      var abiertos = document.querySelectorAll(".navbar-item.has-dropdown.is-active");
      abiertos.forEach(function (el) { el.classList.remove("is-active"); });
    }
  });
}

function Navbar() {

  var rtl = false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var sentido = Kernel.vars("SentidoLectura");
    if (typeof sentido === "boolean") rtl = sentido;
  }

  var navClass = "navbar is-link mb-0 py-1";

  return React.createElement(
    "nav",
    { className: navClass, dir: rtl ? "rtl" : "ltr", role: "navigation", "aria-label": "main navigation" },
    React.createElement("div", { className: "navbar-brand" },
      React.createElement("a", { className: "navbar-item", href: "#" },
        typeof app_logo_2 === "function" ? React.createElement(app_logo_2) : "Editor3DD"
      ),
      React.createElement("a", {
        role: "button",
        className: "navbar-burger has-text-white",
        "aria-label": "menu",
        "aria-expanded": "false",
        "data-target": "navbarContent",
        onClick: toggleMenu
      },
        React.createElement("span", { "aria-hidden": "true" }),
        React.createElement("span", { "aria-hidden": "true" }),
        React.createElement("span", { "aria-hidden": "true" })
      )
    ),
    React.createElement("div", { id: "navbarContent", className: "navbar-menu" },
       React.createElement("div", { className: "navbar-start" },
         typeof NavbarMenu === "function"
           ? NavbarMenu("Archivo", [
               ["Abrir", "ABRIR"],
               ["Nuevo", "NUEVO"],
               ["Guardar", "GUARDAR"],
               ["Guardar-nombre", "GUARDAR-NOMBRE"],
               ["Renombrar", "RENOMBRAR"],
               [],
               ["Ver-codigo-3dd", "VER-CODIGO-3DD"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Modelo", [
               ["Titulo-modelo", "TITULO-MODELO"],
               ["Unidades", "UNIDADES"],
               [],
               ["Secciones", "SECCIONES"],
               ["Materiales", "MATERIALES"],
               [],
               ["Tabla-nodos", "TABLA-NODOS"],
               ["Tabla-elementos", "TABLA-ELEMENTOS"],
               ["Tabla-restricciones", "TABLA-RESTRICCIONES"],
               [],
               ["Configuracion-estatica", "CONFIGURACION-ESTATICA"],
               ["Configuracion-dinamica", "CONFIGURACION-DINAMICA"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Seleccion", [
               ["Tipo-seleccion", "TIPO-SELECCION"],
               ["Seleccionar-todo", "SELECCIONAR-TODO"],
               ["Filtro-seleccion", "FILTRO-SELECCION"],
               ["Invertir-seleccion", "INVERTIR-SELECCION"],
               [],
               ["Editar-seleccionados", "EDITAR-SELECCIONADOS"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Cargas", [
               ["Casos-carga", "CASOS-CARGA"],
               ["Tabla-cargas", "TABLA-CARGAS"],
               [],
               ["Cargas-nodo", "CARGAS-NODO"],
               ["Cargas-elemento", "CARGAS-ELEMENTO"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Análisis", [
               ["Ejecutar-analisis", "EJECUTAR-ANALISIS"],
               ["Archivos-salida", "ARCHIVOS-SALIDA"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Ver", [
               ["capas", "CAPAS"],
               ["colores", "COLORES"],
               ["corte-2d", "CORTE-2D"]
             ])
           : null,
         typeof NavbarMenu === "function"
           ? NavbarMenu("Extras", [
               ["extra-comandos", "comandos"],
               ["extra-variables", "vars"],
               [],
               ["extras-tests", "tests"],
               ["extra-traducciones", "traducciones"]
             ])
           : null
       ),
      React.createElement("div", { className: "navbar-end" },
        React.createElement("div", { className: "navbar-item" },
          React.createElement("div", { className: "buttons", style: { alignItems: "center", gap: "0.5rem" } },
            React.createElement("button", {
              className: "button is-small is-primary",
              onClick: function () {
                if (typeof ejecutar_comando === "function") ejecutar_comando("RUN");
                else if (typeof runCommand === "function") runCommand();
              }
            }, "Run"),
            React.createElement("button", {
              className: "button is-small",
              onClick: function () {
                if (typeof ejecutar_comando === "function") ejecutar_comando("CASOS-CARGA");
                else if (typeof casosCargaCommand === "function") casosCargaCommand();
                if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
                  Kernel.vars("Modo-actual", "Caso-actual");
                }
              }
            }, (function () {
              var caso = 1;
              if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
                caso = Kernel.vars("Caso-actual") || 1;
              }
              return "Caso " + caso;
            })()),
            React.createElement("span", {
              title: (function () {
                var m = (typeof modeloActual === "function") ? modeloActual() : null;
                return (m && m.titulo) ? m.titulo : "Editor3DD";
              })(),
              onClick: function () {
                if (typeof ejecutar_comando === "function") ejecutar_comando("TITULO-MODELO");
                else if (typeof tituloModeloCommand === "function") tituloModeloCommand();
              },
              style: { cursor: "pointer", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: "bold", padding: "0 0.5rem" }
            }, (function () {
              var m = (typeof modeloActual === "function") ? modeloActual() : null;
              return (m && m.titulo) ? m.titulo : "Editor3DD";
            })()),
            typeof BotonTema === "function" ? React.createElement(BotonTema) : null,
            typeof BotonIdioma === "function" ? React.createElement(BotonIdioma) : null
          )
        )
      )
    )
  );
}

if (typeof window !== "undefined") {
  window.Navbar = Navbar;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Navbar;
}
