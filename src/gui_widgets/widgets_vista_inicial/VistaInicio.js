function VistaInicio() {
  return React.createElement("div", null,
    React.createElement("section", { className: "hero is-link", style: { minHeight: "25vh", position: "relative" } },
      React.createElement("div", { className: "hero-body", style: { padding: "0.75rem" } },
        React.createElement("div", { className: "container is-fluid" },
          React.createElement("div", { className: "is-flex is-justify-content-flex-end", style: { gap: "0.25rem", position: "absolute", top: "0.5rem", right: "0.5rem", zIndex: 2 } },
            typeof BotonIdioma === "function" ? React.createElement(BotonIdioma) : null,
            typeof BotonTema === "function" ? React.createElement(BotonTema) : null
          ),
          React.createElement("div", { className: "has-text-centered", style: { paddingTop: "2rem" } },
            typeof app_logo_1 === "function" ? React.createElement(app_logo_1) : null,
            typeof widget_ver === "function" ? widget_ver() : null,
            React.createElement("div", { className: "has-text-centered mt-4", style: { maxWidth: "70%", margin: "0 auto", lineHeight: 1.6 } },
              typeof RichSpan === "function" ? RichSpan([
                "Saludo-1",
                { key: "autor", bold: true, href: "https://edwinsaul.com", className: "has-text-weight-bold is-underlined has-text-info" },
                "Saludo-2",
                { key: "nombre-core", bold: true, href: "https://frame3dd.sourceforge.net/", className: "has-text-weight-bold is-underlined has-text-info" },
                "Saludo-3",
                { key: "Saludo-4", bold: true, command: "HOLAMUNDO", className: "has-text-weight-bold is-underlined has-text-info" }
              ]) : null
            ),
            React.createElement("div", { className: "buttons is-centered is-flex-wrap-wrap mt-4" },
              React.createElement("button", {
                className: "button is-primary",
                onClick: function () {
                  if (typeof nuevoModeloCommand === "function") nuevoModeloCommand();
                  if (typeof Ventana === "function") {
                    var container = document.createElement("div");
                    document.body.appendChild(container);
                    var root = ReactDOM.createRoot(container);
                    function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); }
                    var pie = null;
                    if (typeof BarraBotonesVentana === "function") {
                      var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
                      pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
                    }
                    root.render(Ventana({ titulo: (typeof getStr === "function") ? getStr("inicio-nuevo") : "Crear Nuevo", cuerpo: React.createElement("p", null, "Nuevo modelo creado."), pie: pie, onClose: cerrar }));
                  }
                }
              }, (typeof getStr === "function") ? getStr("inicio-nuevo") : "Crear Nuevo"),
              React.createElement("button", {
                className: "button is-light",
                onClick: function () {
                  if (typeof abrirModeloCommand === "function") abrirModeloCommand();
                  else if (typeof ejecutar_comando === "function") ejecutar_comando("ABRIR");
                }
              }, (typeof getStr === "function") ? getStr("inicio-abrir-3dd") : "Abrir 3DD"),
              React.createElement("button", {
                className: "button is-light",
                onClick: function () {
                  if (typeof abrirModeloEmbebido === "function") abrirModeloEmbebido("exA.3dd");
                }
              }, (typeof getStr === "function") ? getStr("inicio-plantilla") : "Nuevo desde plantilla")
            ),
            (typeof ContinuarEditando === "function") ? ContinuarEditando() : null
          )
        )
      )
    ),
    React.createElement("section", { className: "section" },
      React.createElement("div", { className: "container is-fluid" },
        typeof VistaArchivos3DD === "function" ? React.createElement(VistaArchivos3DD) : null
      )
    ),
    React.createElement("footer", { className: "footer has-background-link has-text-white" },
      React.createElement("div", { className: "content has-text-centered" },
        React.createElement("p", { className: "has-text-weight-bold" }, (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" ? Kernel.vars("nombre-app") : "Editor3DD") + " v.0.1"),
        React.createElement("p", null,
          "hecho por ",
          React.createElement("a", { href: "https://edwinsaul.com", target: "_blank", rel: "noopener noreferrer", className: "has-text-white is-underlined" }, (typeof getStr === "function") ? getStr("autor") : "Edwin Saul")
        ),
        typeof widget_ver === "function" ? widget_ver() : null
      )
    )
  );
}

if (typeof window !== "undefined") {
  window.VistaInicio = VistaInicio;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = VistaInicio;
}
