// Tests de estructura
if (typeof nuevo_test === "function") {
  nuevo_test("crearModelo existe", "Verifica funcion disponible", function () {
    return typeof crearModelo === "function";
  }, true);

  nuevo_test("agregar y eliminar nodo en cascada", "Elimina elemento asociado al nodo", function () {
    var m = crearModelo("Test");
    var n1 = agregarNodo(m, 0, 0, 0, 0);
    var n2 = agregarNodo(m, 10, 0, 0, 0);
    var e1 = agregarElemento(m, n1, n2, { Ax: 1, Asy: 1, Asz: 1, Jx: 1, Iy: 1, Iz: 1, E: 1, G: 1 });
    eliminarNodos(m, [n1]);
    return m.elementos.length === 0 && m.nodos.length === 1;
  }, true);

  nuevo_test("seleccion por modo", "Solo permite seleccionar nodos en modo nodos", function () {
    var m = crearModelo("Test");
    var n1 = agregarNodo(m, 0, 0, 0, 0);
    establecerModoSeleccion(m, "nodos");
    return seleccionarNodo(m, n1, true) === true && nodosSeleccionados(m).length === 1;
  }, true);

  nuevo_test("segunda seleccion independiente", "Un nodo puede estar en ambas selecciones", function () {
    var m = crearModelo("Test");
    var n1 = agregarNodo(m, 0, 0, 0, 0);
    establecerModoSeleccion(m, "nodos");
    establecerModoSeleccion2(m, "nodos");
    seleccionarNodo(m, n1, true);
    seleccionarNodo2(m, n1, true);
    return nodosSeleccionados(m).indexOf(n1) !== -1 && nodosSeleccionados2(m).indexOf(n1) !== -1;
  }, true);

  nuevo_test("limpiar segunda seleccion", "No afecta la primera seleccion", function () {
    var m = crearModelo("Test");
    var n1 = agregarNodo(m, 0, 0, 0, 0);
    establecerModoSeleccion(m, "nodos");
    establecerModoSeleccion2(m, "nodos");
    seleccionarNodo(m, n1, true);
    seleccionarNodo2(m, n1, true);
    limpiarSeleccion2(m);
    return nodosSeleccionados(m).indexOf(n1) !== -1 && nodosSeleccionados2(m).length === 0;
  }, true);

  nuevo_test("round trip 3dd", "Serializa y parsea un modelo simple", function () {
    var m = crearModelo("Round trip");
    agregarNodo(m, 0, 0, 0, 0);
    agregarNodo(m, 10, 0, 0, 0);
    var e = agregarElemento(m, 1, 2, { Ax: 2, Asy: 1, Asz: 1, Jx: 1, Iy: 1, Iz: 1, E: 3, G: 2 });
    var codigo = modeloACodigo3dd(m);
    var m2 = codigo3ddAModelo(codigo);
    return m2.nodos.length === 2 && m2.elementos.length === 1 && m2.elementos[0].Ax === 2;
  }, true);

  nuevo_test("obtenerCodigo3dd existe", "Verifica funcion disponible", function () {
    return typeof obtenerCodigo3dd === "function";
  }, true);

  nuevo_test("leerArchivo3ddDesdeTexto existe", "Verifica funcion disponible", function () {
    return typeof leerArchivo3ddDesdeTexto === "function";
  }, true);

  nuevo_test("consultarSQL existe", "Verifica funcion disponible", function () {
    return typeof consultarSQL === "function";
  }, true);

  nuevo_test("leerArchivo3ddDesdeTexto funciona", "Parsea codigo 3dd", function () {
    var m = crearModelo("Lectura");
    var codigo = modeloACodigo3dd(m);
    var m2 = leerArchivo3ddDesdeTexto(codigo);
    return m2.titulo === "Lectura";
  }, true);
}
