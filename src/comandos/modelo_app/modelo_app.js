// Comandos del modelo en memoria.

function actualizarTituloPagina() {
  if (typeof document === "undefined") return;
  var titulo = "Editor3DD";
  var m = modeloActual();
  if (m && m.titulo) titulo = m.titulo;
  document.title = titulo;
  if (typeof refresh === "function") refresh();
}

function modeloActual() {
  if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.vars !== "function") return null;
  return Kernel.vars("ModeloActual");
}

function marcarArchivoModificado() {
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("archivo-modificado", true);
  }
}

function marcarArchivoGuardado(nombre, ubicacion) {
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("archivo-modificado", false);
    if (nombre) {
      Kernel.vars("nombre-archivo", nombre);
      Kernel.vars("NombreArchivo", nombre);
    }
    if (ubicacion) Kernel.vars("ubicacion-archivo", ubicacion);
  }
}

function tieneModelo() {
  return !!modeloActual();
}

function cerrarVentanasAbiertas() {
  if (typeof window === "undefined") return;
  if (!window.__ventanaContainers) window.__ventanaContainers = [];
  window.__ventanaContainers.forEach(function (c) {
    try { if (c && c.parentNode) c.parentNode.removeChild(c); } catch (e) {}
  });
  window.__ventanaContainers = [];
}
function ventanaModelo(titulo, cuerpo) {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") return null;
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") {
    if (!window.__ventanaContainers) window.__ventanaContainers = [];
    window.__ventanaContainers.push(container);
  }

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
    if (typeof window !== "undefined" && window.__ventanaContainers) {
      window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
    }
  }

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({ titulo: titulo, cuerpo: cuerpo, pie: pie, onClose: cerrar });
  } else {
    ventana = (typeof cr === "function" ? cr : React.createElement)("div", null, cuerpo, pie);
  }
  root.render(ventana);
  return ventana;
}

function tablaModelo(columnas, filas) {
  if (typeof TablaWidget === "function") {
    return TablaWidget({ columns: columnas, rows: filas });
  }
  return null;
}

function textoModelo(texto) {
  return (typeof cr === "function" ? cr : React.createElement)("pre", { style: { maxHeight: "50vh", overflow: "auto", whiteSpace: "pre-wrap", fontSize: "0.85rem" } }, texto);
}

function resumenModelo() {
  var m = modeloActual();
  if (!m) return "No hay modelo en memoria.";
  return "Titulo: " + m.titulo + "\nNodos: " + m.nodos.length + "\nElementos: " + m.elementos.length + "\nCasos de carga: " + m.casosCarga.length;
}

function nuevoModeloCommand() {
  if (typeof crearModelo !== "function") return null;
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var stT = React.useState("Nuevo modelo");
    var titulo = stT[0]; var setTitulo = stT[1];
    var stA = React.useState("nuevo.3dd");
    var archivo = stA[0]; var setArchivo = stA[1];

    function crear() {
      var t = String(titulo || "").trim() || "Nuevo modelo";
      var a = String(archivo || "").trim() || "nuevo.3dd";
      var m = crearModelo(t, "N,mm,ton");
      agregarCasoCarga(m);
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
        Kernel.vars("ModeloEnMemoria", true);
        Kernel.vars("NombreArchivo", a);
        Kernel.vars("ModeloActual", m);
        Kernel.vars("VistaInicio", false);
      }
      marcarArchivoGuardado(a, "");
      if (typeof window !== "undefined" && window.__visorCanvases) {
        Object.keys(window.__visorCanvases).forEach(function (k) {
          var cv = window.__visorCanvases[k];
          if (!cv) return;
          cv.rejillaActiva = true;
          cv.vista = "ortogonal";
          if (typeof cv._actualizarRoll === "function") { cv.roll = 0; cv._actualizarRoll(); }
          if (cv._rejillaBtn) cv._rejillaBtn.textContent = "# ON";
          if (typeof cv.renderizar === "function") cv.renderizar();
        });
      }
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      if (typeof refresh === "function") refresh();
    }

    return React.createElement("div", null,
      React.createElement("div", { style: { marginBottom: "0.5rem" } },
        React.createElement("label", null, "Titulo del modelo: "),
        React.createElement("input", { type: "text", value: titulo, onChange: function (e) { setTitulo(e.target.value); }, style: { width: "100%" } })
      ),
      React.createElement("div", { style: { marginBottom: "0.5rem" } },
        React.createElement("label", null, "Nombre del archivo: "),
        React.createElement("input", { type: "text", value: archivo, onChange: function (e) { setArchivo(e.target.value); }, style: { width: "100%" } })
      ),
      React.createElement("button", { className: "button is-small is-primary", onClick: crear }, "Crear")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Nuevo") : "Nuevo",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function guardarModeloCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo("Guardar", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var nombre = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? Kernel.vars("NombreArchivo") : "modelo.3dd";
  var codigo = (typeof modeloACodigo3dd === "function") ? modeloACodigo3dd(m) : "";
  if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.set === "function") {
    Memoria.set("archivo:" + nombre, codigo);
  }
  marcarArchivoGuardado(nombre, "navegador");
  ventanaModelo((typeof getStr === "function") ? getStr("Guardar") : "Guardar", React.createElement("p", null, "Guardado: " + nombre));
  return true;
}

function guardarNombreCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo("Guardar como...", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var nombre = (typeof window !== "undefined") ? window.prompt("Nombre del archivo:", (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? Kernel.vars("NombreArchivo") : "modelo.3dd") : null;
  if (!nombre) return false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("NombreArchivo", nombre);
  return guardarModeloCommand();
}

function renombrarModeloCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo("Renombrar", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var nombre = (typeof window !== "undefined") ? window.prompt("Nuevo nombre:", (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? Kernel.vars("NombreArchivo") : "modelo.3dd") : null;
  if (!nombre) return false;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("NombreArchivo", nombre);
  marcarArchivoModificado();
  ventanaModelo((typeof getStr === "function") ? getStr("Renombrar") : "Renombrar", React.createElement("p", null, "Renombrado a: " + nombre));
  return true;
}

function verCodigo3ddCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Ver-codigo-3dd") : "Ver codigo 3DD", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var codigo = (typeof modeloACodigo3dd === "function") ? modeloACodigo3dd(m) : "";
  ventanaModelo((typeof getStr === "function") ? getStr("Ver-codigo-3dd") : "Ver codigo 3DD", textoModelo(codigo));
  return true;
}

function tituloModeloCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Titulo-modelo") : "Titulo modelo", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  function TituloBody() {
    var st = React.useState(m.titulo || "");
    var val = st[0];
    var setVal = st[1];
    function guardar() {
      m.titulo = String(val || "").replace(/[\r\n]+/g, " ");
      marcarArchivoModificado();
      if (typeof actualizarTituloPagina === "function") actualizarTituloPagina();
      cerrar();
    }
    return React.createElement("div", null,
      React.createElement("label", { className: "label" }, (typeof getStr === "function") ? getStr("Ingrese-nombre-modelo") : "Ingrese el nombre del modelo"),
      React.createElement("textarea", {
        className: "textarea",
        rows: 4,
        style: { width: "100%", minWidth: "100%", resize: "none", overflowX: "hidden", overflowY: "auto" },
        value: val,
        onChange: function (e) { setVal(e.target.value); }
      }),
      React.createElement("div", { className: "buttons mt-3", style: { display: "flex", width: "100%" } },
        React.createElement("button", { className: "button is-primary", style: { flex: 1 }, onClick: guardar }, (typeof getStr === "function") ? getStr("Aceptar") : "Aceptar"),
        React.createElement("button", { className: "button", style: { flex: 1 }, onClick: cerrar }, (typeof getStr === "function") ? getStr("Cancelar") : "Cancelar")
      )
    );
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Titulo-modelo") : "Titulo modelo",
    cuerpo: React.createElement(TituloBody),
    onClose: cerrar
  }));
  return true;
}

function unidadesModeloCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Unidades") : "Unidades", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var deducido = (typeof deducirUnidadesDelTitulo === "function") ? deducirUnidadesDelTitulo(m.titulo) : { adimensional: true, longitud: "", fuerza: "", masa: "" };

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  function UnidadesBody() {
    var stAdim = React.useState(deducido.adimensional);
    var adim = stAdim[0]; var setAdim = stAdim[1];
    var stL = React.useState(deducido.longitud || (typeof Kernel !== "undefined" && Kernel && Kernel.vars ? Kernel.vars("unidades-longitud") : "") || "");
    var L = stL[0]; var setL = stL[1];
    var stF = React.useState(deducido.fuerza || (typeof Kernel !== "undefined" && Kernel && Kernel.vars ? Kernel.vars("unidades-fuerza") : "") || "");
    var F = stF[0]; var setF = stF[1];
    var stM = React.useState(deducido.masa || (typeof Kernel !== "undefined" && Kernel && Kernel.vars ? Kernel.vars("unidades-masa") : "") || "");
    var M = stM[0]; var setM = stM[1];

    var optsL = (typeof get_unidades === "function") ? get_unidades("longitud") : [];
    var optsF = (typeof get_unidades === "function") ? get_unidades("fuerza") : [];
    var optsM = (typeof get_unidades === "function") ? get_unidades("masa") : [];

    function makeSelect(val, setVal, opts) {
      return React.createElement("select", { className: "input", value: val, disabled: adim, onChange: function (e) { setVal(e.target.value); } },
        React.createElement("option", { value: "" }, "--"),
        opts.map(function (u) { return React.createElement("option", { key: u, value: u }, u); })
      );
    }

    function guardar() {
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
        Kernel.vars("unidades-adimensional", !!adim);
        Kernel.vars("unidades-longitud", adim ? "" : L);
        Kernel.vars("unidades-fuerza", adim ? "" : F);
        Kernel.vars("unidades-masa", adim ? "" : M);
      }
      if (adim) { m.unidades = "adimensional"; }
      else { m.unidades = [F, L, M].filter(function (x) { return !!x; }).join(","); }
      marcarArchivoModificado();
      cerrar();
      ventanaModelo((typeof getStr === "function") ? getStr("Unidades") : "Unidades", React.createElement("p", null, "Unidades actualizadas: " + m.unidades));
    }

    function grabarTitulo() {
      var unidades = adim ? "adimensional" : [F, L, M].filter(function (x) { return !!x; }).join(", ");
      if (typeof grabarUnidadesEnTitulo === "function") {
        m.titulo = grabarUnidadesEnTitulo(m.titulo, unidades);
      } else {
        m.titulo = m.titulo + " (" + unidades + ")";
      }
      marcarArchivoModificado();
      cerrar();
      ventanaModelo((typeof getStr === "function") ? getStr("Unidades") : "Unidades", React.createElement("p", null, "Titulo actualizado: " + m.titulo));
    }

    return React.createElement("div", null,
      React.createElement("p", { style: { fontSize: "0.8rem", color: "#888", marginBottom: "0.5rem" } }, "Titulo: " + m.titulo),
      React.createElement("p", { style: { fontSize: "0.8rem", color: "#888", marginBottom: "0.5rem" } }, "Deducido: " + (deducido.adimensional ? "adimensional" : [deducido.fuerza, deducido.longitud, deducido.masa].filter(Boolean).join(", "))),
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("input", { type: "checkbox", checked: !!adim, onChange: function (e) { setAdim(e.target.checked); } }),
        React.createElement("span", null, "Adimensional")
      ),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("div", null, React.createElement("label", null, "Fuerza"),
          React.createElement("select", { className: "input", value: F, disabled: adim, onChange: function (e) { var v = e.target.value; setF(v); if (typeof defaultLongitud === "function") setL(defaultLongitud(v)); if (typeof defaultMasa === "function") setM(defaultMasa(v)); } },
            React.createElement("option", { value: "" }, "--"),
            optsF.map(function (u) { return React.createElement("option", { key: u, value: u }, u); })
          )
        ),
        React.createElement("div", null, React.createElement("label", null, "Longitud"),
          React.createElement("select", { className: "input", value: L, disabled: adim, onChange: function (e) { var v = e.target.value; setL(v); if (typeof defaultFuerza === "function") setF(defaultFuerza(v)); if (typeof defaultMasa === "function") setM(defaultMasa(F)); } },
            React.createElement("option", { value: "" }, "--"),
            optsL.map(function (u) { return React.createElement("option", { key: u, value: u }, u); })
          )
        ),
        React.createElement("div", null, React.createElement("label", null, "Masa"),
          React.createElement("select", { className: "input", value: M, disabled: adim, onChange: function (e) { setM(e.target.value); } },
            React.createElement("option", { value: "" }, "--"),
            optsM.map(function (u) { return React.createElement("option", { key: u, value: u }, u); })
          )
        )
      ),
      React.createElement("div", { style: { display: "flex", gap: "0.5rem" } },
        React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Guardar"),
        React.createElement("button", { className: "button is-small", onClick: grabarTitulo }, "Grabar unidades en titulo")
      )
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Unidades") : "Unidades",
    cuerpo: React.createElement(UnidadesBody),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function editarGrupoSeccion(grupo) {
  var m = modeloActual();
  if (!m) return false;
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  function Body() {
    var stTipo = React.useState("general");
    var tipo = stTipo[0]; var setTipo = stTipo[1];
    var stP = React.useState({ b: 0.2, h: 0.2, r: 0.1, Ro: 0.1, Ri: 0.05, d: 0.3, bw: 0.2, t: 0.02, w: 0.01 });
    var P = stP[0]; var setP = stP[1];
    var stProps = React.useState({ Ax: grupo.Ax, Asy: grupo.Asy, Asz: grupo.Asz, Jx: grupo.Jx, Iy: grupo.Iy, Iz: grupo.Iz });
    var props = stProps[0]; var setProps = stProps[1];

    function recalc() {
      var sec = null;
      if (tipo === "rectangular") sec = new SeccionRectangular(Number(P.b), Number(P.h));
      else if (tipo === "cuadrada") sec = new SeccionCuadrada(Number(P.b));
      else if (tipo === "circular") sec = new SeccionCircular(Number(P.r));
      else if (tipo === "tubo circular") sec = new SeccionTuboCircular(Number(P.Ro), Number(P.Ri));
      else if (tipo === "I") sec = new SeccionI(Number(P.d), Number(P.bw), Number(P.t), Number(P.w));
      else if (tipo === "T") sec = new SeccionT(Number(P.d), Number(P.bw), Number(P.t), Number(P.w));
      if (sec && typeof sec.getPropiedades === "function") {
        setProps(sec.getPropiedades());
      }
    }

    function guardar() {
      var finalProps = (tipo === "general") ? props : null;
      if (tipo !== "general") {
        var sec = null;
        if (tipo === "rectangular") sec = new SeccionRectangular(Number(P.b), Number(P.h));
        else if (tipo === "cuadrada") sec = new SeccionCuadrada(Number(P.b));
        else if (tipo === "circular") sec = new SeccionCircular(Number(P.r));
        else if (tipo === "tubo circular") sec = new SeccionTuboCircular(Number(P.Ro), Number(P.Ri));
        else if (tipo === "I") sec = new SeccionI(Number(P.d), Number(P.bw), Number(P.t), Number(P.w));
        else if (tipo === "T") sec = new SeccionT(Number(P.d), Number(P.bw), Number(P.t), Number(P.w));
        if (sec) finalProps = sec.getPropiedades();
      }
      if (!finalProps) return;
      m.elementos.forEach(function (e) {
        if (grupo.elementos.indexOf(e.id) >= 0) {
          e.Ax = Number(finalProps.Ax);
          e.Asy = Number(finalProps.Asy);
          e.Asz = Number(finalProps.Asz);
          e.Jx = Number(finalProps.Jx);
          e.Iy = Number(finalProps.Iy);
          e.Iz = Number(finalProps.Iz);
        }
      });
      marcarArchivoModificado();
      cerrar();
      seccionesCommand();
    }

    var tipoOpts = ["general", "rectangular", "cuadrada", "circular", "tubo circular", "I", "T"];
    return React.createElement("div", null,
      React.createElement("p", { style: { fontSize: "0.8rem", marginBottom: "0.5rem" } }, "Elementos: " + grupo.elementos.join(", ")),
      React.createElement("p", { style: { fontSize: "0.8rem", marginBottom: "0.5rem" } }, "Seccion reconocida: " + ((typeof reconstruirSeccion === "function" && reconstruirSeccion(grupo.Ax, grupo.Asy, grupo.Asz, grupo.Jx, grupo.Iy, grupo.Iz, 1e-6)) ? reconstruirSeccion(grupo.Ax, grupo.Asy, grupo.Asz, grupo.Jx, grupo.Iy, grupo.Iz, 1e-6).toString() : "Seccion general")),
      React.createElement("div", { style: { marginBottom: "0.5rem" } },
        React.createElement("label", null, "Tipo: "),
        React.createElement("select", { value: tipo, onChange: function (e) { setTipo(e.target.value); } },
          tipoOpts.map(function (t) { return React.createElement("option", { key: t, value: t }, t); })
        ),
        React.createElement("button", { className: "button is-small", onClick: recalc, style: { marginLeft: "0.5rem" } }, "Calcular")
      ),
      tipo !== "general" ? React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" } },
        (tipo === "rectangular" || tipo === "cuadrada" || tipo === "I" || tipo === "T") ? React.createElement("div", null, React.createElement("label", null, "b"), React.createElement("input", { type: "number", value: (tipo === "cuadrada" ? P.b : (tipo === "rectangular" ? P.b : P.bw)), onChange: function (e) { var v = e.target.value; if (tipo === "cuadrada" || tipo === "rectangular") setP(Object.assign({}, P, { b: v })); else setP(Object.assign({}, P, { bw: v })); } })) : null,
        (tipo === "rectangular" || tipo === "I" || tipo === "T") ? React.createElement("div", null, React.createElement("label", null, "h/d"), React.createElement("input", { type: "number", value: (tipo === "rectangular" ? P.h : P.d), onChange: function (e) { var v = e.target.value; if (tipo === "rectangular") setP(Object.assign({}, P, { h: v })); else setP(Object.assign({}, P, { d: v })); } })) : null,
        (tipo === "circular" || tipo === "tubo circular") ? React.createElement("div", null, React.createElement("label", null, "r/Ro"), React.createElement("input", { type: "number", value: (tipo === "circular" ? P.r : P.Ro), onChange: function (e) { var v = e.target.value; if (tipo === "circular") setP(Object.assign({}, P, { r: v })); else setP(Object.assign({}, P, { Ro: v })); } })) : null,
        (tipo === "tubo circular") ? React.createElement("div", null, React.createElement("label", null, "Ri"), React.createElement("input", { type: "number", value: P.Ri, onChange: function (e) { setP(Object.assign({}, P, { Ri: e.target.value })); } })) : null,
        (tipo === "I" || tipo === "T") ? React.createElement("div", null, React.createElement("label", null, "t"), React.createElement("input", { type: "number", value: P.t, onChange: function (e) { setP(Object.assign({}, P, { t: e.target.value })); } })) : null,
        (tipo === "I" || tipo === "T") ? React.createElement("div", null, React.createElement("label", null, "w"), React.createElement("input", { type: "number", value: P.w, onChange: function (e) { setP(Object.assign({}, P, { w: e.target.value })); } })) : null
      ) : null,
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("div", null, React.createElement("label", null, "Ax"), React.createElement("input", { type: "number", value: props.Ax, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Ax: e.target.value })); } })),
        React.createElement("div", null, React.createElement("label", null, "Asy"), React.createElement("input", { type: "number", value: props.Asy, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Asy: e.target.value })); } })),
        React.createElement("div", null, React.createElement("label", null, "Asz"), React.createElement("input", { type: "number", value: props.Asz, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Asz: e.target.value })); } })),
        React.createElement("div", null, React.createElement("label", null, "Jx"), React.createElement("input", { type: "number", value: props.Jx, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Jx: e.target.value })); } })),
        React.createElement("div", null, React.createElement("label", null, "Iy"), React.createElement("input", { type: "number", value: props.Iy, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Iy: e.target.value })); } })),
        React.createElement("div", null, React.createElement("label", null, "Iz"), React.createElement("input", { type: "number", value: props.Iz, disabled: tipo !== "general", onChange: function (e) { setProps(Object.assign({}, props, { Iz: e.target.value })); } }))
      ),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Guardar")
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Secciones") : "Secciones",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function seccionesCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Secciones") : "Secciones", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var grupos = (typeof agruparElementosPorSeccion === "function") ? agruparElementosPorSeccion(m) : [];
  if (!grupos.length) { ventanaModelo((typeof getStr === "function") ? getStr("Secciones") : "Secciones", React.createElement("p", null, "No hay elementos.")); return false; }

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  function Body() {
    return React.createElement("div", null,
      grupos.map(function (g, i) {
        var desc = "Ax=" + g.Ax + " Iy=" + g.Iy + " Iz=" + g.Iz;
        var rec = (typeof reconstruirSeccion === "function") ? reconstruirSeccion(g.Ax, g.Asy, g.Asz, g.Jx, g.Iy, g.Iz, 1e-6) : false;
        var tituloSec = rec ? rec.toString() : "Seccion general";
        return React.createElement("div", { key: i, style: { padding: "0.35rem", borderBottom: "1px solid rgba(128,128,128,0.25)" } },
          React.createElement("div", null, tituloSec),
          React.createElement("div", null, desc),
          React.createElement("div", { style: { fontSize: "0.8rem", color: "#888" } }, "Elementos: " + g.elementos.join(", ")),
          React.createElement("button", { className: "button is-small", onClick: function () { editarGrupoSeccion(g); } }, "Editar")
        );
      })
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Secciones") : "Secciones",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function editarGrupoMaterial(grupo) {
  var m = modeloActual();
  if (!m) return false;
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  function Body() {
    var stE = React.useState(grupo.E);
    var E = stE[0]; var setE = stE[1];
    var stG = React.useState(grupo.G);
    var G = stG[0]; var setG = stG[1];
    var stD = React.useState(grupo.densidad);
    var D = stD[0]; var setD = stD[1];
    var stMat = React.useState("");
    var mat = stMat[0]; var setMat = stMat[1];

    function aplicarMaterial(nombre) {
      var matStd = (typeof get_material_estandar === "function") ? get_material_estandar(nombre) : null;
      if (matStd) {
        setE(matStd.E);
        setG(matStd.G);
        setD(matStd.densidad);
      }
      setMat(nombre);
    }

    function guardar() {
      m.elementos.forEach(function (e) {
        if (grupo.elementos.indexOf(e.id) >= 0) {
          e.E = Number(E);
          e.G = Number(G);
          e.densidad = Number(D);
        }
      });
      marcarArchivoModificado();
      cerrar();
      materialesCommand();
    }

    var mats = (typeof get_materiales_estandar === "function") ? get_materiales_estandar() : [];
    return React.createElement("div", null,
      React.createElement("p", { style: { fontSize: "0.8rem", marginBottom: "0.5rem" } }, "Elementos: " + grupo.elementos.join(", ")),
      React.createElement("p", { style: { fontSize: "0.8rem", marginBottom: "0.5rem" } }, "Seccion reconocida: " + ((typeof reconstruirSeccion === "function" && reconstruirSeccion(grupo.Ax, grupo.Asy, grupo.Asz, grupo.Jx, grupo.Iy, grupo.Iz, 1e-6)) ? reconstruirSeccion(grupo.Ax, grupo.Asy, grupo.Asz, grupo.Jx, grupo.Iy, grupo.Iz, 1e-6).toString() : "Seccion general")),
      React.createElement("div", { style: { marginBottom: "0.5rem" } },
        React.createElement("label", null, "Material estandar: "),
        React.createElement("select", { value: mat, onChange: function (e) { aplicarMaterial(e.target.value); } },
          React.createElement("option", { value: "" }, "--"),
          mats.map(function (mt) { return React.createElement("option", { key: mt.nombre, value: mt.nombre }, mt.nombre); })
        )
      ),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("div", null, React.createElement("label", null, "E"), React.createElement("input", { type: "number", value: E, onChange: function (e) { setE(e.target.value); } })),
        React.createElement("div", null, React.createElement("label", null, "G"), React.createElement("input", { type: "number", value: G, onChange: function (e) { setG(e.target.value); } })),
        React.createElement("div", null, React.createElement("label", null, "Densidad"), React.createElement("input", { type: "number", value: D, onChange: function (e) { setD(e.target.value); } }))
      ),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Guardar")
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Materiales") : "Materiales",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function materialesCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Materiales") : "Materiales", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var grupos = (typeof agruparElementosPorMaterial === "function") ? agruparElementosPorMaterial(m) : [];
  if (!grupos.length) { ventanaModelo((typeof getStr === "function") ? getStr("Materiales") : "Materiales", React.createElement("p", null, "No hay elementos.")); return false; }

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  function Body() {
    return React.createElement("div", null,
      grupos.map(function (g, i) {
        return React.createElement("div", { key: i, style: { padding: "0.35rem", borderBottom: "1px solid rgba(128,128,128,0.25)" } },
          React.createElement("div", null, "E=" + g.E + " G=" + g.G + " dens=" + g.densidad),
          React.createElement("div", { style: { fontSize: "0.8rem", color: "#888" } }, "Elementos: " + g.elementos.join(", ")),
          React.createElement("button", { className: "button is-small", onClick: function () { editarGrupoMaterial(g); } }, "Editar")
        );
      })
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Materiales") : "Materiales",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function editarRestriccionesNodo(id) {
  var m = modeloActual();
  if (!m) return false;
  var r = null;
  (m.reacciones || []).forEach(function (rr) { if (rr.nodo === id) r = rr; });
  if (!r) { r = { nodo: id, rx: 0, ry: 0, rz: 0, rxx: 0, ryy: 0, rzz: 0, seleccionado: false, seleccionado2: false }; m.reacciones.push(r); }

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var st = React.useState([r.rx, r.ry, r.rz, r.rxx, r.ryy, r.rzz]);
    var vals = st[0]; var setVals = st[1];
    function upd(i, v) { var next = vals.slice(); next[i] = v; setVals(next); }
    function guardar() {
      r.rx = Number(vals[0]); r.ry = Number(vals[1]); r.rz = Number(vals[2]);
      r.rxx = Number(vals[3]); r.ryy = Number(vals[4]); r.rzz = Number(vals[5]);
      marcarArchivoModificado();
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      nodoVentana(id);
    }
    var labels = ["Rx", "Ry", "Rz", "Rxx", "Ryy", "Rzz"];
    return React.createElement("div", null,
      labels.map(function (lab, i) {
        return React.createElement("div", { key: lab, style: { marginBottom: "0.4rem" } },
          React.createElement("label", null, lab + ": "),
          React.createElement("input", { type: "number", value: vals[i], onChange: function (e) { upd(i, e.target.value); } })
        );
      }),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Guardar")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-nodos") : "Restricciones nodo " + id,
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function agregarCargaNodoVentana(id) {
  var m = modeloActual();
  if (!m) return false;
  var casoIdx = 0;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var ca = Kernel.vars("Caso-actual");
    if (typeof ca === "number" && ca > 0) casoIdx = ca - 1;
  }
  var caso = (m.casosCarga && m.casosCarga.length) ? (m.casosCarga[casoIdx] || m.casosCarga[0]) : null;
  if (!caso) return false;

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var st = React.useState([0, 0, 0, 0, 0, 0]);
    var vals = st[0]; var setVals = st[1];
    function upd(i, v) { var next = vals.slice(); next[i] = v; setVals(next); }
    function guardar() {
      caso.nodosCargados.push({ nodo: id, fx: Number(vals[0]), fy: Number(vals[1]), fz: Number(vals[2]), mxx: Number(vals[3]), myy: Number(vals[4]), mzz: Number(vals[5]) });
      marcarArchivoModificado();
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      nodoVentana(id);
    }
    var labels = ["Fx", "Fy", "Fz", "Mx", "My", "Mz"];
    return React.createElement("div", null,
      labels.map(function (lab, i) {
        return React.createElement("div", { key: lab, style: { marginBottom: "0.4rem" } },
          React.createElement("label", null, lab + ": "),
          React.createElement("input", { type: "number", value: vals[i], onChange: function (e) { upd(i, e.target.value); } })
        );
      }),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Agregar")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-nodos") : "Carga nodo " + id,
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function agregarCargaUniformeElementoVentana(id) {
  var m = modeloActual();
  if (!m) return false;
  var casoIdx = 0;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var ca = Kernel.vars("Caso-actual");
    if (typeof ca === "number" && ca > 0) casoIdx = ca - 1;
  }
  var caso = (m.casosCarga && m.casosCarga.length) ? (m.casosCarga[casoIdx] || m.casosCarga[0]) : null;
  if (!caso) return false;

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var st = React.useState([0, 0, 0]);
    var vals = st[0]; var setVals = st[1];
    function upd(i, v) { var next = vals.slice(); next[i] = v; setVals(next); }
    function guardar() {
      caso.cargasUniformes.push({ elemento: id, ux: Number(vals[0]), uy: Number(vals[1]), uz: Number(vals[2]) });
      marcarArchivoModificado();
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      elementoVentana(id);
    }
    var labels = ["ux", "uy", "uz"];
    return React.createElement("div", null,
      labels.map(function (lab, i) {
        return React.createElement("div", { key: lab, style: { marginBottom: "0.4rem" } },
          React.createElement("label", null, lab + ": "),
          React.createElement("input", { type: "number", value: vals[i], onChange: function (e) { upd(i, e.target.value); } })
        );
      }),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Agregar")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-elementos") : "Carga elemento " + id,
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function nodoVentana(id) {
  var m = modeloActual();
  if (!m) return false;
  var n = _nodo(m, id);
  if (!n) return false;

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var stX = React.useState(n.x); var X = stX[0]; var setX = stX[1];
    var stY = React.useState(n.y); var Y = stY[0]; var setY = stY[1];
    var stZ = React.useState(n.z); var Z = stZ[0]; var setZ = stZ[1];
    var stR = React.useState(n.r); var R = stR[0]; var setR = stR[1];

    var elems = (m.elementos || []).filter(function (e) { return e.n1 === id || e.n2 === id; });
    var restr = (m.reacciones || []).filter(function (r) { return r.nodo === id; });
    var casoIdx = 0;
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var ca = Kernel.vars("Caso-actual");
      if (typeof ca === "number" && ca > 0) casoIdx = ca - 1;
    }
    var caso = (m.casosCarga && m.casosCarga.length) ? (m.casosCarga[casoIdx] || m.casosCarga[0]) : null;
    var cargasNodo = caso ? (caso.nodosCargados || []).filter(function (c) { return c.nodo === id; }) : [];

    function guardar() {
      n.x = Number(X); n.y = Number(Y); n.z = Number(Z); n.r = Number(R);
      marcarArchivoModificado();
      if (typeof window !== "undefined" && window.__visorCanvases) {
        Object.keys(window.__visorCanvases).forEach(function (k) {
          var cv = window.__visorCanvases[k];
          if (cv && typeof cv.renderizar === "function") cv.renderizar();
        });
      }
      if (typeof redibujarVisor === "function") redibujarVisor();
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      nodoVentana(id);
    }

    return React.createElement("div", null,
      React.createElement("p", null, "Nodo: " + id),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("div", null, React.createElement("label", null, "X"), React.createElement("input", { type: "number", value: X, onChange: function (e) { setX(e.target.value); } })),
        React.createElement("div", null, React.createElement("label", null, "Y"), React.createElement("input", { type: "number", value: Y, onChange: function (e) { setY(e.target.value); } })),
        React.createElement("div", null, React.createElement("label", null, "Z"), React.createElement("input", { type: "number", value: Z, onChange: function (e) { setZ(e.target.value); } })),
        React.createElement("div", null, React.createElement("label", null, "R"), React.createElement("input", { type: "number", value: R, onChange: function (e) { setR(e.target.value); } }))
      ),
      React.createElement("button", { className: "button is-small is-primary", onClick: guardar }, "Guardar coordenadas"),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Elementos conectados:"),
      React.createElement("div", null, elems.map(function (e) {
        return (typeof BotonEntidad === "function") ? BotonEntidad("elemento", e.id, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(e.id); } }) : ("E" + e.id);
      })),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Restricciones:"),
      React.createElement("div", null, restr.length ? restr.map(function (r) { return React.createElement("p", null, "Rx=" + r.rx + " Ry=" + r.ry + " Rz=" + r.rz + " Rxx=" + r.rxx + " Ryy=" + r.ryy + " Rzz=" + r.rzz); }) : React.createElement("p", null, "(ninguna)")),
      React.createElement("button", { className: "button is-small", onClick: function () { editarRestriccionesNodo(id); } }, "Editar restricciones"),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Cargas (caso " + (casoIdx + 1) + "):"),
      React.createElement("div", null, cargasNodo.length ? cargasNodo.map(function (c) { return React.createElement("p", null, "Fx=" + c.fx + " Fy=" + c.fy + " Fz=" + c.fz + " Mx=" + c.mxx + " My=" + c.myy + " Mz=" + c.mzz); }) : React.createElement("p", null, "(ninguna)")),
      React.createElement("button", { className: "button is-small", onClick: function () { agregarCargaNodoVentana(id); } }, "Agregar carga nodo")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-nodos") : "Nodo " + id,
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function elementoVentana(id) {
  var m = modeloActual();
  if (!m) return false;
  var e = _elemento(m, id);
  if (!e) return false;
  var n1 = _nodo(m, e.n1);
  var n2 = _nodo(m, e.n2);

  var casoIdx = 0;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    var ca = Kernel.vars("Caso-actual");
    if (typeof ca === "number" && ca > 0) casoIdx = ca - 1;
  }
  var caso = (m.casosCarga && m.casosCarga.length) ? (m.casosCarga[casoIdx] || m.casosCarga[0]) : null;
  var cargasElem = { uniformes: [], trapezoidales: [], puntuales: [] };
  if (caso) {
    (caso.cargasUniformes || []).forEach(function (c) { if (c.elemento === id) cargasElem.uniformes.push(c); });
    (caso.cargasTrapezoidales || []).forEach(function (c) { if (c.elemento === id) cargasElem.trapezoidales.push(c); });
    (caso.cargasPuntuales || []).forEach(function (c) { if (c.elemento === id) cargasElem.puntuales.push(c); });
  }

  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  function cerrar() { try { root.unmount(); } catch (ex) {} if (container.parentNode) container.parentNode.removeChild(container); }

  function Body() {
    var stSec = React.useState("");
    var secSel = stSec[0]; var setSecSel = stSec[1];
    var stMat = React.useState("");
    var matSel = stMat[0]; var setMatSel = stMat[1];

    function aplicarSeccion() {
      if (secSel === "general") return;
      var sec = null;
      if (secSel === "rectangular") sec = new SeccionRectangular(0.2, 0.3);
      // placeholder: keep values
      if (sec) {
        var pp = sec.getPropiedades();
        e.Ax = pp.Ax; e.Asy = pp.Asy; e.Asz = pp.Asz; e.Jx = pp.Jx; e.Iy = pp.Iy; e.Iz = pp.Iz;
        marcarArchivoModificado();
      }
    }
    function aplicarMaterial() {
      var mat = (typeof get_material_estandar === "function") ? get_material_estandar(matSel) : null;
      if (mat) {
        e.E = mat.E; e.G = mat.G; e.densidad = mat.densidad;
        marcarArchivoModificado();
      }
    }

    return React.createElement("div", null,
      React.createElement("p", null, "Elemento: " + id),
      React.createElement("p", null, "Nodos: "),
      (typeof BotonEntidad === "function") ? BotonEntidad("nodo", e.n1, { onClick: function () { if (typeof nodoVentana === "function") nodoVentana(e.n1); } }) : ("N" + e.n1),
      " ",
      (typeof BotonEntidad === "function") ? BotonEntidad("nodo", e.n2, { onClick: function () { if (typeof nodoVentana === "function") nodoVentana(e.n2); } }) : ("N" + e.n2),
      React.createElement("p", { style: { marginTop: "0.5rem" } }, "Ax=" + e.Ax + " Asy=" + e.Asy + " Asz=" + e.Asz + " Jx=" + e.Jx + " Iy=" + e.Iy + " Iz=" + e.Iz),
      React.createElement("p", null, "E=" + e.E + " G=" + e.G + " densidad=" + e.densidad),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Seccion:"),
      React.createElement("select", { value: secSel, onChange: function (ev) { setSecSel(ev.target.value); } },
        React.createElement("option", { value: "" }, "--"),
        React.createElement("option", { value: "general" }, "General"),
        React.createElement("option", { value: "rectangular" }, "Rectangular"),
        React.createElement("option", { value: "circular" }, "Circular"),
        React.createElement("option", { value: "cuadrada" }, "Cuadrada")
      ),
      React.createElement("button", { className: "button is-small", onClick: aplicarSeccion, style: { marginLeft: "0.5rem" } }, "Aplicar seccion"),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Material:"),
      React.createElement("select", { value: matSel, onChange: function (ev) { setMatSel(ev.target.value); } },
        React.createElement("option", { value: "" }, "--"),
        (typeof get_materiales_estandar === "function" ? get_materiales_estandar() : []).map(function (mt) { return React.createElement("option", { key: mt.nombre, value: mt.nombre }, mt.nombre); })
      ),
      React.createElement("button", { className: "button is-small", onClick: aplicarMaterial, style: { marginLeft: "0.5rem" } }, "Aplicar material"),
      React.createElement("button", { className: "button is-small", onClick: function () { agregarCargaUniformeElementoVentana(id); }, style: { marginLeft: "0.5rem" } }, "Agregar carga uniforme"),
      React.createElement("p", { style: { fontWeight: "bold", marginTop: "0.5rem" } }, "Cargas (caso " + (casoIdx + 1) + "):"),
      React.createElement("div", null,
        cargasElem.uniformes.length ? cargasElem.uniformes.map(function (c, i) { return React.createElement("p", { key: "u" + i }, "Uniforme ux=" + c.ux + " uy=" + c.uy + " uz=" + c.uz); }) : React.createElement("p", null, "(ninguna carga uniforme)"),
        cargasElem.trapezoidales.length ? cargasElem.trapezoidales.map(function (c, i) { return React.createElement("p", { key: "t" + i }, "Trapezoidal"); }) : null,
        cargasElem.puntuales.length ? cargasElem.puntuales.map(function (c, i) { return React.createElement("p", { key: "p" + i }, "Puntual px=" + c.px + " py=" + c.py + " pz=" + c.pz); }) : null
      )
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-elementos") : "Elemento " + id,
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function renumerarModelo(m) {
  if (!m) return;
  // Renumerar nodos secuencialmente desde 1.
  var mapa = {};
  (m.nodos || []).forEach(function (n, i) {
    mapa[n.id] = i + 1;
    n.id = i + 1;
  });
  // Actualizar referencias en elementos.
  (m.elementos || []).forEach(function (e) {
    if (mapa[e.n1] !== undefined) e.n1 = mapa[e.n1];
    if (mapa[e.n2] !== undefined) e.n2 = mapa[e.n2];
  });
  // Actualizar reacciones.
  (m.reacciones || []).forEach(function (r) {
    if (mapa[r.nodo] !== undefined) r.nodo = mapa[r.nodo];
  });
  (m.casosCarga || []).forEach(function (c) {
    (c.nodosCargados || []).forEach(function (x) {
      if (mapa[x.nodo] !== undefined) x.nodo = mapa[x.nodo];
    });
  });
  // Renumerar elementos secuencialmente desde 1.
  (m.elementos || []).forEach(function (e, i) { e.id = i + 1; });
  // Renumerar reacciones? Mantener por nodo.
}

function eliminarNodo(id) {
  var m = modeloActual();
  if (!m) return false;
  m.nodos = (m.nodos || []).filter(function (n) { return n.id !== id; });
  m.elementos = (m.elementos || []).filter(function (e) { return e.n1 !== id && e.n2 !== id; });
  m.reacciones = (m.reacciones || []).filter(function (r) { return r.nodo !== id; });
  (m.casosCarga || []).forEach(function (c) {
    c.nodosCargados = (c.nodosCargados || []).filter(function (x) { return x.nodo !== id; });
  });
  renumerarModelo(m);
  marcarArchivoModificado();
  if (typeof window !== "undefined" && window.__visorCanvases) {
    Object.keys(window.__visorCanvases).forEach(function (k) {
      var cv = window.__visorCanvases[k];
      if (cv && typeof cv.renderizar === "function") cv.renderizar();
    });
  }
  if (typeof redibujarVisor === "function") redibujarVisor();
  if (typeof refresh === "function") refresh();
  tablaNodosCommand();
  return true;
}

function crearNodoVentana() {
  var m = modeloActual();
  if (!m) return false;
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var stX = React.useState(0); var X = stX[0]; var setX = stX[1];
    var stY = React.useState(0); var Y = stY[0]; var setY = stY[1];
    var stZ = React.useState(0); var Z = stZ[0]; var setZ = stZ[1];
    var stR = React.useState(0); var R = stR[0]; var setR = stR[1];
    function crear() {
      if (typeof agregarNodo === "function") {
        agregarNodo(m, Number(X), Number(Y), Number(Z), Number(R));
        marcarArchivoModificado();
        if (typeof window !== "undefined" && window.__visorCanvases) {
          Object.keys(window.__visorCanvases).forEach(function (k) {
            var cv = window.__visorCanvases[k];
            if (cv && typeof cv.renderizar === "function") cv.renderizar();
          });
        }
        if (typeof redibujarVisor === "function") redibujarVisor();
      }
      try { root.unmount(); } catch (e) {}
      if (container.parentNode) container.parentNode.removeChild(container);
      if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; });
      tablaNodosCommand();
    }
    return React.createElement("div", null,
      React.createElement("div", { style: { marginBottom: "0.4rem" } }, React.createElement("label", null, "X: "), React.createElement("input", { type: "number", value: X, onChange: function (e) { setX(e.target.value); } })),
      React.createElement("div", { style: { marginBottom: "0.4rem" } }, React.createElement("label", null, "Y: "), React.createElement("input", { type: "number", value: Y, onChange: function (e) { setY(e.target.value); } })),
      React.createElement("div", { style: { marginBottom: "0.4rem" } }, React.createElement("label", null, "Z: "), React.createElement("input", { type: "number", value: Z, onChange: function (e) { setZ(e.target.value); } })),
      React.createElement("div", { style: { marginBottom: "0.4rem" } }, React.createElement("label", null, "R: "), React.createElement("input", { type: "number", value: R, onChange: function (e) { setR(e.target.value); } })),
      React.createElement("button", { className: "button is-small is-primary", onClick: crear }, "Crear")
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Tabla-nodos") : "Crear nodo",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function tablaNodosCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tabla-nodos") : "Tabla de nodos", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var restricted = {};
  (m.reacciones || []).forEach(function (r) {
    if (r.rx || r.ry || r.rz || r.rxx || r.ryy || r.rzz) restricted[r.nodo] = true;
  });
  var filas = m.nodos.map(function (n) {
    var boton = (typeof BotonEntidad === "function") ? BotonEntidad("nodo", n.id, { restringido: !!restricted[n.id], onClick: function () { if (typeof nodoVentana === "function") nodoVentana(n.id); } }) : n.id;
    var elim = React.createElement("button", { className: "button is-small is-danger", onClick: function () { eliminarNodo(n.id); } }, "X");
    return [boton, n.x, n.y, n.z, n.r, n.seleccionado ? "Si" : "No", elim];
  });
  var cuerpo = React.createElement("div", null,
    React.createElement("button", { className: "button is-small is-primary", onClick: function () { crearNodoVentana(); }, style: { marginBottom: "0.5rem" } }, "Crear nodo"),
    tablaModelo(["Nodo", "X", "Y", "Z", "R", "Sel", "Elim"], filas)
  );
  ventanaModelo((typeof getStr === "function") ? getStr("Tabla-nodos") : "Tabla de nodos", cuerpo);
  return true;
}

function tablaElementosCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tabla-elementos") : "Tabla de elementos", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = m.elementos.map(function (e) {
    var boton = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", e.id, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(e.id); } }) : e.id;
    return [boton, e.n1, e.n2, e.Ax, e.E, e.seleccionado ? "Si" : "No"];
  });
  ventanaModelo((typeof getStr === "function") ? getStr("Tabla-elementos") : "Tabla de elementos", tablaModelo(["Elemento", "N1", "N2", "Ax", "E", "Sel"], filas));
  return true;
}

function tablaRestriccionesCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tabla-restricciones") : "Tabla de restricciones", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = m.reacciones.map(function (r) { return [r.nodo, r.rx, r.ry, r.rz, r.rxx, r.ryy, r.rzz]; });
  ventanaModelo((typeof getStr === "function") ? getStr("Tabla-restricciones") : "Tabla de restricciones", tablaModelo(["Nodo", "Rx", "Ry", "Rz", "Rxx", "Ryy", "Rzz"], filas));
  return true;
}

function configEstaticaCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Configuracion-estatica") : "Configuracion estatica", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var texto = "Shear: " + m.shear + "\nGeom: " + m.geom + "\nExagg static: " + m.exaggStatic + "\nScale: " + m.scale + "\nDx: " + m.dx + "\nCasos de carga: " + m.casosCarga.length;
  ventanaModelo((typeof getStr === "function") ? getStr("Configuracion-estatica") : "Configuracion estatica", textoModelo(texto));
  return true;
}

function configDinamicaCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Configuracion-dinamica") : "Configuracion dinamica", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var texto = "nM: " + m.nM + "\nMetodo: " + m.metodoModal + "\nLump: " + m.lump + "\nTol: " + m.tol + "\nShift: " + m.shift + "\nExagg modal: " + m.exaggModal + "\nMasas nodos: " + m.masasNodos.length + "\nMasas elementos: " + m.masasElementos.length + "\nnA: " + m.nA + "\nCondensacion: " + m.condensacion.metodo;
  ventanaModelo((typeof getStr === "function") ? getStr("Configuracion-dinamica") : "Configuracion dinamica", textoModelo(texto));
  return true;
}

function tipoSeleccionCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tipo-seleccion") : "Tipo de seleccion", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var modos = ["nodos", "elementos", "cargas"];
  var idx = modos.indexOf(m.seleccion.modo);
  var next = modos[(idx + 1) % modos.length];
  if (typeof establecerModoSeleccion === "function") establecerModoSeleccion(m, next);
  ventanaModelo((typeof getStr === "function") ? getStr("Tipo-seleccion") : "Tipo de seleccion", React.createElement("p", null, "Modo de seleccion: " + next));
  return next;
}

function seleccionarTodoCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Seleccionar-todo") : "Seleccionar todo", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  if (m.seleccion.modo === "nodos") m.nodos.forEach(function (n) { n.seleccionado = true; });
  else if (m.seleccion.modo === "elementos") m.elementos.forEach(function (e) { e.seleccionado = true; });
  else {
    m.casosCarga.forEach(function (caso) {
      caso.nodosCargados.forEach(function (x) { x.seleccionado = true; });
      caso.cargasUniformes.forEach(function (x) { x.seleccionado = true; });
      caso.cargasTrapezoidales.forEach(function (x) { x.seleccionado = true; });
      caso.cargasPuntuales.forEach(function (x) { x.seleccionado = true; });
      caso.cambiosTemperatura.forEach(function (x) { x.seleccionado = true; });
      caso.desplazamientosImpuestos.forEach(function (x) { x.seleccionado = true; });
    });
  }
  ventanaModelo((typeof getStr === "function") ? getStr("Seleccionar-todo") : "Seleccionar todo", React.createElement("p", null, "Seleccionados: " + (m.seleccion.modo === "nodos" ? m.nodos.length : (m.seleccion.modo === "elementos" ? m.elementos.length : "varias cargas"))));
  return true;
}

function filtroSeleccionCommand() {
  ventanaModelo((typeof getStr === "function") ? getStr("Filtro-seleccion") : "Filtro de seleccion", React.createElement("p", null, "Filtro de seleccion (pendiente de implementacion)."));
  return true;
}

function invertirSeleccionCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Invertir-seleccion") : "Invertir seleccion", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  if (m.seleccion.modo === "nodos") m.nodos.forEach(function (n) { n.seleccionado = !n.seleccionado; });
  else if (m.seleccion.modo === "elementos") m.elementos.forEach(function (e) { e.seleccionado = !e.seleccionado; });
  else {
    m.casosCarga.forEach(function (caso) {
      caso.nodosCargados.forEach(function (x) { x.seleccionado = !x.seleccionado; });
      caso.cargasUniformes.forEach(function (x) { x.seleccionado = !x.seleccionado; });
      caso.cargasTrapezoidales.forEach(function (x) { x.seleccionado = !x.seleccionado; });
      caso.cargasPuntuales.forEach(function (x) { x.seleccionado = !x.seleccionado; });
      caso.cambiosTemperatura.forEach(function (x) { x.seleccionado = !x.seleccionado; });
      caso.desplazamientosImpuestos.forEach(function (x) { x.seleccionado = !x.seleccionado; });
    });
  }
  ventanaModelo((typeof getStr === "function") ? getStr("Invertir-seleccion") : "Invertir seleccion", React.createElement("p", null, "Seleccion invertida."));
  return true;
}

function editarSeleccionadosCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Editar-seleccionados") : "Editar seleccionados", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = [];
  if (m.seleccion.modo === "nodos") {
    filas = m.nodos.filter(function (n) { return n.seleccionado; }).map(function (n) { return [n.id, n.x, n.y, n.z, n.r]; });
  } else if (m.seleccion.modo === "elementos") {
    filas = m.elementos.filter(function (e) { return e.seleccionado; }).map(function (e) { return [e.id, e.n1, e.n2, e.Ax, e.E]; });
  } else {
    m.casosCarga.forEach(function (caso) {
      caso.nodosCargados.forEach(function (x) { if (x.seleccionado) filas.push(["nodo", x.nodo, x.fx, x.fy, x.fz]); });
    });
  }
  var cols = m.seleccion.modo === "nodos" ? ["Id", "X", "Y", "Z", "R"] : (m.seleccion.modo === "elementos" ? ["Id", "N1", "N2", "Ax", "E"] : ["Tipo", "Nodo", "Fx", "Fy", "Fz"]);
  ventanaModelo((typeof getStr === "function") ? getStr("Editar-seleccionados") : "Editar seleccionados", tablaModelo(cols, filas));
  return true;
}

function casosCargaCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Casos-carga") : "Casos de carga", React.createElement("p", null, "No hay modelo en memoria.")); return false; }

  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }

  function Body() {
    var stCaso = React.useState((typeof Kernel !== "undefined" && Kernel && Kernel.vars) ? (Kernel.vars("Caso-actual") || 1) : 1);
    var casoActual = stCaso[0]; var setCasoActual = stCaso[1];

    function cambiarCaso(n) {
      setCasoActual(n);
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("Caso-actual", n);
      if (typeof redibujarVisor === "function") redibujarVisor();
      if (typeof refresh === "function") refresh();
    }
    function nuevoCaso() {
      if (typeof agregarCasoCarga === "function") {
        agregarCasoCarga(m);
        var nuevo = m.casosCarga.length; // 1-based
        cambiarCaso(nuevo);
        marcarArchivoModificado();
        if (typeof refresh === "function") refresh();
      }
    }
    function eliminarCaso() {
      if (!m.casosCarga || m.casosCarga.length <= 1) return;
      var idx = casoActual - 1;
      if (idx < 0 || idx >= m.casosCarga.length) return;
      m.casosCarga.splice(idx, 1);
      if (casoActual > m.casosCarga.length) casoActual = m.casosCarga.length;
      cambiarCaso(casoActual);
      marcarArchivoModificado();
      if (typeof refresh === "function") refresh();
    }

    // Grupos por caso
    var grupos = (m.casosCarga || []).map(function (c, ci) {
      var cargas = [];
      (c.nodosCargados || []).forEach(function (x) {
        var mag = Math.sqrt((x.fx || 0) * (x.fx || 0) + (x.fy || 0) * (x.fy || 0) + (x.fz || 0) * (x.fz || 0));
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("nodo", x.nodo, { onClick: function () { if (typeof nodoVentana === "function") nodoVentana(x.nodo); } }) : ("N" + x.nodo);
        cargas.push(React.createElement("div", { key: "n" + x.nodo }, "Nodo ", ref, " Fx=" + x.fx + " Fy=" + x.fy + " Fz=" + x.fz + " Mag=" + mag.toFixed(3)));
      });
      (c.cargasUniformes || []).forEach(function (x) {
        var mag = Math.sqrt((x.ux || 0) * (x.ux || 0) + (x.uy || 0) * (x.uy || 0) + (x.uz || 0) * (x.uz || 0));
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", x.elemento, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(x.elemento); } }) : ("E" + x.elemento);
        cargas.push(React.createElement("div", { key: "u" + x.elemento }, "Elem ", ref, " Uniforme ux=" + x.ux + " uy=" + x.uy + " uz=" + x.uz + " Mag=" + mag.toFixed(3)));
      });
      (c.cargasTrapezoidales || []).forEach(function (x) {
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", x.elemento, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(x.elemento); } }) : ("E" + x.elemento);
        cargas.push(React.createElement("div", { key: "t" + x.elemento }, "Elem ", ref, " Trapezoidal wx1=" + x.wx1 + " wx2=" + x.wx2 + " wy1=" + x.wy1 + " wy2=" + x.wy2));
      });
      (c.cargasPuntuales || []).forEach(function (x) {
        var mag = Math.sqrt((x.px || 0) * (x.px || 0) + (x.py || 0) * (x.py || 0) + (x.pz || 0) * (x.pz || 0));
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", x.elemento, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(x.elemento); } }) : ("E" + x.elemento);
        cargas.push(React.createElement("div", { key: "p" + x.elemento }, "Elem ", ref, " Puntual px=" + x.px + " py=" + x.py + " pz=" + x.pz + " Mag=" + mag.toFixed(3)));
      });
      (c.cambiosTemperatura || []).forEach(function (x) {
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", x.elemento, { onClick: function () { if (typeof elementoVentana === "function") elementoVentana(x.elemento); } }) : ("E" + x.elemento);
        cargas.push(React.createElement("div", { key: "temp" + x.elemento }, "Elem ", ref, " Temp tyMas=" + x.tyMas + " tyMenos=" + x.tyMenos + " tzMas=" + x.tzMas));
      });
      (c.desplazamientosImpuestos || []).forEach(function (x) {
        var ref = (typeof BotonEntidad === "function") ? BotonEntidad("nodo", x.nodo, { onClick: function () { if (typeof nodoVentana === "function") nodoVentana(x.nodo); } }) : ("N" + x.nodo);
        cargas.push(React.createElement("div", { key: "d" + x.nodo }, "Nodo ", ref, " Despl. dx=" + x.dx + " dy=" + x.dy + " dz=" + x.dz));
      });
      return React.createElement("div", { key: ci, style: { border: "1px solid rgba(128,128,128,0.3)", padding: "0.5rem", marginBottom: "0.5rem", background: (ci + 1 === casoActual) ? "rgba(59,130,246,0.15)" : "transparent" } },
        React.createElement("div", { style: { fontWeight: "bold", marginBottom: "0.25rem" } }, "Caso " + (ci + 1) + (ci + 1 === casoActual ? " (actual)" : "")),
        cargas.length ? cargas : React.createElement("p", null, "(sin cargas)")
      );
    });

    return React.createElement("div", null,
      React.createElement("div", { style: { display: "flex", gap: "0.5rem", marginBottom: "0.5rem" } },
        React.createElement("button", { className: "button is-small is-primary", onClick: nuevoCaso }, "Nuevo caso"),
        React.createElement("button", { className: "button is-small is-danger", onClick: eliminarCaso }, "Eliminar caso actual")
      ),
      React.createElement("div", { style: { marginBottom: "0.5rem" } },
        React.createElement("label", null, "Caso actual: "),
        React.createElement("select", { value: casoActual, onChange: function (e) { cambiarCaso(Number(e.target.value)); } },
          (m.casosCarga || []).map(function (c, ci) { return React.createElement("option", { key: ci, value: ci + 1 }, "Caso " + (ci + 1)); })
        )
      ),
      grupos
    );
  }

  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Casos-carga") : "Casos de carga",
    cuerpo: React.createElement(Body),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function tablaCargasCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tabla-cargas") : "Tabla de cargas", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = [];
  m.casosCarga.forEach(function (caso, ci) {
    caso.nodosCargados.forEach(function (x) {
      var boton = (typeof BotonEntidad === "function") ? BotonEntidad("carga", x.nodo, { magnitud: Math.abs(x.fz || x.fx || x.fy || 1) }) : x.nodo;
      filas.push([ci, "Nodo", boton, x.fx, x.fy, x.fz]);
    });
    caso.cargasUniformes.forEach(function (x) {
      var boton = (typeof BotonEntidad === "function") ? BotonEntidad("carga", x.elemento, { magnitud: Math.abs(x.ux || x.uy || x.uz || 1) }) : x.elemento;
      filas.push([ci, "Uniforme", boton, x.ux, x.uy, x.uz]);
    });
  });
  ventanaModelo((typeof getStr === "function") ? getStr("Tabla-cargas") : "Tabla de cargas", tablaModelo(["Caso", "Tipo", "Ref", "X", "Y", "Z"], filas));
  return true;
}

function cargasPorNodoCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Cargas-nodo") : "Cargas por nodo", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = [];
  m.casosCarga.forEach(function (caso, ci) {
    caso.nodosCargados.forEach(function (x) { filas.push([ci, x.nodo, x.fx, x.fy, x.fz, x.mxx, x.myy, x.mzz]); });
  });
  ventanaModelo((typeof getStr === "function") ? getStr("Cargas-nodo") : "Cargas por nodo", tablaModelo(["Caso", "Nodo", "Fx", "Fy", "Fz", "Mx", "My", "Mz"], filas));
  return true;
}

function cargasPorElementoCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Cargas-elemento") : "Cargas por elemento", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = [];
  m.casosCarga.forEach(function (caso, ci) {
    caso.cargasUniformes.forEach(function (x) { filas.push([ci, "Uniforme", x.elemento, x.ux, x.uy, x.uz]); });
    caso.cargasTrapezoidales.forEach(function (x) { filas.push([ci, "Trapezoidal", x.elemento, x.wx1, x.wy1, x.wz1]); });
    caso.cargasPuntuales.forEach(function (x) { filas.push([ci, "Puntual", x.elemento, x.px, x.py, x.pz]); });
    caso.cambiosTemperatura.forEach(function (x) { filas.push([ci, "Temperatura", x.elemento, x.tyMas, x.tyMenos, x.tzMas]); });
  });
  ventanaModelo((typeof getStr === "function") ? getStr("Cargas-elemento") : "Cargas por elemento", tablaModelo(["Caso", "Tipo", "Elemento", "X", "Y", "Z"], filas));
  return true;
}

function ejecutarAnalisisCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar-analisis") : "Ejecutar analisis", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar-analisis") : "Ejecutar analisis", React.createElement("p", null, "Analizando..."));
  if (typeof ejecutarFrame3DD === "function") {
    ejecutarFrame3DD(m).then(function (r) {
      var salida = r && r.ok ? (r.salida || "Analisis completado.") : ("Error: " + ((r && r.error) ? r.error : "desconocido"));
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("UltimaSalida", salida);
      ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar-analisis") : "Ejecutar analisis", textoModelo(salida));
    }).catch(function (e) {
      ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar-analisis") : "Ejecutar analisis", textoModelo("Error: " + (e && e.message ? e.message : String(e))));
    });
  }
  return true;
}

function modosCommand() {
  cerrarVentanasAbiertas();
  var container = document.createElement("div");
  container.className = "ventana-container";
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  if (typeof window !== "undefined") { if (!window.__ventanaContainers) window.__ventanaContainers = []; window.__ventanaContainers.push(container); }
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); if (typeof window !== "undefined" && window.__ventanaContainers) window.__ventanaContainers = window.__ventanaContainers.filter(function (c) { return c !== container; }); }

  var actual = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? (Kernel.vars("Modo-actual") || 1) : 1;

  function elegir(nuevo) {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("Modo-actual", nuevo);
    }
    cerrar();
    if (typeof refresh === "function") refresh();
  }

  var opciones = [
    { id: 1, label: (typeof getStr === "function") ? getStr("Metodo-por-defecto") : "Método por defecto" },
    { id: 2, label: (typeof getStr === "function") ? getStr("Carga") : "Carga / Casos de carga" }
  ];

  function ModosBody() {
    return React.createElement("div", null,
      opciones.map(function (op) {
        return React.createElement("button", {
          key: op.id,
          className: (op.id === actual) ? "button is-primary is-fullwidth mb-2" : "button is-fullwidth mb-2",
          onClick: function () { elegir(op.id); }
        }, op.label);
      })
    );
  }

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("Modos") : "Modos",
    cuerpo: React.createElement(ModosBody),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function runCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar") : "Run", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("Modo-edicion", true);
  }
  ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar") : "Run", React.createElement("p", null, "Analizando..."));
  if (typeof ejecutarFrame3DD === "function") {
    ejecutarFrame3DD(m).then(function (r) {
      var salida = r && r.ok ? (r.salida || "Analisis completado.") : ("Error: " + ((r && r.error) ? r.error : "desconocido"));
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("UltimaSalida", salida);
      ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar") : "Run", textoModelo(salida));
    }).catch(function (e) {
      ventanaModelo((typeof getStr === "function") ? getStr("Ejecutar") : "Run", textoModelo("Error: " + (e && e.message ? e.message : String(e))));
    });
  }
  return true;
}

function archivosSalidaCommand() {
  var salida = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? Kernel.vars("UltimaSalida") : null;
  ventanaModelo((typeof getStr === "function") ? getStr("Archivos-salida") : "Archivos de salida", textoModelo(salida || "No hay salida disponible."));
  return true;
}

function capasCommand() {
  var layers = ["fondo", "nodo", "elemento", "apoyo", "carga", "desplazamiento", "fondo_vista", "texto", "seleccion"];

  function colorVal(key, idx) {
    var c = (typeof color !== "undefined") ? color : ((typeof window !== "undefined") ? window.color : null);
    if (!c || !c.entries || !Object.prototype.hasOwnProperty.call(c.entries, key)) return "";
    var e = c.entries[key];
    if (!Array.isArray(e)) return "";
    return (typeof e[idx] === "string") ? e[idx] : "";
  }

  function CapasBody() {
    var canvases = (typeof window !== "undefined" && window.__visorCanvases) ? window.__visorCanvases : {};
    var c0 = canvases.v3 || canvases.v2 || canvases.vr || null;
    var initial = {};
    layers.forEach(function (k) { initial[k] = true; });
    if (c0 && c0.capasVisibles) {
      layers.forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(c0.capasVisibles, k)) {
          initial[k] = (c0.capasVisibles[k] !== false);
        }
      });
    }
    var st = React.useState(initial);
    var vis = st[0];
    var setVis = st[1];

    function toggle(k) {
      var nv = !vis[k];
      var next = {};
      Object.keys(vis).forEach(function (kk) { next[kk] = vis[kk]; });
      next[k] = nv;
      setVis(next);
      Object.keys(canvases).forEach(function (ck) {
        var cv = canvases[ck];
        if (cv && typeof cv.establecerCapaVisible === "function") {
          cv.establecerCapaVisible(k, nv);
        }
      });
    }

    var rows = layers.map(function (k) {
      var dark = colorVal(k, 0);
      var light = colorVal(k, 1);
      return React.createElement("div", {
        key: k,
        style: { display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.35rem 0", borderBottom: "1px solid rgba(128,128,128,0.25)" }
      },
        React.createElement("input", { type: "checkbox", checked: !!vis[k], onChange: function () { toggle(k); } }),
        React.createElement("span", { style: { flex: 1, fontWeight: "bold", fontSize: "0.85rem" } }, k),
        React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.25rem" } },
          React.createElement("span", { style: { width: 16, height: 16, background: dark, border: "1px solid #888", display: "inline-block", borderRadius: 3 } }),
          React.createElement("code", { style: { fontSize: "0.7rem" } }, dark)
        ),
        React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.25rem" } },
          React.createElement("span", { style: { width: 16, height: 16, background: light, border: "1px solid #888", display: "inline-block", borderRadius: 3 } }),
          React.createElement("code", { style: { fontSize: "0.7rem" } }, light)
        )
      );
    });

    return React.createElement("div", null,
      React.createElement("p", { style: { fontSize: "0.75rem", color: "#888", marginBottom: "0.5rem" } }, "Oscuro / Claro"),
      rows
    );
  }

  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }
  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }
  root.render(Ventana({
    titulo: (typeof getStr === "function") ? getStr("capas") : "Capas",
    cuerpo: React.createElement(CapasBody),
    pie: pie,
    onClose: cerrar
  }));
  return true;
}

function coloresCommand() {
  ventanaModelo((typeof getStr === "function") ? getStr("colores") : "Colores", React.createElement("p", null, "Colores (pendiente de implementacion)."));
  return true;
}

function corte2DCommand() {
  var plano = (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") ? Kernel.vars("plano-corte") : null;
  var eq = (typeof plano_corte_str === "function") ? plano_corte_str(plano) : "";
  var cuerpo = React.createElement("div", null,
    React.createElement("p", null, "Plano de corte: " + (eq || "(sin plano)")),
    React.createElement("p", null, "Vista 2D del corte (solo panel derecho).")
  );
  ventanaModelo((typeof getStr === "function") ? getStr("corte-2d") : "Corte 2D", cuerpo);
  return true;
}

function nuevoModeloCommandAlias() { return nuevoModeloCommand(); }

function abrirModeloEmbebido(nombre) {
  nombre = nombre || "";
  var code = "";
  if (typeof recursos_3dd === "object" && recursos_3dd && recursos_3dd[nombre]) {
    code = recursos_3dd[nombre];
  }
  if (typeof abrirModeloPorNombre === "function") {
    return abrirModeloPorNombre(nombre, code, "embebido");
  }
  return null;
}

function abrirModeloPorNombre(nombre, code, tipo) {
  code = code || "";
  tipo = tipo || "memoria";
  var modelo = null;
  try {
    if (typeof codigo3ddAModelo === "function") {
      modelo = codigo3ddAModelo(code);
      if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
        Kernel.vars("ModeloEnMemoria", true);
        Kernel.vars("NombreArchivo", nombre);
        Kernel.vars("ModeloActual", modelo);
        marcarArchivoGuardado(nombre, tipo === "embebido" ? "embebido" : "memoria");
        if (typeof actualizarTituloPagina === "function") actualizarTituloPagina();
        // Por defecto: grid activo y vista ortogonal en todos los canvas.
        if (typeof window !== "undefined" && window.__visorCanvases) {
          Object.keys(window.__visorCanvases).forEach(function (k) {
            var cv = window.__visorCanvases[k];
            if (!cv) return;
            cv.rejillaActiva = true;
            cv.vista = "ortogonal";
            cv.roll = (typeof cv._actualizarRoll === "function") ? (cv.roll || 0) : cv.roll;
            if (typeof cv._actualizarRoll === "function") cv._actualizarRoll();
            if (cv._rejillaBtn) cv._rejillaBtn.textContent = "# ON";
            if (typeof cv.renderizar === "function") cv.renderizar();
          });
          if (typeof redibujarVisor === "function") redibujarVisor();
        }
        if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.set === "function") {
          var recientes = Memoria.get("archivos-recientes", []);
          if (!Array.isArray(recientes)) recientes = [];
          recientes = recientes.filter(function (x) { return x !== nombre; });
          recientes.unshift(nombre);
          recientes = recientes.slice(0, 10);
          Memoria.set("archivos-recientes", recientes);
          Memoria.set("ultimo-archivo", nombre);
        }
        if (Kernel.vars("VistaInicio") === true) {
          Kernel.vars("VistaInicio", false);
          if (typeof refresh === "function") refresh();
        }
      }
    }
  } catch (e) {
    modelo = null;
  }

  if (modelo) {
    return true;
  }
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") return null;
  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  var salida = null;

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }

  function analizar() {
    if (!modelo || typeof ejecutarFrame3DD !== "function") {
      salida = "No se pudo analizar el modelo.";
      render();
      return;
    }
    salida = "Analizando...";
    render();
    ejecutarFrame3DD(modelo).then(function (r) {
      salida = r && r.ok ? (r.salida || "Analisis completado.") : ("Error: " + ((r && r.error) ? r.error : "desconocido"));
      render();
    }).catch(function (e) {
      salida = "Error: " + (e && e.message ? e.message : String(e));
      render();
    });
  }

  function render() {
    var cuerpo = React.createElement("div", null,
      React.createElement("p", { className: "mb-2" }, "Nodos: " + (modelo ? modelo.nodos.length : 0) + " | Elementos: " + (modelo ? modelo.elementos.length : 0) + " | Casos: " + (modelo ? modelo.casosCarga.length : 0)),
      React.createElement("pre", { style: { maxHeight: "40vh", overflow: "auto", whiteSpace: "pre-wrap", fontSize: "0.8rem" } }, salida || code)
    );
    var pie = null;
    if (typeof BarraBotonesVentana === "function") {
      var cerrarLabel = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
      pie = BarraBotonesVentana([
        { label: cerrarLabel, onClick: cerrar, className: "is-primary" },
        { label: "Analizar", onClick: analizar, className: "is-info" }
      ]);
    }
    var ventana = null;
    if (typeof Ventana === "function") {
      ventana = Ventana({ titulo: nombre, cuerpo: cuerpo, pie: pie, onClose: cerrar });
    } else {
      ventana = React.createElement("div", null, cuerpo, pie);
    }
    root.render(ventana);
  }

  render();
  return true;
}

function abrirModeloCommand() {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") return null;
  var nombres = [];
  if (typeof recursos_3dd === "object" && recursos_3dd) {
    Object.keys(recursos_3dd).forEach(function (n) { nombres.push({ nombre: n, tipo: "embebido" }); });
  }
  if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.list === "function") {
    Memoria.list().forEach(function (k) {
      if (k.indexOf("archivo:") === 0) nombres.push({ nombre: k.slice(8), tipo: "memoria" });
    });
  }

  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);

  function cerrar() {
    try { root.unmount(); } catch (e) {}
    if (container.parentNode) container.parentNode.removeChild(container);
  }

  function abrir(nombre, tipo) {
    var code = "";
    if (tipo === "embebido" && typeof recursos_3dd === "object" && recursos_3dd) {
      code = recursos_3dd[nombre] || "";
    } else if (typeof Memoria !== "undefined" && Memoria && typeof Memoria.get === "function") {
      code = Memoria.get("archivo:" + nombre, "") || "";
    }
    cerrar();
    abrirModeloPorNombre(nombre, code);
  }

  var botones = nombres.map(function (item) {
    return React.createElement("button", {
      key: item.tipo + ":" + item.nombre,
      className: "button is-info is-small m-1",
      onClick: function () { abrir(item.nombre, item.tipo); }
    }, item.nombre + " (" + item.tipo + ")");
  });

  var cuerpo = React.createElement("div", null,
    React.createElement("p", { className: "mb-2" }, "Seleccione un modelo para abrir:"),
    React.createElement("div", { className: "buttons is-flex-wrap-wrap" }, botones)
  );

  var pie = null;
  if (typeof BarraBotonesVentana === "function") {
    var label = (typeof getStr === "function") ? getStr("Cerrar") : "Cerrar";
    pie = BarraBotonesVentana([{ label: label, onClick: cerrar, className: "is-primary" }]);
  }

  var ventana = null;
  if (typeof Ventana === "function") {
    ventana = Ventana({ titulo: (typeof getStr === "function") ? getStr("Abrir") : "Abrir", cuerpo: cuerpo, pie: pie, onClose: cerrar });
  } else {
    ventana = React.createElement("div", null, cuerpo, pie);
  }
  root.render(ventana);
  return true;
}

if (typeof window !== "undefined") {
  window.abrirModeloEmbebido = abrirModeloEmbebido;
  window.abrirModeloPorNombre = abrirModeloPorNombre;
  window.abrirModeloCommand = abrirModeloCommand;
}
  window.guardarModeloCommand = guardarModeloCommand;
  window.guardarNombreCommand = guardarNombreCommand;
  window.renombrarModeloCommand = renombrarModeloCommand;
  window.verCodigo3ddCommand = verCodigo3ddCommand;
  window.tituloModeloCommand = tituloModeloCommand;
  window.unidadesModeloCommand = unidadesModeloCommand;
  window.seccionesCommand = seccionesCommand;
  window.materialesCommand = materialesCommand;
  window.tablaNodosCommand = tablaNodosCommand;
  window.tablaElementosCommand = tablaElementosCommand;
  window.tablaRestriccionesCommand = tablaRestriccionesCommand;
  window.configEstaticaCommand = configEstaticaCommand;
  window.configDinamicaCommand = configDinamicaCommand;
  window.tipoSeleccionCommand = tipoSeleccionCommand;
  window.seleccionarTodoCommand = seleccionarTodoCommand;
  window.filtroSeleccionCommand = filtroSeleccionCommand;
  window.invertirSeleccionCommand = invertirSeleccionCommand;
  window.editarSeleccionadosCommand = editarSeleccionadosCommand;
  window.casosCargaCommand = casosCargaCommand;
  window.tablaCargasCommand = tablaCargasCommand;
  window.cargasPorNodoCommand = cargasPorNodoCommand;
  window.cargasPorElementoCommand = cargasPorElementoCommand;
  window.ejecutarAnalisisCommand = ejecutarAnalisisCommand;
  window.archivosSalidaCommand = archivosSalidaCommand;
  window.capasCommand = capasCommand;
  window.coloresCommand = coloresCommand;
  window["nuevo-modelo-command"] = nuevoModeloCommand;
  window["guardar-modelo-command"] = guardarModeloCommand;
  window["ver-codigo-3dd-command"] = verCodigo3ddCommand;

function registrarModeloAppCommands() {
  if (typeof Kernel === "undefined" || !Kernel || typeof Kernel.register !== "function") return false;
  var lista = [
    ["RUN", runCommand, "Ejecuta el archivo 3DD internamente."],
    ["MODOS", modosCommand, "Muestra los modos disponibles."],
    ["ABRIR", abrirModeloCommand, "Abre un modelo embebido o guardado."],
    ["NUEVO", nuevoModeloCommand, "Crea un modelo nuevo en memoria."],
    ["GUARDAR", guardarModeloCommand, "Guarda el modelo actual en el navegador."],
    ["GUARDAR-NOMBRE", guardarNombreCommand, "Guarda el modelo con un nombre."],
    ["RENOMBRAR", renombrarModeloCommand, "Renombra el modelo actual."],
    ["VER-CODIGO-3DD", verCodigo3ddCommand, "Muestra el codigo 3DD del modelo."],
    ["TITULO-MODELO", tituloModeloCommand, "Edita el titulo del modelo."],
    ["UNIDADES", unidadesModeloCommand, "Edita las unidades del modelo."],
    ["SECCIONES", seccionesCommand, "Muestra las secciones de los elementos."],
    ["MATERIALES", materialesCommand, "Muestra los materiales de los elementos."],
    ["TABLA-NODOS", tablaNodosCommand, "Muestra la tabla de nodos."],
    ["TABLA-ELEMENTOS", tablaElementosCommand, "Muestra la tabla de elementos."],
    ["TABLA-RESTRICCIONES", tablaRestriccionesCommand, "Muestra la tabla de restricciones."],
    ["CONFIGURACION-ESTATICA", configEstaticaCommand, "Muestra la configuracion estatica."],
    ["CONFIGURACION-DINAMICA", configDinamicaCommand, "Muestra la configuracion dinamica."],
    ["TIPO-SELECCION", tipoSeleccionCommand, "Cambia el tipo de seleccion."],
    ["SELECCIONAR-TODO", seleccionarTodoCommand, "Selecciona todo en el modo actual."],
    ["FILTRO-SELECCION", filtroSeleccionCommand, "Filtro de seleccion."],
    ["INVERTIR-SELECCION", invertirSeleccionCommand, "Invierte la seleccion."],
    ["EDITAR-SELECCIONADOS", editarSeleccionadosCommand, "Edita los seleccionados."],
    ["CASOS-CARGA", casosCargaCommand, "Muestra los casos de carga."],
    ["TABLA-CARGAS", tablaCargasCommand, "Muestra la tabla de cargas."],
    ["CARGAS-NODO", cargasPorNodoCommand, "Muestra cargas por nodo."],
    ["CARGAS-ELEMENTO", cargasPorElementoCommand, "Muestra cargas por elemento."],
    ["EJECUTAR-ANALISIS", ejecutarAnalisisCommand, "Ejecuta el analisis Frame3DD."],
    ["ARCHIVOS-SALIDA", archivosSalidaCommand, "Muestra los archivos de salida."],
    ["CAPAS", capasCommand, "Muestra capas."],
    ["COLORES", coloresCommand, "Muestra colores."],
    ["CORTE-2D", corte2DCommand, "Muestra corte 2D."],
  ];
  lista.forEach(function (item) {
    Kernel.register(item[0], item[1], item[2]);
    if (typeof nuevo_comando === "function") nuevo_comando(item[0], item[2], [], item[1]);
    if (typeof window !== "undefined") {
      window[item[0]] = item[1];
    }
  });
  return true;
}

if (typeof window !== "undefined") {
  window.registrarModeloAppCommands = registrarModeloAppCommands;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { registrarModeloAppCommands: registrarModeloAppCommands };
}
