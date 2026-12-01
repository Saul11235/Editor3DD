// Tests de canvas3D
if (typeof nuevo_test === "function") {
  nuevo_test("Canvas3D existe", "Verifica clase disponible", function () {
    return typeof Canvas3D === "function";
  }, true);

  nuevo_test("Canvas3D crea cubo", "Crea un cubo 3D y renderiza", function () {
    var container = document.createElement("div");
    document.body.appendChild(container);
    var canvas = new Canvas3D(container, { ancho: 120, alto: 120 });
    var s = 1;
    var verts = [[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]];
    var edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    edges.forEach(function (e) { canvas.agregarLinea(verts[e[0]], verts[e[1]], "#ffffff"); });
    canvas.renderizar();
    var ok = canvas.elementos.length === 12;
    container.remove();
    return ok;
  }, true);

  nuevo_test("Canvas3D vista ortogonal", "Cambia la vista a ortogonal", function () {
    var container = document.createElement("div");
    document.body.appendChild(container);
    var canvas = new Canvas3D(container, { ancho: 80, alto: 80 });
    var ok = canvas.establecerVista("ortogonal") === true && canvas.vista === "ortogonal";
    container.remove();
    return ok;
  }, true);

  nuevo_test("Canvas3D limite de etiquetas", "Solo muestra el numero configurado de textos", function () {
    var container = document.createElement("div");
    document.body.appendChild(container);
    var canvas = new Canvas3D(container, { ancho: 80, alto: 80, limiteEtiquetas: 2 });
    canvas.agregarTexto(0, 0, 0, "A", 0);
    canvas.agregarTexto(1, 0, 0, "B", 0);
    canvas.agregarTexto(2, 0, 0, "C", 0);
    var ok = canvas.textos.length === 3 && canvas.textosVisibles().length === 2;
    container.remove();
    return ok;
  }, true);

  nuevo_test("Canvas3D comandos internos", "Registra y ejecuta un comando", function () {
    var container = document.createElement("div");
    document.body.appendChild(container);
    var canvas = new Canvas3D(container, { ancho: 80, alto: 80 });
    canvas.registrarComando("HOLA", function (valor) { return valor + 1; }, "Suma uno");
    var r = canvas.ejecutarComando("hola", 4);
    container.remove();
    return r.ok === true && r.resultado === 5;
  }, true);
}
