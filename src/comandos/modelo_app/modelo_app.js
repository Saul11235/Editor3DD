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

function ventanaModelo(titulo, cuerpo) {
  if (typeof document === "undefined" || typeof ReactDOM === "undefined") return null;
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
  var m = crearModelo("Nuevo modelo", "N,mm,ton");
  agregarCasoCarga(m);
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("ModeloEnMemoria", true);
    Kernel.vars("NombreArchivo", "nuevo.3dd");
    Kernel.vars("ModeloActual", m);
  }
  marcarArchivoGuardado("nuevo.3dd", "");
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
  ventanaModelo((typeof getStr === "function") ? getStr("Nuevo") : "Nuevo", React.createElement("p", null, "Modelo creado en memoria."));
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
  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); }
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
  var unidades = (typeof window !== "undefined") ? window.prompt("Unidades:", m.unidades) : null;
  if (unidades === null) return false;
  m.unidades = unidades;
  marcarArchivoModificado();
  ventanaModelo((typeof getStr === "function") ? getStr("Unidades") : "Unidades", React.createElement("p", null, "Unidades actualizadas: " + m.unidades));
  return true;
}

function seccionesCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Secciones") : "Secciones", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = m.elementos.map(function (e) { return [e.id, e.n1, e.n2, e.Ax, e.Asy, e.Asz, e.Jx, e.Iy, e.Iz]; });
  ventanaModelo((typeof getStr === "function") ? getStr("Secciones") : "Secciones", tablaModelo(["Id", "N1", "N2", "Ax", "Asy", "Asz", "Jx", "Iy", "Iz"], filas));
  return true;
}

function materialesCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Materiales") : "Materiales", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = m.elementos.map(function (e) { return [e.id, e.E, e.G, e.roll, e.densidad]; });
  ventanaModelo((typeof getStr === "function") ? getStr("Materiales") : "Materiales", tablaModelo(["Id", "E", "G", "Roll", "Densidad"], filas));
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
    var boton = (typeof BotonEntidad === "function") ? BotonEntidad("nodo", n.id, { restringido: !!restricted[n.id] }) : n.id;
    return [boton, n.x, n.y, n.z, n.r, n.seleccionado ? "Si" : "No"];
  });
  ventanaModelo((typeof getStr === "function") ? getStr("Tabla-nodos") : "Tabla de nodos", tablaModelo(["Nodo", "X", "Y", "Z", "R", "Sel"], filas));
  return true;
}

function tablaElementosCommand() {
  var m = modeloActual();
  if (!m) { ventanaModelo((typeof getStr === "function") ? getStr("Tabla-elementos") : "Tabla de elementos", React.createElement("p", null, "No hay modelo en memoria.")); return false; }
  var filas = m.elementos.map(function (e) {
    var boton = (typeof BotonEntidad === "function") ? BotonEntidad("elemento", e.id) : e.id;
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
  var filas = m.casosCarga.map(function (c, i) { return [i, c.nodosCargados.length, c.cargasUniformes.length, c.cargasTrapezoidales.length, c.cargasPuntuales.length]; });
  ventanaModelo((typeof getStr === "function") ? getStr("Casos-carga") : "Casos de carga", tablaModelo(["Caso", "Nodos", "Uniformes", "Trapezoidales", "Puntuales"], filas));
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
  var container = document.createElement("div");
  document.body.appendChild(container);
  var root = ReactDOM.createRoot(container);
  function cerrar() { try { root.unmount(); } catch (e) {} if (container.parentNode) container.parentNode.removeChild(container); }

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
