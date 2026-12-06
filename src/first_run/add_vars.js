// Registro de todas las variables por defecto del programa.

function add_vars() {
  if (typeof nueva_var !== "function") {
    return false;
  }

  nueva_var("VistaInicio", true);
  nueva_var("Vista3D", false);
  nueva_var("ModoOscuro", true);
  nueva_var("lang", 1);
  nueva_var("Modo2D", false);
  nueva_var("Modo3D", true);
  nueva_var("camara3d", { x: 3, y: 3, z: 3, theta: 0.8, phi: 0.8, radio: 5 });
  nueva_var("autor", "Edwin Saul");
  nueva_var("nombre-app", "Editor3DD");
  nueva_var("nombre-core", "Frame3DD");
  nueva_var("ModeloEnMemoria", false);
  nueva_var("NombreArchivo", "");
  nueva_var("nombre-archivo", "");
  nueva_var("ubicacion-archivo", "");
  nueva_var("archivo-modificado", false);
  nueva_var("ModeloActual", null);
  nueva_var("get_str", true);
  nueva_var("kernel-panic-count", 5);
  nueva_var("SentidoLectura", true);
  nueva_var("plano-corte", [0, 0, 1, 0]);
  nueva_var("P1", null);
  nueva_var("P2", null);
  nueva_var("P3", null);
  nueva_var("P4", null);
  nueva_var("PC", null);
  nueva_var("plano-viewport-offset", { du: 0, dv: 0 });
  nueva_var("Modo-edicion", false);
  nueva_var("Modo-actual", 1);
  nueva_var("Caso-actual", 1);
  nueva_var("visor-2d-panel", 0.5);
  nueva_var("unidades-adimensional", true);
  nueva_var("unidades-longitud", "");
  nueva_var("unidades-fuerza", "");
  nueva_var("unidades-masa", "");

  return true;
}

if (typeof window !== "undefined") {
  window.add_vars = add_vars;
  window["add-vars"] = add_vars;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = add_vars;
}
