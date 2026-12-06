// Modulo estructura para modelos Frame3DD en JavaScript.

function _numero(valor, defecto) {
  var n = Number(valor);
  if (isNaN(n)) return (typeof defecto === "undefined") ? 0 : defecto;
  return n;
}

function _clonar(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function _marcarModificado() {
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("archivo-modificado", true);
  }
}

function crearModelo(titulo, unidades) {
  return {
    titulo: (typeof titulo === "string" && titulo.trim() !== "") ? titulo : "Frame3DD model",
    unidades: unidades || "N,mm,ton",
    nodos: [],
    reacciones: [],
    elementos: [],
    shear: 1,
    geom: 1,
    exaggStatic: 1,
    scale: 1,
    dx: -1,
    casosCarga: [{ gX: 0, gY: 0, gZ: 0, nodosCargados: [], cargasUniformes: [], cargasTrapezoidales: [], cargasPuntuales: [], cambiosTemperatura: [], desplazamientosImpuestos: [] }],
    nM: 0,
    metodoModal: 1,
    lump: 0,
    tol: 1e-4,
    shift: 0,
    exaggModal: 1,
    masasNodos: [],
    masasElementos: [],
    nA: 0,
    modosAnimar: [],
    pan: 0,
    condensacion: { metodo: 0, nodos: [], modos: [] },
    seleccion: { modo: "nodos" },
  seleccion2: { modo: "nodos" },
  };
}

function _nodo(modelo, id) {
  for (var i = 0; i < modelo.nodos.length; i++) {
    if (modelo.nodos[i].id === id) return modelo.nodos[i];
  }
  return null;
}

function _elemento(modelo, id) {
  for (var i = 0; i < modelo.elementos.length; i++) {
    if (modelo.elementos[i].id === id) return modelo.elementos[i];
  }
  return null;
}

function agregarNodo(modelo, x, y, z, r) {
  var id = modelo.nodos.length + 1;
  modelo.nodos.push({ id: id, x: _numero(x), y: _numero(y), z: _numero(z), r: _numero(r), seleccionado: false, seleccionado2: false });
  _marcarModificado();
  return id;
}

function agregarReaccion(modelo, nodo, rx, ry, rz, rxx, ryy, rzz) {
  modelo.reacciones.push({
    nodo: _numero(nodo),
    rx: _numero(rx), ry: _numero(ry), rz: _numero(rz),
    rxx: _numero(rxx), ryy: _numero(ryy), rzz: _numero(rzz),
    seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return modelo.reacciones.length;
}

function agregarElemento(modelo, n1, n2, props) {
  props = props || {};
  var id = modelo.elementos.length + 1;
  modelo.elementos.push({
    id: id,
    n1: _numero(n1), n2: _numero(n2),
    Ax: _numero(props.Ax, 1), Asy: _numero(props.Asy, 1), Asz: _numero(props.Asz, 1),
    Jx: _numero(props.Jx, 1), Iy: _numero(props.Iy, 1), Iz: _numero(props.Iz, 1),
    E: _numero(props.E, 29000), G: _numero(props.G, 11500),
    roll: _numero(props.roll, 0), densidad: _numero(props.densidad, 7.324e-7),
    seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return id;
}

function agregarCasoCarga(modelo) {
  modelo.casosCarga.push({
    gX: 0, gY: 0, gZ: 0,
    nodosCargados: [],
    cargasUniformes: [],
    cargasTrapezoidales: [],
    cargasPuntuales: [],
    cambiosTemperatura: [],
    desplazamientosImpuestos: [],
  });
  _marcarModificado();
  return modelo.casosCarga.length - 1;
}

function _caso(modelo, indice) {
  if (indice < 0 || indice >= modelo.casosCarga.length) return null;
  return modelo.casosCarga[indice];
}

function agregarCargaNodo(modelo, casoIndex, nodo, fx, fy, fz, mxx, myy, mzz) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.nodosCargados.push({
    nodo: _numero(nodo), fx: _numero(fx), fy: _numero(fy), fz: _numero(fz),
    mxx: _numero(mxx), myy: _numero(myy), mzz: _numero(mzz), seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return true;
}

function agregarCargaUniforme(modelo, casoIndex, elemento, ux, uy, uz) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.cargasUniformes.push({ elemento: _numero(elemento), ux: _numero(ux), uy: _numero(uy), uz: _numero(uz), seleccionado: false, seleccionado2: false });
  _marcarModificado();
  return true;
}

function agregarCargaTrapezoidal(modelo, casoIndex, elemento, x1, x2, wx1, wx2, xy1, xy2, wy1, wy2, xz1, xz2, wz1, wz2) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.cargasTrapezoidales.push({
    elemento: _numero(elemento),
    xx1: _numero(x1), xx2: _numero(x2), wx1: _numero(wx1), wx2: _numero(wx2),
    xy1: _numero(xy1), xy2: _numero(xy2), wy1: _numero(wy1), wy2: _numero(wy2),
    xz1: _numero(xz1), xz2: _numero(xz2), wz1: _numero(wz1), wz2: _numero(wz2),
    seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return true;
}

function agregarCargaPuntual(modelo, casoIndex, elemento, px, py, pz, x) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.cargasPuntuales.push({ elemento: _numero(elemento), px: _numero(px), py: _numero(py), pz: _numero(pz), x: _numero(x), seleccionado: false, seleccionado2: false });
  _marcarModificado();
  return true;
}

function agregarCambioTemperatura(modelo, casoIndex, elemento, a, hy, hz, tyMas, tyMenos, tzMas, tzMenos) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.cambiosTemperatura.push({
    elemento: _numero(elemento), a: _numero(a), hy: _numero(hy), hz: _numero(hz),
    tyMas: _numero(tyMas), tyMenos: _numero(tyMenos), tzMas: _numero(tzMas), tzMenos: _numero(tzMenos),
    seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return true;
}

function agregarDesplazamientoImpuesto(modelo, casoIndex, nodo, dx, dy, dz, dxx, dyy, dzz) {
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  caso.desplazamientosImpuestos.push({
    nodo: _numero(nodo), dx: _numero(dx), dy: _numero(dy), dz: _numero(dz),
    dxx: _numero(dxx), dyy: _numero(dyy), dzz: _numero(dzz), seleccionado: false, seleccionado2: false,
  });
  _marcarModificado();
  return true;
}

function configurarAnalisisDinamico(modelo, opciones) {
  opciones = opciones || {};
  if (typeof opciones.nM !== "undefined") modelo.nM = _numero(opciones.nM, modelo.nM);
  if (typeof opciones.metodo !== "undefined") modelo.metodoModal = _numero(opciones.metodo, modelo.metodoModal);
  if (typeof opciones.lump !== "undefined") modelo.lump = _numero(opciones.lump, modelo.lump);
  if (typeof opciones.tol !== "undefined") modelo.tol = _numero(opciones.tol, modelo.tol);
  if (typeof opciones.shift !== "undefined") modelo.shift = _numero(opciones.shift, modelo.shift);
  if (typeof opciones.exaggModal !== "undefined") modelo.exaggModal = _numero(opciones.exaggModal, modelo.exaggModal);
  _marcarModificado();
  return true;
}

function agregarMasaNodo(modelo, nodo, masa, ixx, iyy, izz) {
  modelo.masasNodos.push({ nodo: _numero(nodo), masa: _numero(masa), ixx: _numero(ixx), iyy: _numero(iyy), izz: _numero(izz), seleccionado: false, seleccionado2: false });
  _marcarModificado();
  return true;
}

function agregarMasaElemento(modelo, elemento, masa) {
  modelo.masasElementos.push({ elemento: _numero(elemento), masa: _numero(masa), seleccionado: false, seleccionado2: false });
  _marcarModificado();
  return true;
}

function configurarAnimacion(modelo, nA, modos, pan) {
  modelo.nA = _numero(nA, 0);
  modelo.modosAnimar = Array.isArray(modos) ? modos.map(_numero) : [];
  modelo.pan = _numero(pan, 0);
  _marcarModificado();
  return true;
}

function configurarCondensacion(modelo, metodo, nodos, modos) {
  modelo.condensacion.metodo = _numero(metodo, 0);
  modelo.condensacion.nodos = Array.isArray(nodos) ? nodos.map(_numero) : [];
  modelo.condensacion.modos = Array.isArray(modos) ? modos.map(_numero) : [];
  _marcarModificado();
  return true;
}

function establecerModoSeleccion(modelo, modo) {
  if (modo !== "nodos" && modo !== "elementos" && modo !== "cargas") return false;
  modelo.seleccion.modo = modo;
  limpiarSeleccion(modelo);
  return true;
}

function limpiarSeleccion(modelo) {
  modelo.nodos.forEach(function (n) { n.seleccionado = false; });
  modelo.elementos.forEach(function (e) { e.seleccionado = false; });
  modelo.reacciones.forEach(function (r) { r.seleccionado = false; });
  modelo.casosCarga.forEach(function (caso) {
    caso.nodosCargados.forEach(function (x) { x.seleccionado = false; });
    caso.cargasUniformes.forEach(function (x) { x.seleccionado = false; });
    caso.cargasTrapezoidales.forEach(function (x) { x.seleccionado = false; });
    caso.cargasPuntuales.forEach(function (x) { x.seleccionado = false; });
    caso.cambiosTemperatura.forEach(function (x) { x.seleccionado = false; });
    caso.desplazamientosImpuestos.forEach(function (x) { x.seleccionado = false; });
  });
  modelo.masasNodos.forEach(function (x) { x.seleccionado = false; });
  modelo.masasElementos.forEach(function (x) { x.seleccionado = false; });
  return true;
}

function seleccionarNodo(modelo, id, estado, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  var seleccion = (grupo === 2) ? modelo.seleccion2 : modelo.seleccion;
  if (seleccion.modo !== "nodos") return false;
  var n = _nodo(modelo, id);
  if (!n) return false;
  if (grupo === 2) n.seleccionado2 = !!estado;
  else n.seleccionado = !!estado;
  return true;
}

function seleccionarElemento(modelo, id, estado, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  var seleccion = (grupo === 2) ? modelo.seleccion2 : modelo.seleccion;
  if (seleccion.modo !== "elementos") return false;
  var e = _elemento(modelo, id);
  if (!e) return false;
  if (grupo === 2) e.seleccionado2 = !!estado;
  else e.seleccionado = !!estado;
  return true;
}

function seleccionarCarga(modelo, casoIndex, tipo, index, estado, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  var seleccion = (grupo === 2) ? modelo.seleccion2 : modelo.seleccion;
  if (seleccion.modo !== "cargas") return false;
  var caso = _caso(modelo, casoIndex);
  if (!caso) return false;
  var lista = null;
  if (tipo === "nodo") lista = caso.nodosCargados;
  else if (tipo === "uniforme") lista = caso.cargasUniformes;
  else if (tipo === "trapezoidal") lista = caso.cargasTrapezoidales;
  else if (tipo === "puntual") lista = caso.cargasPuntuales;
  else if (tipo === "temperatura") lista = caso.cambiosTemperatura;
  else if (tipo === "desplazamiento") lista = caso.desplazamientosImpuestos;
  if (!lista || index < 0 || index >= lista.length) return false;
  if (grupo === 2) lista[index].seleccionado2 = !!estado;
  else lista[index].seleccionado = !!estado;
  return true;
}

function nodosSeleccionados(modelo, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  return modelo.nodos.filter(function (n) { return (grupo === 2) ? n.seleccionado2 : n.seleccionado; }).map(function (n) { return n.id; });
}

function elementosSeleccionados(modelo, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  return modelo.elementos.filter(function (e) { return (grupo === 2) ? e.seleccionado2 : e.seleccionado; }).map(function (e) { return e.id; });
}

function cargasSeleccionadas(modelo, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  var res = [];
  modelo.casosCarga.forEach(function (caso, ci) {
    caso.nodosCargados.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "nodo", indice: i }); });
    caso.cargasUniformes.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "uniforme", indice: i }); });
    caso.cargasTrapezoidales.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "trapezoidal", indice: i }); });
    caso.cargasPuntuales.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "puntual", indice: i }); });
    caso.cambiosTemperatura.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "temperatura", indice: i }); });
    caso.desplazamientosImpuestos.forEach(function (x, i) { if ((grupo === 2 ? x.seleccionado2 : x.seleccionado)) res.push({ caso: ci, tipo: "desplazamiento", indice: i }); });
  });
  return res;
}


function establecerModoSeleccion2(modelo, modo) {
  if (modo !== "nodos" && modo !== "elementos" && modo !== "cargas") return false;
  modelo.seleccion2.modo = modo;
  limpiarSeleccion2(modelo);
  return true;
}

function limpiarSeleccion2(modelo) {
  modelo.nodos.forEach(function (n) { n.seleccionado2 = false; });
  modelo.elementos.forEach(function (e) { e.seleccionado2 = false; });
  modelo.reacciones.forEach(function (r) { r.seleccionado2 = false; });
  modelo.casosCarga.forEach(function (caso) {
    caso.nodosCargados.forEach(function (x) { x.seleccionado2 = false; });
    caso.cargasUniformes.forEach(function (x) { x.seleccionado2 = false; });
    caso.cargasTrapezoidales.forEach(function (x) { x.seleccionado2 = false; });
    caso.cargasPuntuales.forEach(function (x) { x.seleccionado2 = false; });
    caso.cambiosTemperatura.forEach(function (x) { x.seleccionado2 = false; });
    caso.desplazamientosImpuestos.forEach(function (x) { x.seleccionado2 = false; });
  });
  modelo.masasNodos.forEach(function (x) { x.seleccionado2 = false; });
  modelo.masasElementos.forEach(function (x) { x.seleccionado2 = false; });
  return true;
}

function seleccionarNodo2(modelo, id, estado) {
  return seleccionarNodo(modelo, id, estado, 2);
}

function seleccionarElemento2(modelo, id, estado) {
  return seleccionarElemento(modelo, id, estado, 2);
}

function seleccionarCarga2(modelo, casoIndex, tipo, index, estado) {
  return seleccionarCarga(modelo, casoIndex, tipo, index, estado, 2);
}

function nodosSeleccionados2(modelo) {
  return nodosSeleccionados(modelo, 2);
}

function elementosSeleccionados2(modelo) {
  return elementosSeleccionados(modelo, 2);
}

function cargasSeleccionadas2(modelo) {
  return cargasSeleccionadas(modelo, 2);
}

function limpiarSeleccionGrupo(modelo, grupo) {
  if (grupo === 2) return limpiarSeleccion2(modelo);
  return limpiarSeleccion(modelo);
}

function _idsSet(ids) {
  var set = {};
  (ids || []).forEach(function (id) { set[id] = true; });
  return set;
}

function _renumerarModelo(modelo) {
  var mapaNodes = {};
  modelo.nodos.forEach(function (n, i) { mapaNodes[n.id] = i + 1; n.id = i + 1; });

  modelo.reacciones = modelo.reacciones.filter(function (r) { return Object.prototype.hasOwnProperty.call(mapaNodes, r.nodo); });
  modelo.reacciones.forEach(function (r) { r.nodo = mapaNodes[r.nodo]; });

  var mapaElems = {};
  modelo.elementos.forEach(function (e, i) { mapaElems[e.id] = i + 1; e.id = i + 1; });
  modelo.elementos.forEach(function (e) {
    if (Object.prototype.hasOwnProperty.call(mapaNodes, e.n1)) e.n1 = mapaNodes[e.n1];
    if (Object.prototype.hasOwnProperty.call(mapaNodes, e.n2)) e.n2 = mapaNodes[e.n2];
  });

  modelo.casosCarga.forEach(function (caso) {
    caso.nodosCargados = caso.nodosCargados.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaNodes, l.nodo); })
      .map(function (l) { l.nodo = mapaNodes[l.nodo]; return l; });
    caso.cargasUniformes = caso.cargasUniformes.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaElems, l.elemento); })
      .map(function (l) { l.elemento = mapaElems[l.elemento]; return l; });
    caso.cargasTrapezoidales = caso.cargasTrapezoidales.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaElems, l.elemento); })
      .map(function (l) { l.elemento = mapaElems[l.elemento]; return l; });
    caso.cargasPuntuales = caso.cargasPuntuales.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaElems, l.elemento); })
      .map(function (l) { l.elemento = mapaElems[l.elemento]; return l; });
    caso.cambiosTemperatura = caso.cambiosTemperatura.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaElems, l.elemento); })
      .map(function (l) { l.elemento = mapaElems[l.elemento]; return l; });
    caso.desplazamientosImpuestos = caso.desplazamientosImpuestos.filter(function (l) { return Object.prototype.hasOwnProperty.call(mapaNodes, l.nodo); })
      .map(function (l) { l.nodo = mapaNodes[l.nodo]; return l; });
  });

  modelo.masasNodos = modelo.masasNodos.filter(function (m) { return Object.prototype.hasOwnProperty.call(mapaNodes, m.nodo); })
    .map(function (m) { m.nodo = mapaNodes[m.nodo]; return m; });
  modelo.masasElementos = modelo.masasElementos.filter(function (m) { return Object.prototype.hasOwnProperty.call(mapaElems, m.elemento); })
    .map(function (m) { m.elemento = mapaElems[m.elemento]; return m; });
  modelo.condensacion.nodos = modelo.condensacion.nodos
    .filter(function (id) { return Object.prototype.hasOwnProperty.call(mapaNodes, id); })
    .map(function (id) { return mapaNodes[id]; });
}

function eliminarNodos(modelo, ids) {
  var set = _idsSet(ids);
  var elemsEliminar = modelo.elementos.filter(function (e) { return set[e.n1] || set[e.n2]; }).map(function (e) { return e.id; });
  eliminarElementos(modelo, elemsEliminar);

  modelo.nodos = modelo.nodos.filter(function (n) { return !set[n.id]; });
  modelo.reacciones = modelo.reacciones.filter(function (r) { return !set[r.nodo]; });
  modelo.casosCarga.forEach(function (caso) {
    caso.nodosCargados = caso.nodosCargados.filter(function (l) { return !set[l.nodo]; });
    caso.desplazamientosImpuestos = caso.desplazamientosImpuestos.filter(function (l) { return !set[l.nodo]; });
  });
  modelo.masasNodos = modelo.masasNodos.filter(function (m) { return !set[m.nodo]; });
  modelo.condensacion.nodos = modelo.condensacion.nodos.filter(function (id) { return !set[id]; });
  _renumerarModelo(modelo);
  _marcarModificado();
  return true;
}

function eliminarElementos(modelo, ids) {
  var set = _idsSet(ids);
  modelo.elementos = modelo.elementos.filter(function (e) { return !set[e.id]; });
  modelo.casosCarga.forEach(function (caso) {
    caso.cargasUniformes = caso.cargasUniformes.filter(function (l) { return !set[l.elemento]; });
    caso.cargasTrapezoidales = caso.cargasTrapezoidales.filter(function (l) { return !set[l.elemento]; });
    caso.cargasPuntuales = caso.cargasPuntuales.filter(function (l) { return !set[l.elemento]; });
    caso.cambiosTemperatura = caso.cambiosTemperatura.filter(function (l) { return !set[l.elemento]; });
  });
  modelo.masasElementos = modelo.masasElementos.filter(function (m) { return !set[m.elemento]; });
  _renumerarModelo(modelo);
  _marcarModificado();
  return true;
}

function eliminarCargasSeleccionadas(modelo) {
  if (modelo.seleccion.modo !== "cargas") return false;
  modelo.casosCarga.forEach(function (caso) {
    caso.nodosCargados = caso.nodosCargados.filter(function (x) { return !x.seleccionado; });
    caso.cargasUniformes = caso.cargasUniformes.filter(function (x) { return !x.seleccionado; });
    caso.cargasTrapezoidales = caso.cargasTrapezoidales.filter(function (x) { return !x.seleccionado; });
    caso.cargasPuntuales = caso.cargasPuntuales.filter(function (x) { return !x.seleccionado; });
    caso.cambiosTemperatura = caso.cambiosTemperatura.filter(function (x) { return !x.seleccionado; });
    caso.desplazamientosImpuestos = caso.desplazamientosImpuestos.filter(function (x) { return !x.seleccionado; });
  });
  modelo.masasNodos = modelo.masasNodos.filter(function (x) { return !x.seleccionado; });
  modelo.masasElementos = modelo.masasElementos.filter(function (x) { return !x.seleccionado; });
  limpiarSeleccion(modelo);
  _marcarModificado();
  return true;
}

function eliminarSeleccion(modelo) {
  if (modelo.seleccion.modo === "nodos") return eliminarNodos(modelo, nodosSeleccionados(modelo));
  if (modelo.seleccion.modo === "elementos") return eliminarElementos(modelo, elementosSeleccionados(modelo));
  if (modelo.seleccion.modo === "cargas") return eliminarCargasSeleccionadas(modelo);
  return false;
}

function _tokens(linea) {
  if (typeof linea === "undefined") return [];
  return linea.trim().split(/\s+/).filter(function (x) { return x !== ""; });
}

function _leerLineasDatos(texto) {
  return texto.split(/\r?\n/).slice(1).map(function (line) { return line.split("#")[0].trim(); }).filter(function (line) { return line.length > 0; });
}

function codigo3ddAModelo(texto) {
  var raw = texto.split(/\r?\n/);
  var modelo = crearModelo(raw.length ? raw[0].trim() : "Frame3DD model");
  var data = _leerLineasDatos(texto);
  var i = 0;
  function next() { return data[i++]; }
  function nextTokens() {
    if (typeof data[i] === "undefined") return [];
    return _tokens(next());
  }

  var nN = parseInt(nextTokens()[0], 10);
  for (var a = 0; a < nN; a++) {
    var t = nextTokens();
    agregarNodo(modelo, t[1], t[2], t[3], t[4]);
    modelo.nodos[modelo.nodos.length - 1].id = parseInt(t[0], 10);
  }
  _renumerarModelo(modelo);

  var nR = parseInt(nextTokens()[0], 10);
  for (var b = 0; b < nR; b++) {
    var tr = nextTokens();
    agregarReaccion(modelo, tr[0], tr[1], tr[2], tr[3], tr[4], tr[5], tr[6]);
  }

  var nE = parseInt(nextTokens()[0], 10);
  for (var c = 0; c < nE; c++) {
    var te = nextTokens();
    agregarElemento(modelo, te[1], te[2], {
      Ax: te[3], Asy: te[4], Asz: te[5], Jx: te[6], Iy: te[7], Iz: te[8],
      E: te[9], G: te[10], roll: te[11], densidad: te[12],
    });
    modelo.elementos[modelo.elementos.length - 1].id = parseInt(te[0], 10);
  }
  _renumerarModelo(modelo);

  modelo.shear = parseInt(nextTokens()[0], 10);
  modelo.geom = parseInt(nextTokens()[0], 10);
  modelo.exaggStatic = _numero(nextTokens()[0], 1);
  modelo.scale = _numero(nextTokens()[0], 1);
  modelo.dx = _numero(nextTokens()[0], -1);

  var nL = parseInt(nextTokens()[0], 10);
  for (var L = 0; L < nL; L++) {
    var caso;
    if (L === 0 && modelo.casosCarga && modelo.casosCarga.length > 0) {
      caso = modelo.casosCarga[0];
    } else {
      agregarCasoCarga(modelo);
      caso = modelo.casosCarga[modelo.casosCarga.length - 1];
    }
    var tg = nextTokens();
    caso.gX = _numero(tg[0]); caso.gY = _numero(tg[1]); caso.gZ = _numero(tg[2]);

    var nF = parseInt(nextTokens()[0], 10);
    for (var f = 0; f < nF; f++) {
      var tf = nextTokens();
      caso.nodosCargados.push({ nodo: _numero(tf[0]), fx: _numero(tf[1]), fy: _numero(tf[2]), fz: _numero(tf[3]), mxx: _numero(tf[4]), myy: _numero(tf[5]), mzz: _numero(tf[6]), seleccionado: false, seleccionado2: false });
    }
    var nU = parseInt(nextTokens()[0], 10);
    for (var u = 0; u < nU; u++) {
      var tu = nextTokens();
      caso.cargasUniformes.push({ elemento: _numero(tu[0]), ux: _numero(tu[1]), uy: _numero(tu[2]), uz: _numero(tu[3]), seleccionado: false, seleccionado2: false });
    }
    var nW = parseInt(nextTokens()[0], 10);
    for (var w = 0; w < nW; w++) {
      var t1 = nextTokens();
      var t2 = nextTokens();
      var t3 = nextTokens();
      caso.cargasTrapezoidales.push({
        elemento: _numero(t1[0]),
        xx1: _numero(t1[1]), xx2: _numero(t1[2]), wx1: _numero(t1[3]), wx2: _numero(t1[4]),
        xy1: _numero(t2[0]), xy2: _numero(t2[1]), wy1: _numero(t2[2]), wy2: _numero(t2[3]),
        xz1: _numero(t3[0]), xz2: _numero(t3[1]), wz1: _numero(t3[2]), wz2: _numero(t3[3]),
        seleccionado: false, seleccionado2: false,
      });
    }
    var nP = parseInt(nextTokens()[0], 10);
    for (var p = 0; p < nP; p++) {
      var tp = nextTokens();
      caso.cargasPuntuales.push({ elemento: _numero(tp[0]), px: _numero(tp[1]), py: _numero(tp[2]), pz: _numero(tp[3]), x: _numero(tp[4]), seleccionado: false, seleccionado2: false });
    }
    var nT = parseInt(nextTokens()[0], 10);
    for (var t = 0; t < nT; t++) {
      var tt = nextTokens();
      caso.cambiosTemperatura.push({
        elemento: _numero(tt[0]), a: _numero(tt[1]), hy: _numero(tt[2]), hz: _numero(tt[3]),
        tyMas: _numero(tt[4]), tyMenos: _numero(tt[5]), tzMas: _numero(tt[6]), tzMenos: _numero(tt[7]),
        seleccionado: false, seleccionado2: false,
      });
    }
    var nD = parseInt(nextTokens()[0], 10);
    for (var d = 0; d < nD; d++) {
      var td = nextTokens();
      caso.desplazamientosImpuestos.push({
        nodo: _numero(td[0]), dx: _numero(td[1]), dy: _numero(td[2]), dz: _numero(td[3]),
        dxx: _numero(td[4]), dyy: _numero(td[5]), dzz: _numero(td[6]), seleccionado: false, seleccionado2: false,
      });
    }
  }

  if (i < data.length) {
    modelo.nM = parseInt(nextTokens()[0], 10);
  }
  if (modelo.nM > 0) {
    modelo.metodoModal = parseInt(nextTokens()[0], 10);
    modelo.lump = parseInt(nextTokens()[0], 10);
    modelo.tol = _numero(nextTokens()[0], 1e-4);
    modelo.shift = _numero(nextTokens()[0], 0);
    modelo.exaggModal = _numero(nextTokens()[0], 1);
    var nI = parseInt(nextTokens()[0], 10);
    for (var ii = 0; ii < nI; ii++) {
      var ti = nextTokens();
      modelo.masasNodos.push({ nodo: _numero(ti[0]), masa: _numero(ti[1]), ixx: _numero(ti[2]), iyy: _numero(ti[3]), izz: _numero(ti[4]), seleccionado: false, seleccionado2: false });
    }
    var nX = parseInt(nextTokens()[0], 10);
    for (var xx = 0; xx < nX; xx++) {
      var tx = nextTokens();
      modelo.masasElementos.push({ elemento: _numero(tx[0]), masa: _numero(tx[1]), seleccionado: false, seleccionado2: false });
    }
    modelo.nA = parseInt(nextTokens()[0], 10);
    if (modelo.nA > 0) {
      var animTokens = nextTokens();
      modelo.modosAnimar = animTokens.slice(0, modelo.nA).map(_numero);
      modelo.pan = _numero(animTokens[modelo.nA], 0);
    }
    modelo.condensacion.metodo = 0;
    modelo.condensacion.nodos = [];
    modelo.condensacion.banderas = [];
    modelo.condensacion.modos = [];
    if (i < data.length) {
      modelo.condensacion.metodo = parseInt(nextTokens()[0], 10);
      if (isNaN(modelo.condensacion.metodo)) modelo.condensacion.metodo = 0;
      var nC = 0;
      if (i < data.length) {
        nC = parseInt(nextTokens()[0], 10);
        if (isNaN(nC)) nC = 0;
      }
      for (var cc = 0; cc < nC; cc++) {
        var tc = nextTokens();
        if (!tc || tc.length < 7) break;
        modelo.condensacion.nodos.push(_numero(tc[0]));
        if (!modelo.condensacion.banderas) modelo.condensacion.banderas = [];
        modelo.condensacion.banderas.push({
          nodo: _numero(tc[0]),
          cx: _numero(tc[1]), cy: _numero(tc[2]), cz: _numero(tc[3]),
          cxx: _numero(tc[4]), cyy: _numero(tc[5]), czz: _numero(tc[6]),
        });
      }
      if (modelo.condensacion.metodo > 1 && i < data.length) {
        var tm = nextTokens();
        if (tm) modelo.condensacion.modos = tm.map(_numero);
      }
    }
  }

  if (modelo.casosCarga.length === 0) agregarCasoCarga(modelo);

  return modelo;
}

function modeloACodigo3dd(modelo) {
  var lines = [];
  lines.push(modelo.titulo);
  lines.push("");
  lines.push("# node data ...");
  lines.push(modelo.nodos.length + "\t\t\t# number of nodes");
  modelo.nodos.forEach(function (n) {
    lines.push("  " + n.id + "\t" + n.x + "\t" + n.y + "\t" + n.z + "\t" + n.r);
  });
  lines.push("");
  lines.push("# reaction data ...");
  lines.push(modelo.reacciones.length + "\t\t\t# number of nodes with reactions");
  modelo.reacciones.forEach(function (r) {
    lines.push("  " + r.nodo + "\t" + r.rx + "\t" + r.ry + "\t" + r.rz + "\t" + r.rxx + "\t" + r.ryy + "\t" + r.rzz);
  });
  lines.push("");
  lines.push("# frame element data ...");
  lines.push(modelo.elementos.length + "\t\t\t# number of frame elements");
  modelo.elementos.forEach(function (e) {
    lines.push("  " + e.id + "  " + e.n1 + "  " + e.n2 + "\t" + e.Ax + "\t" + e.Asy + "\t" + e.Asz + "\t" + e.Jx + "\t" + e.Iy + "\t" + e.Iz + "\t" + e.E + "\t" + e.G + "\t" + e.roll + "\t" + e.densidad);
  });
  lines.push(modelo.shear + "\t\t\t\t# 1: include shear deformation");
  lines.push(modelo.geom + "\t\t\t\t# 1: include geometric stiffness");
  lines.push(modelo.exaggStatic + "\t\t\t\t# exaggerate static mesh deformations");
  lines.push(modelo.scale + "\t\t\t\t# zoom scale for 3D plotting");
  lines.push(modelo.dx + "\t\t\t\t# dx");
  lines.push("");
  lines.push("# load data ...");
  lines.push(modelo.casosCarga.length + "\t\t\t\t# number of static load cases");
  modelo.casosCarga.forEach(function (caso, ci) {
    lines.push("");
    lines.push("# Begin Static Load Case " + (ci + 1));
    lines.push(caso.gX + "\t\t" + caso.gY + "\t\t" + caso.gZ);
    lines.push(caso.nodosCargados.length + "\t\t\t\t# number of loaded nodes");
    caso.nodosCargados.forEach(function (n) {
      lines.push("  " + n.nodo + "\t" + n.fx + "\t" + n.fy + "\t" + n.fz + "\t" + n.mxx + "\t" + n.myy + "\t" + n.mzz);
    });
    lines.push(caso.cargasUniformes.length + "\t\t\t\t# number of uniform loads");
    caso.cargasUniformes.forEach(function (u) {
      lines.push("  " + u.elemento + "\t" + u.ux + "\t" + u.uy + "\t" + u.uz);
    });
    lines.push(caso.cargasTrapezoidales.length + "\t\t\t\t# number of trapezoidal loads");
    caso.cargasTrapezoidales.forEach(function (w) {
      lines.push("  " + w.elemento + "\t" + w.xx1 + "\t" + w.xx2 + "\t" + w.wx1 + "\t" + w.wx2);
      lines.push("         " + w.xy1 + "\t" + w.xy2 + "\t" + w.wy1 + "\t" + w.wy2);
      lines.push("         " + w.xz1 + "\t" + w.xz2 + "\t" + w.wz1 + "\t" + w.wz2);
    });
    lines.push(caso.cargasPuntuales.length + "\t\t\t\t# number of point loads");
    caso.cargasPuntuales.forEach(function (p) {
      lines.push("  " + p.elemento + "\t" + p.px + "\t" + p.py + "\t" + p.pz + "\t" + p.x);
    });
    lines.push(caso.cambiosTemperatura.length + "\t\t\t\t# number of temperature loads");
    caso.cambiosTemperatura.forEach(function (t) {
      lines.push("  " + t.elemento + "\t" + t.a + "\t" + t.hy + "\t" + t.hz + "\t" + t.tyMas + "\t" + t.tyMenos + "\t" + t.tzMas + "\t" + t.tzMenos);
    });
    lines.push(caso.desplazamientosImpuestos.length + "\t\t\t\t# number of imposed displacements");
    caso.desplazamientosImpuestos.forEach(function (d) {
      lines.push("  " + d.nodo + "\t" + d.dx + "\t" + d.dy + "\t" + d.dz + "\t" + d.dxx + "\t" + d.dyy + "\t" + d.dzz);
    });
    lines.push("# End of static load case");
  });

  if (modelo.nM > 0) {
    lines.push("");
    lines.push("# dynamic analysis data ...");
    lines.push(modelo.nM + "\t\t\t\t# number of desired dynamic modes");
    lines.push(modelo.metodoModal + "\t\t\t\t# 1: subspace Jacobi, 2: Stodola");
    lines.push(modelo.lump + "\t\t\t\t# 0: consistent mass, 1: lumped mass");
    lines.push(modelo.tol + "\t\t\t\t# tolerance");
    lines.push(modelo.shift + "\t\t\t\t# shift");
    lines.push(modelo.exaggModal + "\t\t\t\t# exaggerate modal mesh deformations");
    lines.push(modelo.masasNodos.length + "\t\t\t\t# number of nodes with extra mass");
    modelo.masasNodos.forEach(function (m) {
      lines.push("  " + m.nodo + "\t" + m.masa + "\t" + m.ixx + "\t" + m.iyy + "\t" + m.izz);
    });
    lines.push(modelo.masasElementos.length + "\t\t\t\t# number of frame elements with extra mass");
    modelo.masasElementos.forEach(function (m) {
      lines.push("  " + m.elemento + "\t" + m.masa);
    });
    lines.push(modelo.nA + "\t\t\t\t# number of modes to animate");
    if (modelo.nA > 0) {
      lines.push("  " + modelo.modosAnimar.join("  ") + "\t\t\t\t# modes to animate");
      lines.push(modelo.pan + "\t\t\t\t# pan rate");
    }
    lines.push(modelo.condensacion.metodo + "\t\t\t\t# condensation method");
    lines.push((modelo.condensacion.nodos ? modelo.condensacion.nodos.length : 0) + "\t\t\t\t# number of condensed nodes");
    (modelo.condensacion.banderas || []).forEach(function (b) {
      lines.push("  " + b.nodo + "\t" + b.cx + "\t" + b.cy + "\t" + b.cz + "\t" + b.cxx + "\t" + b.cyy + "\t" + b.czz);
    });
    if (modelo.condensacion.metodo > 1) {
      lines.push((modelo.condensacion.modos || []).join("  ") + "\t\t\t\t# retained modes");
    }
  }

  return lines.join("\n");
}

function parsearResultadosFrame3DD(texto) {
  var frecuencias = [];
  var regexFreq = /(\d+)\s+([\d.eE+-]+)\s*(Hz|rad\/s|rad\/sec)/g;
  var m;
  while ((m = regexFreq.exec(texto)) !== null) {
    frecuencias.push({ modo: parseInt(m[1], 10), valor: parseFloat(m[2]), unidad: m[3] });
  }
  var desplazamientos = [];
  var regexDisp = /N\d+\s+[-\d.eE+]+\s+[-\d.eE+]+\s+[-\d.eE+]/g;
  // best-effort: store raw lines containing displacement tables
  var lineas = texto.split(/\r?\n/);
  var enDesp = false;
  lineas.forEach(function (line) {
    if (/displace/i.test(line)) enDesp = true;
    if (enDesp && /^\s*\d+/.test(line) && /-?\d+\.\d/.test(line)) {
      var nums = line.trim().split(/\s+/);
      if (nums.length >= 4) desplazamientos.push({ nodo: parseInt(nums[0], 10), valores: nums.slice(1).map(Number) });
    }
  });
  return { texto: texto, frecuencias: frecuencias, desplazamientos: desplazamientos, reacciones: [] };
}

async function ejecutarFrame3DD(modelo, opciones) {
  opciones = opciones || {};
  if (typeof Frame3DD !== "function") {
    return { ok: false, error: "Frame3DD no esta disponible" };
  }
  var codigo = modeloACodigo3dd(modelo);
  var modulo = await Frame3DD({
    arguments: ["-i", "input.3dd", "-o", "output.txt", "-q"],
    print: function () {},
    printErr: function () {},
    locateFile: function (path) {
      if (typeof window !== "undefined" && window.__WASM__ && window.__WASM__["vendor/" + path]) {
        return window.__WASM__["vendor/" + path];
      }
      return "src/vendor/" + path;
    },
  });
  modulo.FS.writeFile("input.3dd", codigo);
  modulo.callMain(["-i", "input.3dd", "-o", "output.txt", "-q"]);
  var salida = modulo.FS.readFile("output.txt", { encoding: "utf8" });
  return { ok: true, codigo: codigo, salida: salida, resultados: parsearResultadosFrame3DD(salida) };
}

function obtenerCodigo3dd(modelo) {
  return modeloACodigo3dd(modelo);
}

function plano_corte(A, B, C, D) {
  A = _numero(A, 0);
  B = _numero(B, 0);
  C = _numero(C, 1);
  D = _numero(D, 0);
  var len = Math.sqrt(A * A + B * B + C * C) || 1;
  return [A / len, B / len, C / len, D / len];
}

function plano_corte_arriba(modelo, plano) {
  if (!plano || !Array.isArray(plano) || plano.length < 4) return null;
  var modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.nodos || modelo.nodos.length === 0) return plano;
  var A = plano[0], B = plano[1], C = plano[2];
  var valores = [];
  modelo.nodos.forEach(function (n) {
    valores.push(A * n.x + B * n.y + C * n.z);
  });
  valores.sort(function (a, b) { return a - b; });
  var unicos = [];
  valores.forEach(function (v) {
    if (unicos.length === 0 || Math.abs(v - unicos[unicos.length - 1]) > 1e-9) unicos.push(v);
  });
  if (unicos.length === 0) return plano;
  var valorActual = -plano[3];
  var idx = -1;
  for (var i = 0; i < unicos.length; i++) {
    if (unicos[i] >= valorActual - 1e-9 && unicos[i] <= valorActual + 1e-9) { idx = i; break; }
  }
  if (idx === -1) {
    for (var i = 0; i < unicos.length; i++) {
      if (unicos[i] > valorActual) { idx = i; break; }
    }
    if (idx === -1) idx = 0;
    var nuevoValor = unicos[idx];
    return plano_corte(A, B, C, -nuevoValor);
  }
  var siguienteIdx = (idx + 1) % unicos.length;
  var nuevoValor = unicos[siguienteIdx];
  return plano_corte(A, B, C, -nuevoValor);
}

function plano_corte_abajo(modelo, plano) {
  if (!plano || !Array.isArray(plano) || plano.length < 4) return null;
  var modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.nodos || modelo.nodos.length === 0) return plano;
  var A = plano[0], B = plano[1], C = plano[2];
  var valores = [];
  modelo.nodos.forEach(function (n) {
    valores.push(A * n.x + B * n.y + C * n.z);
  });
  valores.sort(function (a, b) { return a - b; });
  var unicos = [];
  valores.forEach(function (v) {
    if (unicos.length === 0 || Math.abs(v - unicos[unicos.length - 1]) > 1e-9) unicos.push(v);
  });
  if (unicos.length === 0) return plano;
  var valorActual = -plano[3];
  var idx = -1;
  for (var i = 0; i < unicos.length; i++) {
    if (unicos[i] >= valorActual - 1e-9 && unicos[i] <= valorActual + 1e-9) { idx = i; break; }
  }
  if (idx === -1) {
    for (var i = unicos.length - 1; i >= 0; i--) {
      if (unicos[i] < valorActual) { idx = i; break; }
    }
    if (idx === -1) idx = unicos.length - 1;
    var nuevoValor = unicos[idx];
    return plano_corte(A, B, C, -nuevoValor);
  }
  var anteriorIdx = (idx - 1 + unicos.length) % unicos.length;
  var nuevoValor = unicos[anteriorIdx];
  return plano_corte(A, B, C, -nuevoValor);
}

function plano_corte_inicial(modelo, eje) {
  var modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.nodos || modelo.nodos.length === 0) {
    return plano_corte(0, 0, 1, 0);
  }
  eje = String(eje || "z").toLowerCase();
  var A = 0, B = 0, C = 0;
  if (eje === "x") A = 1;
  else if (eje === "y") B = 1;
  else C = 1;
  var valores = [];
  modelo.nodos.forEach(function (n) {
    valores.push(A * n.x + B * n.y + C * n.z);
  });
  valores.sort(function (a, b) { return a - b; });
  // Empezar desde el menor valor de los nodos
  var nuevoValor = valores[0];
  return plano_corte(A, B, C, -nuevoValor);
}

function modeloActualEstructura(modelo) {
  if (modelo) return modelo;
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    return Kernel.vars("ModeloActual");
  }
  return null;
}

function get_puntos_corte(modelo, plano) {
  if (!plano || !Array.isArray(plano) || plano.length < 4) return [];
  var modelo = modeloActualEstructura(modelo);
  if (!modelo) return [];
  var A = plano[0], B = plano[1], C = plano[2], D = plano[3];
  var puntos = [];
  var nodosSeleccionados = {};
  (modelo.seleccion && modelo.seleccion.modo === "nodos") ?
    nodosSeleccionados(modelo).forEach(function (id) { nodosSeleccionados[id] = true; }) : null;
  modelo.elementos.forEach(function (e) {
    var n1 = _nodo(modelo, e.n1);
    var n2 = _nodo(modelo, e.n2);
    if (!n1 || !n2) return;
    if (nodosSeleccionados && !(nodosSeleccionados[e.n1] || nodosSeleccionados[e.n2])) return;
    var v1 = A * n1.x + B * n1.y + C * n1.z + D;
    var v2 = A * n2.x + B * n2.y + C * n2.z + D;
    var enPlano1 = Math.abs(v1) < 1e-9;
    var enPlano2 = Math.abs(v2) < 1e-9;
    if (enPlano1 && enPlano2) {
      // Ambos nodos en el plano: el elemento entero esta en el plano, agregar ambos nodos
      puntos.push({ x: n1.x, y: n1.y, z: n1.z, elemento: e.id, n1: e.n1, n2: e.n2 });
      puntos.push({ x: n2.x, y: n2.y, z: n2.z, elemento: e.id, n1: e.n1, n2: e.n2 });
    } else if (enPlano1) {
      puntos.push({ x: n1.x, y: n1.y, z: n1.z, elemento: e.id, n1: e.n1, n2: e.n2 });
    } else if (enPlano2) {
      puntos.push({ x: n2.x, y: n2.y, z: n2.z, elemento: e.id, n1: e.n1, n2: e.n2 });
    } else if ((v1 < 0 && v2 > 0) || (v1 > 0 && v2 < 0)) {
      var t = v1 / (v1 - v2);
      puntos.push({
        x: n1.x + (n2.x - n1.x) * t,
        y: n1.y + (n2.y - n1.y) * t,
        z: n1.z + (n2.z - n1.z) * t,
        elemento: e.id,
        n1: e.n1,
        n2: e.n2
      });
    }
  });
  return puntos;
}

function planos_perpendiculares(modelo, eje) {
  var modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.nodos || modelo.nodos.length === 0) return [];
  eje = String(eje || "z").toLowerCase();
  var planes = [];
  var coords = [];
  modelo.nodos.forEach(function (n) {
    if (eje === "x") coords.push(n.x);
    else if (eje === "y") coords.push(n.y);
    else coords.push(n.z);
  });
  coords.sort(function (a, b) { return a - b; });
  var unicos = [];
  coords.forEach(function (c) {
    if (unicos.length === 0 || Math.abs(c - unicos[unicos.length - 1]) > 1e-6) unicos.push(c);
  });
  unicos.forEach(function (c) {
    if (eje === "x") planes.push(plano_corte(1, 0, 0, -c));
    else if (eje === "y") planes.push(plano_corte(0, 1, 0, -c));
    else planes.push(plano_corte(0, 0, 1, -c));
  });
  return planes;
}

function plano_corte_str(plano) {
  if (!plano || !Array.isArray(plano) || plano.length < 4) return "";
  var A = plano[0], B = plano[1], C = plano[2], D = plano[3];
  // Redondear para evitar ruido flotante
  function rnd(v) { return Math.round(v * 1e6) / 1e6; }
  A = rnd(A); B = rnd(B); C = rnd(C); D = rnd(D);
  var eps = 1e-9;
  var terms = [];
  var vars = ["x", "y", "z"];
  var coeffs = [A, B, C];
  for (var i = 0; i < 3; i++) {
    var c = coeffs[i];
    if (Math.abs(c) < eps) continue;
    var sign = c < 0 ? "-" : "+";
    var absC = Math.abs(c);
    var coefStr = (Math.abs(absC - 1) < eps) ? "" : String(absC);
    terms.push({ sign: sign, coef: coefStr, var: vars[i] });
  }
  if (terms.length === 0) return "";
  // Construir lado izquierdo
  var left = "";
  terms.forEach(function (t, idx) {
    if (idx === 0) {
      left += (t.sign === "-" ? "-" : "") + t.coef + t.var;
    } else {
      left += " " + t.sign + " " + t.coef + t.var;
    }
  });
  var rhs = rnd(-D);
  // Formato normal: si solo un termino, "x=8"
  if (terms.length === 1) {
    return left + "=" + rhs;
  }
  return left + "=" + rhs;
}

if (typeof window !== "undefined") {
  window.plano_corte = plano_corte;
  window.plano_corte_arriba = plano_corte_arriba;
  window.plano_corte_abajo = plano_corte_abajo;
  window.plano_corte_inicial = plano_corte_inicial;
  window.get_puntos_corte = get_puntos_corte;
  window.planos_perpendiculares = planos_perpendiculares;
  window.plano_corte_str = plano_corte_str;
  window["plano-corte-str"] = plano_corte_str;
  window["plano-corte"] = plano_corte;
  window["plano-corte-arriba"] = plano_corte_arriba;
  window["plano-corte-abajo"] = plano_corte_abajo;
  window["plano-corte-inicial"] = plano_corte_inicial;
  window["get-puntos-corte"] = get_puntos_corte;
  window["planos-perpendiculares"] = planos_perpendiculares;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports.plano_corte = plano_corte;
  module.exports.plano_corte_arriba = plano_corte_arriba;
  module.exports.plano_corte_abajo = plano_corte_abajo;
  module.exports.plano_corte_inicial = plano_corte_inicial;
  module.exports.get_puntos_corte = get_puntos_corte;
  module.exports.planos_perpendiculares = planos_perpendiculares;
}

function leerArchivo3ddDesdeTexto(texto) {
  return codigo3ddAModelo(texto);
}

function leerArchivo3ddDesdeFile(file) {
  return new Promise(function (resolve, reject) {
    if (typeof FileReader === "undefined") {
      reject(new Error("FileReader no disponible"));
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        resolve(codigo3ddAModelo(reader.result));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = function () { reject(reader.error); };
    reader.readAsText(file);
  });
}

async function obtenerSqlJs() {
  if (typeof initSqlEstructura === "function" && sqlEstructuraDisponible()) {
    return initSqlEstructura();
  }
  if (typeof initSqlJs === "function") {
    return initSqlJs();
  }
  throw new Error("sql.js no esta disponible");
}

async function construirBaseDatosSQL(modelo) {
  var SQL = await obtenerSqlJs();
  var db = new SQL.Database();
  db.run("CREATE TABLE nodos (id INTEGER, x REAL, y REAL, z REAL, r REAL, seleccionado INTEGER, seleccionado2 INTEGER)");
  db.run("CREATE TABLE elementos (id INTEGER, n1 INTEGER, n2 INTEGER, Ax REAL, Asy REAL, Asz REAL, Jx REAL, Iy REAL, Iz REAL, E REAL, G REAL, roll REAL, densidad REAL, seleccionado INTEGER, seleccionado2 INTEGER)");
  db.run("CREATE TABLE reacciones (nodo INTEGER, rx REAL, ry REAL, rz REAL, rxx REAL, ryy REAL, rzz REAL)");
  db.run("CREATE TABLE masas_nodos (nodo INTEGER, masa REAL, ixx REAL, iyy REAL, izz REAL)");
  db.run("CREATE TABLE masas_elementos (elemento INTEGER, masa REAL)");

  modelo.nodos.forEach(function (n) {
    db.run("INSERT INTO nodos VALUES (?,?,?,?,?,?,?)", [n.id, n.x, n.y, n.z, n.r, n.seleccionado ? 1 : 0, n.seleccionado2 ? 1 : 0]);
  });
  modelo.elementos.forEach(function (e) {
    db.run("INSERT INTO elementos VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", [e.id, e.n1, e.n2, e.Ax, e.Asy, e.Asz, e.Jx, e.Iy, e.Iz, e.E, e.G, e.roll, e.densidad, e.seleccionado ? 1 : 0, e.seleccionado2 ? 1 : 0]);
  });
  modelo.reacciones.forEach(function (r) {
    db.run("INSERT INTO reacciones VALUES (?,?,?,?,?,?,?)", [r.nodo, r.rx, r.ry, r.rz, r.rxx, r.ryy, r.rzz]);
  });
  modelo.masasNodos.forEach(function (m) {
    db.run("INSERT INTO masas_nodos VALUES (?,?,?,?,?)", [m.nodo, m.masa, m.ixx, m.iyy, m.izz]);
  });
  modelo.masasElementos.forEach(function (m) {
    db.run("INSERT INTO masas_elementos VALUES (?,?)", [m.elemento, m.masa]);
  });
  return db;
}

async function consultarSQL(modelo, sql) {
  var db = await construirBaseDatosSQL(modelo);
  try {
    var res = db.exec(sql);
    return res;
  } finally {
    db.close();
  }
}

async function seleccionarPorSQL(modelo, tipo, where, grupo) {
  grupo = (grupo === 2) ? 2 : 1;
  var tabla = (tipo === "elementos") ? "elementos" : "nodos";
  var idCol = (tipo === "elementos") ? "id" : "id";
  var sql = "SELECT " + idCol + " FROM " + tabla;
  if (where && String(where).trim() !== "") sql += " WHERE " + where;
  var res = await consultarSQL(modelo, sql);
  var ids = [];
  if (res && res.length && res[0].values) {
    res[0].values.forEach(function (row) { ids.push(row[0]); });
  }
  if (tipo === "elementos") {
    ids.forEach(function (id) { seleccionarElemento(modelo, id, true, grupo); });
  } else {
    ids.forEach(function (id) { seleccionarNodo(modelo, id, true, grupo); });
  }
  return ids;
}

if (typeof window !== "undefined") {
  window.Estructura = {
    crearModelo: crearModelo,
    agregarNodo: agregarNodo,
    agregarReaccion: agregarReaccion,
    agregarElemento: agregarElemento,
    agregarCasoCarga: agregarCasoCarga,
    agregarCargaNodo: agregarCargaNodo,
    agregarCargaUniforme: agregarCargaUniforme,
    agregarCargaTrapezoidal: agregarCargaTrapezoidal,
    agregarCargaPuntual: agregarCargaPuntual,
    agregarCambioTemperatura: agregarCambioTemperatura,
    agregarDesplazamientoImpuesto: agregarDesplazamientoImpuesto,
    configurarAnalisisDinamico: configurarAnalisisDinamico,
    agregarMasaNodo: agregarMasaNodo,
    agregarMasaElemento: agregarMasaElemento,
    configurarAnimacion: configurarAnimacion,
    configurarCondensacion: configurarCondensacion,
    establecerModoSeleccion: establecerModoSeleccion,
    establecerModoSeleccion2: establecerModoSeleccion2,
    limpiarSeleccion: limpiarSeleccion,
    limpiarSeleccion2: limpiarSeleccion2,
    seleccionarNodo: seleccionarNodo,
    seleccionarElemento: seleccionarElemento,
    seleccionarCarga: seleccionarCarga,
    seleccionarNodo2: seleccionarNodo2,
    seleccionarElemento2: seleccionarElemento2,
    seleccionarCarga2: seleccionarCarga2,
    nodosSeleccionados: nodosSeleccionados,
    elementosSeleccionados: elementosSeleccionados,
    cargasSeleccionadas: cargasSeleccionadas,
    nodosSeleccionados2: nodosSeleccionados2,
    elementosSeleccionados2: elementosSeleccionados2,
    cargasSeleccionadas2: cargasSeleccionadas2,
    eliminarNodos: eliminarNodos,
    eliminarElementos: eliminarElementos,
    eliminarCargasSeleccionadas: eliminarCargasSeleccionadas,
    eliminarSeleccion: eliminarSeleccion,
    modeloACodigo3dd: modeloACodigo3dd,
    codigo3ddAModelo: codigo3ddAModelo,
    obtenerCodigo3dd: obtenerCodigo3dd,
    leerArchivo3ddDesdeTexto: leerArchivo3ddDesdeTexto,
    leerArchivo3ddDesdeFile: leerArchivo3ddDesdeFile,
    ejecutarFrame3DD: ejecutarFrame3DD,
    construirBaseDatosSQL: construirBaseDatosSQL,
    consultarSQL: consultarSQL,
    seleccionarPorSQL: seleccionarPorSQL,
    plano_corte: plano_corte,
    plano_corte_arriba: plano_corte_arriba,
    plano_corte_abajo: plano_corte_abajo,
    plano_corte_str: plano_corte_str,
    get_puntos_corte: get_puntos_corte,
    planos_perpendiculares: planos_perpendiculares,
  };
  window.crearModelo = crearModelo;
  window.modeloACodigo3dd = modeloACodigo3dd;
  window.codigo3ddAModelo = codigo3ddAModelo;
  window.obtenerCodigo3dd = obtenerCodigo3dd;
  window.leerArchivo3ddDesdeTexto = leerArchivo3ddDesdeTexto;
  window.leerArchivo3ddDesdeFile = leerArchivo3ddDesdeFile;
  window.ejecutarFrame3DD = ejecutarFrame3DD;
  window.construirBaseDatosSQL = construirBaseDatosSQL;
  window.consultarSQL = consultarSQL;
  window.seleccionarPorSQL = seleccionarPorSQL;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    crearModelo: crearModelo,
    modeloACodigo3dd: modeloACodigo3dd,
    codigo3ddAModelo: codigo3ddAModelo,
    ejecutarFrame3DD: ejecutarFrame3DD,
  };
}


function agruparElementosPorMaterial(modelo) {
  modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.elementos) return [];
  var grupos = {};
  modelo.elementos.forEach(function (e) {
    var key = (e.E || 0) + "|" + (e.G || 0) + "|" + (e.densidad || 0) + "|" + (e.roll || 0);
    if (!grupos[key]) {
      grupos[key] = { E: e.E, G: e.G, densidad: e.densidad, roll: e.roll, elementos: [] };
    }
    grupos[key].elementos.push(e.id);
  });
  var res = [];
  Object.keys(grupos).forEach(function (k) { res.push(grupos[k]); });
  return res;
}

if (typeof window !== "undefined") {
  window.agruparElementosPorMaterial = agruparElementosPorMaterial;
}


function agruparElementosPorSeccion(modelo) {
  modelo = modeloActualEstructura(modelo);
  if (!modelo || !modelo.elementos) return [];
  var grupos = {};
  modelo.elementos.forEach(function (e) {
    var key = (e.Ax || 0) + "|" + (e.Asy || 0) + "|" + (e.Asz || 0) + "|" + (e.Jx || 0) + "|" + (e.Iy || 0) + "|" + (e.Iz || 0);
    if (!grupos[key]) {
      grupos[key] = { Ax: e.Ax, Asy: e.Asy, Asz: e.Asz, Jx: e.Jx, Iy: e.Iy, Iz: e.Iz, elementos: [] };
    }
    grupos[key].elementos.push(e.id);
  });
  var res = [];
  Object.keys(grupos).forEach(function (k) { res.push(grupos[k]); });
  return res;
}

if (typeof window !== "undefined") {
  window.agruparElementosPorSeccion = agruparElementosPorSeccion;
}
