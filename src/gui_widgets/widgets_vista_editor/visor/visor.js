// Visor 3D para el editor con soporte 2D/3D y planos de corte.

function Visor() {
  var refs = { v3: null, v2: null, vr: null, split: null, single: null, divider: null };
  if (typeof window !== "undefined") window.__visorRefs = refs;
  var canvases = { v3: null, v2: null, vr: null };
  var btnSwapV3 = null;
  var btnSwapV2 = null;
  var modo2D = false;
  var planoActivo = false;
  var panelDerechoVisible = true;
  var orientacionPlano = "z";

  function kernelVars() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") return Kernel.vars();
    return {};
  }

  function setVar(key, val) {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars(key, val);
  }

  function getVar(key, def) {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var v = Kernel.vars(key);
      return typeof v === "undefined" ? def : v;
    }
    return def;
  }

  function esModoDividido() {
    return refs.split && refs.split.style.display !== "none";
  }

  function calcularPuntosPlano() {
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    if (!plano || plano.length < 4) return null;
    var A = plano[0], B = plano[1], C = plano[2], D = plano[3];
    var normal = { x: A, y: B, z: C };
    var ref = Math.abs(A) > Math.abs(B) && Math.abs(A) > Math.abs(C) ? { x: 1, y: 0, z: 0 }
      : Math.abs(B) > Math.abs(C) ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
    var u = {
      x: ref.y * normal.z - ref.z * normal.y,
      y: ref.z * normal.x - ref.x * normal.z,
      z: ref.x * normal.y - ref.y * normal.x
    };
    var lenU = Math.sqrt(u.x * u.x + u.y * u.y + u.z * u.z);
    if (lenU < 1e-10) {
      ref = (ref.x === 1) ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
      u = {
        x: ref.y * normal.z - ref.z * normal.y,
        y: ref.z * normal.x - ref.x * normal.z,
        z: ref.x * normal.y - ref.y * normal.x
      };
      lenU = Math.sqrt(u.x * u.x + u.y * u.y + u.z * u.z) || 1;
    }
    u = { x: u.x / lenU, y: u.y / lenU, z: u.z / lenU };
    var v = {
      x: normal.y * u.z - normal.z * u.y,
      y: normal.z * u.x - normal.x * u.z,
      z: normal.x * u.x - normal.y * u.y
    };
    var d = -D;
    var centro = { x: normal.x * d, y: normal.y * d, z: normal.z * d };
    var modelo = modeloActual();
    var tam = 5;
    if (modelo && modelo.nodos && modelo.nodos.length) {
      var minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      modelo.nodos.forEach(function (n) {
        var uc = n.x * u.x + n.y * u.y + n.z * u.z;
        var vc = n.x * v.x + n.y * v.y + n.z * v.z;
        if (uc < minU) minU = uc;
        if (uc > maxU) maxU = uc;
        if (vc < minV) minV = vc;
        if (vc > maxV) maxV = vc;
      });
      var rangeU = Math.max(maxU - minU, 1);
      var rangeV = Math.max(maxV - minV, 1);
      tam = Math.max(rangeU, rangeV) * 0.5 + 1;
    }
    var p1 = { x: centro.x - u.x * tam - v.x * tam, y: centro.y - u.y * tam - v.y * tam, z: centro.z - u.z * tam - v.z * tam };
    var p2 = { x: centro.x + u.x * tam - v.x * tam, y: centro.y + u.y * tam - v.y * tam, z: centro.z + u.z * tam - v.z * tam };
    var p3 = { x: centro.x + u.x * tam + v.x * tam, y: centro.y + u.y * tam + v.y * tam, z: centro.z + u.z * tam + v.z * tam };
    var p4 = { x: centro.x - u.x * tam + v.x * tam, y: centro.y - u.y * tam + v.y * tam, z: centro.z - u.z * tam + v.z * tam };
    setVar("P1", p1);
    setVar("P2", p2);
    setVar("P3", p3);
    setVar("P4", p4);
    setVar("PC", centro);
    return { p1: p1, p2: p2, p3: p3, p4: p4, pc: centro, normal: normal, u: u, v: v };
  }

  function puntoEnPlano(p, plano) {
    return plano[0] * p.x + plano[1] * p.y + plano[2] * p.z + plano[3];
  }

  function interseccionElementoPlano(n1, n2, plano) {
    var v1 = puntoEnPlano(n1, plano);
    var v2 = puntoEnPlano(n2, plano);
    // Si alguno de los nodos esta exactamente en el plano, no devolver punto aqui
    // (se maneja por separado en el panel izquierdo para evitar duplicados)
    if (Math.abs(v1) < 1e-9 || Math.abs(v2) < 1e-9) return null;
    if ((v1 < 0 && v2 > 0) || (v1 > 0 && v2 < 0)) {
      var t = v1 / (v1 - v2);
      return {
        x: n1.x + (n2.x - n1.x) * t,
        y: n1.y + (n2.y - n1.y) * t,
        z: n1.z + (n2.z - n1.z) * t
      };
    }
    return null;
  }

  function modeloActual() {
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      return Kernel.vars("ModeloActual");
    }
    return null;
  }

  function crearSwapWidget(canvas, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "button is-small canvas3d-widget-button";
    btn.style.padding = "0.5rem 0.75rem";
    btn.style.fontSize = "1rem";
    btn.style.fontWeight = "bold";
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (modo2D) {
        activar3D();
      } else {
        activar2D();
      }
      btn.textContent = modo2D ? "2D" : "3D";
    });
    btn.textContent = modo2D ? "2D" : "3D";
    if (canvas && typeof canvas.agregarWidget === "function") {
      canvas.agregarWidget("topLeft", btn, true, true);
    }
    return btn;
  }

  function crearBotonPlano(canvas, texto, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = texto;
    btn.className = "button is-small canvas3d-widget-button";
    btn.style.padding = "0.35rem 0.5rem";
    btn.style.fontSize = "0.8rem";
    btn.style.fontWeight = "bold";
    btn.style.marginBottom = "0.25rem";
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      onClick();
    });
    if (canvas && typeof canvas.agregarWidget === "function") {
      canvas.agregarWidget("bottomRight", btn);
    }
    return btn;
  }

  function poblarCanvas(canvas, modelo, soloSeleccion, conPlano, esPanelIzquierdo) {
    if (!canvas) return;
    canvas.limpiar();

    var esCorteIzquierdo = esPanelIzquierdo && planoActivo && esModoDividido();
    canvas.bloqueado = esCorteIzquierdo;

    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var planoInfo = null;
    if (planoActivo && esModoDividido()) {
      planoInfo = calcularPuntosPlano();
    }

    var mostrarPlano = conPlano && planoActivo && esModoDividido() && planoInfo;

    if (esPanelIzquierdo && planoActivo && esModoDividido() && planoInfo && modelo && modelo.nodos && modelo.nodos.length) {
      // PANEL IZQUIERDO: Vista 2D fija ortogonal al plano - solo elementos cortados, sin rotacion
      canvas.establecerCamaraPlano(planoInfo.normal, planoInfo.pc);

      // Bloquear rotacion y paneo en el panel izquierdo
      canvas.rotando = false;
      canvas.paneando = false;
      canvas.modoPan = false;

      var nodeMap = {};
      modelo.nodos.forEach(function (n) { nodeMap[n.id] = n; });

      // Para cada elemento, calcular sus puntos de interseccion con el plano (0, 1 o 2 puntos)
      // Luego conectar solo los puntos del MISMO elemento (no conectar elementos diferentes)
      (modelo.elementos || []).forEach(function (e) {
        var a = nodeMap[e.n1];
        var b = nodeMap[e.n2];
        if (!a || !b) return;

        var pt1 = interseccionElementoPlano(a, b, plano);
        var pt2 = null;

        // Si el elemento tiene exactamente un punto de interseccion interior, buscar
        // si alguno de los nodos esta exactamente en el plano (valor 0)
        var v1 = puntoEnPlano(a, plano);
        var v2 = puntoEnPlano(b, plano);
        var enPlano1 = Math.abs(v1) < 1e-9;
        var enPlano2 = Math.abs(v2) < 1e-9;

        if (enPlano1 && !enPlano2) {
          // Nodo 1 esta en el plano, es un punto de corte
          pt2 = { x: a.x, y: a.y, z: a.z };
        } else if (enPlano2 && !enPlano1) {
          // Nodo 2 esta en el plano
          pt2 = { x: b.x, y: b.y, z: b.z };
        } else if (enPlano1 && enPlano2) {
          // Ambos nodos en el plano - el elemento entero esta en el plano
          canvas.agregarPunto(a.x, a.y, a.z, null, 4);
          canvas.agregarPunto(b.x, b.y, b.z, null, 4);
          canvas.agregarLinea(a, b, null);
          return;
        }

        var puntos = [];
        if (pt1) puntos.push(pt1);
        if (pt2) puntos.push(pt2);

        // Si hay 2 puntos, dibujar linea entre ellos (seccion del elemento)
        if (puntos.length === 2) {
          canvas.agregarPunto(puntos[0].x, puntos[0].y, puntos[0].z, null, 4);
          canvas.agregarPunto(puntos[1].x, puntos[1].y, puntos[1].z, null, 4);
          canvas.agregarLinea(puntos[0], puntos[1], null);
        } else if (puntos.length === 1) {
          // Un solo punto de corte (nodo en el plano o cruce simple)
          canvas.agregarPunto(puntos[0].x, puntos[0].y, puntos[0].z, null, 4);
        }
      });

      canvas.renderizar();
      return;
    }

    if (mostrarPlano && planoInfo) {
      // PANEL DERECHO: Vista 3D con el plano dibujado
      canvas.agregarPoligono([planoInfo.p1, planoInfo.p2, planoInfo.p3, planoInfo.p4], null, true, false);
      canvas.agregarPunto(planoInfo.pc.x, planoInfo.pc.y, planoInfo.pc.z, null, 5);
    }

    if (modelo && Array.isArray(modelo.nodos) && modelo.nodos.length) {
      var nodeMap = {};
      modelo.nodos.forEach(function (n) { nodeMap[n.id] = n; });
      var mostrarNodo = soloSeleccion ? function (n) { return !!n.seleccionado; } : function () { return true; };
      (modelo.nodos || []).forEach(function (n) {
        if (mostrarNodo(n)) canvas.agregarPunto(n.x, n.y, n.z, null, 3);
      });
      (modelo.elementos || []).forEach(function (e) {
        if (soloSeleccion && !e.seleccionado) return;
        var a = nodeMap[e.n1];
        var b = nodeMap[e.n2];
        if (a && b && (mostrarNodo(a) || mostrarNodo(b) || !soloSeleccion)) canvas.agregarLinea({ x: a.x, y: a.y, z: a.z }, { x: b.x, y: b.y, z: b.z });
      });

      // Apoyos (reacciones): dibujar un pequeno soporte en el nodo.
      (modelo.reacciones || []).forEach(function (r) {
        var n = nodeMap[r.nodo];
        if (!n) return;
        var s = 3;
        // Punto central
        canvas.agregarPunto(n.x, n.y, n.z, null, 5, "apoyo");
        // Tripode: tres lineas cortas hacia abajo/afuera (color apoyo)
        canvas.agregarLinea({ x: n.x, y: n.y, z: n.z }, { x: n.x + s, y: n.y, z: n.z - s }, null, "apoyo");
        canvas.agregarLinea({ x: n.x, y: n.y, z: n.z }, { x: n.x - s, y: n.y, z: n.z - s }, null, "apoyo");
        canvas.agregarLinea({ x: n.x, y: n.y, z: n.z }, { x: n.x, y: n.y + s, z: n.z - s }, null, "apoyo");
        canvas.agregarLinea({ x: n.x, y: n.y, z: n.z }, { x: n.x, y: n.y - s, z: n.z - s }, null, "apoyo");
      });

      // Cargas por nodo (caso de carga 0): fuerzas y momentos.
      var casos = (modelo.casosCarga && modelo.casosCarga.length) ? modelo.casosCarga : [];
      var caso = casos.length ? casos[0] : null;
      if (caso && Array.isArray(caso.nodosCargados)) {
        caso.nodosCargados.forEach(function (c) {
          var n = nodeMap[c.nodo];
          if (!n) return;
          var fx = c.fx || 0, fy = c.fy || 0, fz = c.fz || 0;
          var mx = c.mxx || 0, my = c.myy || 0, mz = c.mzz || 0;
          var esc = 0.05;
          if (fx !== 0 || fy !== 0 || fz !== 0) {
            canvas.agregarVector({ x: n.x, y: n.y, z: n.z }, { x: fx * esc, y: fy * esc, z: fz * esc }, null);
          }
          if (mx !== 0 || my !== 0 || mz !== 0) {
            canvas.agregarVector({ x: n.x, y: n.y, z: n.z }, { x: mx * esc, y: my * esc, z: mz * esc }, null);
          }
        });
      }
    } else if (!mostrarPlano) {
      var s = 1;
      var verts = [[-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]];
      var edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      edges.forEach(function (e) { canvas.agregarLinea(verts[e[0]], verts[e[1]]); });
    }
    canvas.renderizar();
  }

  function redibujarVisor() {
    if (canvases.v3) poblarCanvas(canvases.v3, modeloActual(), false, false, false);
    if (canvases.v2) poblarCanvas(canvases.v2, modeloActual(), planoActivo && esModoDividido(), false, true);
    if (canvases.vr) poblarCanvas(canvases.vr, modeloActual(), false, planoActivo && esModoDividido(), false);
  }
  if (typeof window !== "undefined") {
    window.__visorDividerCtx = window.__visorDividerCtx || {};
    var _dc = window.__visorDividerCtx;
    _dc.refs = refs;
    _dc.canvases = canvases;
    _dc.redibujarVisor = redibujarVisor;
  }

  function activar2D() {
    modo2D = true;
    if (refs.single) refs.single.style.display = "none";
    if (refs.split) refs.split.style.display = "flex";
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("Modo2D", true);
      Kernel.vars("Modo3D", false);
    }
    // Activar plano de corte por defecto al entrar al modo dividido
    if (!planoActivo) {
      planoActivo = true;
      var modelo = modeloActual();
      var planoInicial = plano_corte_inicial(null, orientacionPlano);
      if (planoInicial) {
        setVar("plano-corte", planoInicial);
      }
      calcularPuntosPlano();
    }
    if (btnSwapV2) btnSwapV2.textContent = "2D";
    if (btnSwapV3) btnSwapV3.textContent = "2D";
    anadirBotonesPlanoSiDividido();
    if (canvases.v2 && canvases.v2._gizmo2DWidget) canvases.v2._gizmo2DWidget.style.display = "flex";
    // Reset panel derecho visible y divisor a 0.5 al entrar en 2D.
    panelDerechoVisible = true;
    if (refs.vr) refs.vr.style.display = "";
    if (refs.divider) refs.divider.style.display = "";
    if (refs.v2 && refs.vr) { refs.v2.style.flex = "1"; refs.vr.style.flex = "1"; }
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("visor-2d-panel", 0.5);
    // Repoblar paneles: izquierdo en 2D (plano) y derecho con el plano de corte.
    redibujarVisor();
  }

  function activar3D() {
    modo2D = false;
    if (refs.split) refs.split.style.display = "none";
    if (refs.single) refs.single.style.display = "block";
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      Kernel.vars("Modo2D", false);
      Kernel.vars("Modo3D", true);
    }
    if (btnSwapV3) btnSwapV3.textContent = "3D";
    if (btnSwapV2) btnSwapV2.textContent = "3D";
    if (canvases.v2 && canvases.v2._gizmo2DWidget) canvases.v2._gizmo2DWidget.style.display = "none";
    redibujarVisor();
  }

  function cambiarOrientacionPlano() {
    var ejes = ["x", "y", "z"];
    var actual = orientacionPlano || "z";
    var idx = ejes.indexOf(actual);
    if (idx === -1) idx = 2;
    orientacionPlano = ejes[(idx + 1) % ejes.length];
    var siguiente = orientacionPlano;
    // Calcular plano inicial basado en los nodos del modelo (menor valor para el nuevo eje)
    var planoInicial = plano_corte_inicial(null, siguiente);
    if (planoInicial) {
      setVar("plano-corte", planoInicial);
    }
    calcularPuntosPlano();
    redibujarVisor();
  }

  function moverPlanoArriba() {
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var nuevo = plano_corte_arriba(null, plano);
    if (nuevo) {
      setVar("plano-corte", nuevo);
      calcularPuntosPlano();
      redibujarVisor();
    }
  }

  function moverPlanoAbajo() {
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var nuevo = plano_corte_abajo(null, plano);
    if (nuevo) {
      setVar("plano-corte", nuevo);
      calcularPuntosPlano();
      redibujarVisor();
    }
  }

  var _planoBtnsAdded = false;
  function anadirBotonesPlanoSiDividido() {
    // Botones de plano ahora estan en el widget 2D (XYZ, Arriba, Abajo).
    return;
  }

    function crearWidgetGizmo2D(canvas2) {
      var cont = document.createElement("div");
      cont.style.position = "absolute";
      cont.style.top = "10px";
      cont.style.right = "10px";
      cont.style.pointerEvents = "auto";
      cont.style.zIndex = "10";
      cont.style.fontFamily = "sans-serif";
      cont.style.background = "rgba(0,0,0,0.35)";
      cont.style.borderRadius = "6px";
      cont.style.padding = "4px";
      cont.style.display = "none";
      cont.style.flexDirection = "column";
      cont.style.alignItems = "center";
      cont.style.gap = "0.2rem";

      function mkBtn(txt, onClick, w) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = txt;
        btn.className = "button is-small canvas3d-widget-button";
        btn.style.padding = "0.3rem 0.5rem";
        btn.style.fontSize = "0.85rem";
        btn.style.fontWeight = "bold";
        btn.style.minWidth = (w || "2.2rem");
        btn.addEventListener("click", function (e) { e.stopPropagation(); onClick(); });
        return btn;
      }

      var rowTop = document.createElement("div");
      rowTop.style.display = "flex";
      rowTop.style.gap = "0.2rem";
      rowTop.style.justifyContent = "center";
      var btnUp = mkBtn("\u25b2", function () { canvas2.panear(0, -20); });
      rowTop.appendChild(btnUp);
      cont.appendChild(rowTop);

      var rowMid = document.createElement("div");
      rowMid.style.display = "flex";
      rowMid.style.gap = "0.2rem";
      rowMid.style.justifyContent = "center";
      var btnLeft = mkBtn("\u25c0", function () { canvas2.panear(-20, 0); });
      var btnFit = mkBtn("\u2302", function () { canvas2.resetearVista(); }, "2.6rem");
      var btnRight = mkBtn("\u25b6", function () { canvas2.panear(20, 0); });
      rowMid.appendChild(btnLeft);
      rowMid.appendChild(btnFit);
      rowMid.appendChild(btnRight);
      cont.appendChild(rowMid);

      var rowBot = document.createElement("div");
      rowBot.style.display = "flex";
      rowBot.style.gap = "0.2rem";
      rowBot.style.justifyContent = "center";
      var btnDown = mkBtn("\u25bc", function () { canvas2.panear(0, 20); });
      rowBot.appendChild(btnDown);
      cont.appendChild(rowBot);

      var rowPlane = document.createElement("div");
      rowPlane.style.display = "flex";
      rowPlane.style.gap = "0.2rem";
      rowPlane.style.justifyContent = "center";
      rowPlane.style.marginTop = "0.2rem";
      var btnXYZ = mkBtn("XYZ", function () { cambiarOrientacionPlano(); }, "2.6rem");
      var btnArriba = mkBtn("\u25b2P", function () { moverPlanoArriba(); });
      var btnAbajo = mkBtn("\u25bcP", function () { moverPlanoAbajo(); });
      rowPlane.appendChild(btnXYZ);
      rowPlane.appendChild(btnArriba);
      rowPlane.appendChild(btnAbajo);
      cont.appendChild(rowPlane);

      // Fila: zoom - / + y ajustar vista.
      var rowZoom = document.createElement("div");
      rowZoom.style.display = "flex";
      rowZoom.style.gap = "0.2rem";
      rowZoom.style.justifyContent = "center";
      rowZoom.style.marginTop = "0.2rem";
      var btnMinus = mkBtn("-", function () { canvas2.alejar(); });
      var btnPlus = mkBtn("+", function () { canvas2.acercar(); });
      var btnFit2 = mkBtn("⌂", function () { canvas2.resetearVista(); });
      rowZoom.appendChild(btnMinus);
      rowZoom.appendChild(btnPlus);
      rowZoom.appendChild(btnFit2);
      cont.appendChild(rowZoom);

      var btnRef = mkBtn("Referencia", function () {
        panelDerechoVisible = !panelDerechoVisible;
        var vrWrap = (canvases.vr && canvases.vr.wrapper) ? canvases.vr.wrapper : null;
        var divNode = (typeof window !== "undefined" && window.__visorRefs) ? window.__visorRefs.divider : null;
        if (vrWrap) vrWrap.parentElement.style.display = panelDerechoVisible ? "" : "none";
        if (divNode) divNode.style.display = panelDerechoVisible ? "" : "none";
        if (panelDerechoVisible) {
          if (refs.v2 && refs.vr) { refs.v2.style.flex = "1"; refs.vr.style.flex = "1"; }
          if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") Kernel.vars("visor-2d-panel", 0.5);
          if (canvases.vr) canvases.vr.redimensionar();
        } else {
          // Panel izquierdo ocupa todo el ancho.
          if (refs.v2) refs.v2.style.flex = "1 1 100%";
        }
        if (canvases.v2) canvases.v2.redimensionar();
        redibujarVisor();
        btnRef.textContent = panelDerechoVisible ? "Referencia" : "Referencia (oculto)";
      }, "6rem");
      btnRef.style.marginTop = "0.2rem";
      cont.appendChild(btnRef);

      canvas2._gizmo2DWidget = cont;
      if (canvas2.wrapper && typeof canvas2.wrapper.appendChild === "function") {
        canvas2.wrapper.appendChild(cont);
      }
      return cont;
    }


  function initCanvas(node, key) {
    if (!node || node._canvas3d) return;
    node._canvas3d = true;
    var ancho = node.clientWidth || 320;
    var alto = node.clientHeight || 240;
    if (ancho < 50) ancho = 320;
    if (alto < 50) alto = 240;
    var canvas = new Canvas3D(node, { ancho: ancho, alto: alto, limiteEtiquetas: 100 });
    canvases[key] = canvas;
    if (typeof window !== "undefined") {
      window.__visorCanvas = canvas;
      window.__visorCanvases = canvases;
    }
    var soloSeleccion = (key === "v2") && planoActivo && esModoDividido();
    var conPlano = (key === "vr") && planoActivo && esModoDividido();
    var esPanelEditor3D = (key === "v3" || key === "vr");
    poblarCanvas(canvas, modeloActual(), soloSeleccion, conPlano, key === "v2");

    // Actualizar widgets 3D independientes después de renderizar
    if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
    if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();

    // Crear widgets 3D independientes como elementos DOM (SVG overlays)
    if (esPanelEditor3D) {
      if (!canvas._coordWidget) crearWidgetCoordenadas(canvas);
      if (!canvas._gizmoWidget) crearWidgetGizmo3D(canvas);
      // Coordenadas y Gizmo activados por defecto.
      canvas._sistemaCoordenadasActivo = true;
      canvas._gizmo = canvas._gizmo || { activo: true };
      canvas._gizmo.activo = true;
      if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
      if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();
    }
    // Widget 2D exclusivo del panel izquierdo (v2).
    if (key === "v2") {
      if (!canvas._gizmo2DWidget) crearWidgetGizmo2D(canvas);
    }

    function crearBotonCanvas(texto, onClick, protegido) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = texto;
      btn.className = "button is-small canvas3d-widget-button";
      btn.style.padding = "0.35rem 0.5rem";
      btn.style.fontSize = "0.85rem";
      btn.style.fontWeight = "bold";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        onClick();
      });
      if (canvas && typeof canvas.agregarWidget === "function") {
        canvas.agregarWidget("bottomRight", btn, !!protegido);
      }
      return btn;
    }

    function crearBotonVista(canvas2, texto, onClick) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = texto;
      btn.className = "button is-small canvas3d-widget-button";
      btn.style.padding = "0.25rem 0.4rem";
      btn.style.fontSize = "0.75rem";
      btn.style.fontWeight = "bold";
      btn.style.marginBottom = "0.15rem";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        onClick();
      });
      if (canvas2 && typeof canvas2.agregarWidget === "function") {
        canvas2.agregarWidget("bottomLeft", btn);
      }
      return btn;
    }

    // ========================================================================
    // WIDGETS 3D INDEPENDIENTES (DOM overlays, no dibujados en el canvas)
    // ========================================================================

    function crearWidgetCoordenadas(canvas) {
      var tam = 30;
      var lado = tam * 2 + 40;
      var cont = document.createElement("div");
      cont.style.position = "absolute";
      cont.style.bottom = "10px";
      cont.style.left = "10px";
      cont.style.width = lado + "px";
      cont.style.height = lado + "px";
      cont.style.pointerEvents = "none";
      cont.style.zIndex = "10";
      cont.style.fontFamily = "sans-serif";

      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", lado);
      svg.setAttribute("height", lado);
      svg.setAttribute("viewBox", "0 0 " + lado + " " + lado);
      cont.appendChild(svg);

      var cx = lado / 2, cy = lado / 2;
      var escala = (lado * 0.36) / tam;

      function actualizar() {
        if (!canvas || !canvas._proyectar) return;
        cont.style.display = (canvas.widgetsOcultos) ? "none" : (canvas._sistemaCoordenadasActivo ? "block" : "none");
        var t = canvas.theta || 0;
        var p = canvas.phi || 0.8;
        var r = canvas.roll || 0;
        var cosT = Math.cos(t), sinT = Math.sin(t);
        var cosP = Math.cos(p), sinP = Math.sin(p);
        var cosR = Math.cos(r), sinR = Math.sin(r);

        function proyectar3D(x, y, z) {
          var x1 = x * cosT + y * sinT;
          var y1 = -x * sinT + y * cosT;
          var z1 = z;
          var x2 = x1 * cosP - z1 * sinP;
          var y2 = y1;
          var z2 = x1 * sinP + z1 * cosP;
          // Aplicar roll.
          var rx = x2 * cosR - y2 * sinR;
          var ry = x2 * sinR + y2 * cosR;
          // Proyeccion ortografica: estable para cualquier orientacion (sin
          // division por perspectiva que pueda dispararse al infinito).
          return {
            x: cx + rx * escala,
            y: cy - ry * escala
          };
        }

        svg.innerHTML = "";

        // Eje X (rojo)
        var ex = proyectar3D(tam, 0, 0);
        var exLabel = proyectar3D(tam * 1.15, 0, 0);
        var lineaX = document.createElementNS("http://www.w3.org/2000/svg", "line");
        lineaX.setAttribute("x1", cx); lineaX.setAttribute("y1", cy);
        lineaX.setAttribute("x2", ex.x); lineaX.setAttribute("y2", ex.y);
        lineaX.setAttribute("stroke", "#ef4444"); lineaX.setAttribute("stroke-width", "3");
        svg.appendChild(lineaX);
        var txtX = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txtX.setAttribute("x", exLabel.x); txtX.setAttribute("y", exLabel.y + 4);
        txtX.setAttribute("fill", "#ef4444"); txtX.setAttribute("font-weight", "bold");
        txtX.setAttribute("font-size", "12"); txtX.textContent = "X";
        svg.appendChild(txtX);

        // Eje Y (verde)
        var ey = proyectar3D(0, tam, 0);
        var eyLabel = proyectar3D(0, tam * 1.15, 0);
        var lineaY = document.createElementNS("http://www.w3.org/2000/svg", "line");
        lineaY.setAttribute("x1", cx); lineaY.setAttribute("y1", cy);
        lineaY.setAttribute("x2", ey.x); lineaY.setAttribute("y2", ey.y);
        lineaY.setAttribute("stroke", "#22c55e"); lineaY.setAttribute("stroke-width", "3");
        svg.appendChild(lineaY);
        var txtY = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txtY.setAttribute("x", eyLabel.x); txtY.setAttribute("y", eyLabel.y - 4);
        txtY.setAttribute("fill", "#22c55e"); txtY.setAttribute("font-weight", "bold");
        txtY.setAttribute("font-size", "12"); txtY.textContent = "Y";
        svg.appendChild(txtY);

        // Eje Z (azul)
        var ez = proyectar3D(0, 0, tam);
        var ezLabel = proyectar3D(0, 0, tam * 1.15);
        var lineaZ = document.createElementNS("http://www.w3.org/2000/svg", "line");
        lineaZ.setAttribute("x1", cx); lineaZ.setAttribute("y1", cy);
        lineaZ.setAttribute("x2", ez.x); lineaZ.setAttribute("y2", ez.y);
        lineaZ.setAttribute("stroke", "#3b82f6"); lineaZ.setAttribute("stroke-width", "3");
        svg.appendChild(lineaZ);
        var txtZ = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txtZ.setAttribute("x", ezLabel.x); txtZ.setAttribute("y", ezLabel.y - 4);
        txtZ.setAttribute("fill", "#3b82f6"); txtZ.setAttribute("font-weight", "bold");
        txtZ.setAttribute("font-size", "12"); txtZ.textContent = "Z";
        svg.appendChild(txtZ);
      }

      canvas._coordWidget = cont;
      canvas._coordWidgetUpdate = actualizar;
      cont.appendChild(svg);
      if (canvas.wrapper && typeof canvas.wrapper.appendChild === "function") {
        canvas.wrapper.appendChild(cont);
      }
      actualizar();
    }

    function crearWidgetGizmo3D(canvas) {
      var tam = 24;
      var lado = tam * 2 + 40;
      var cont = document.createElement("div");
      cont.style.position = "absolute";
      cont.style.top = "10px";
      cont.style.right = "10px";
      cont.style.transform = "none";
      cont.style.width = lado + "px";
      cont.style.height = "auto";
      cont.style.pointerEvents = "auto";
      cont.style.zIndex = "10";
      cont.style.fontFamily = "sans-serif";
      cont.style.background = "rgba(0,0,0,0.3)";
      cont.style.borderRadius = "6px";
      cont.style.padding = "4px";
      cont.style.display = "flex";
      cont.style.flexDirection = "column";
      cont.style.alignItems = "center";
      cont.style.gap = "0.25rem";

      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", lado);
      svg.setAttribute("height", lado);
      svg.setAttribute("viewBox", "0 0 " + lado + " " + lado);
      cont.appendChild(svg);

      var cx = lado / 2, cy = lado / 2;

      // Cubo biselado (rombicuboctaedro no uniforme):
      //  6 caras principales (X/Y/Z +/-) grandes y opacas,
      //  12 caras de arista + 8 caras de vertice en gris.
      var qHalf = 1.0;   // media anchura de las caras principales
      var pDist = 1.38;  // distancia al plano de las caras principales (bisel => caras de vertice mas grandes)
      var escala = (lado * 0.34) / pDist;

      var GRIS_CARA = "#9ca3af";
      var GRIS_BORDE = "#4b5563";

      function pt(x, y, z) { return { x: x, y: y, z: z }; }

      // Aclara un color hex para el efecto hover.
      function aclarar(hex, f) {
        if (typeof hex !== "string" || hex.charAt(0) !== "#" || hex.length < 7) return hex;
        var r = parseInt(hex.substr(1, 2), 16);
        var g = parseInt(hex.substr(3, 2), 16);
        var b = parseInt(hex.substr(5, 2), 16);
        r = Math.round(r + (255 - r) * f);
        g = Math.round(g + (255 - g) * f);
        b = Math.round(b + (255 - b) * f);
        function h(n) { var s = n.toString(16); return s.length < 2 ? "0" + s : s; }
        return "#" + h(r) + h(g) + h(b);
      }

                        // Poliedro: cubo biselado (metodo 2, angle-based)
      // ang_A = 10°, ang_B = 45° - ang_A = 35°
      var ang_A = 10 * Math.PI / 180;
      var ang_B = (45 * Math.PI / 180) - ang_A;
      var R = 1.0;
      var sinB = Math.sin(ang_B);
      var cosB = Math.cos(ang_B);
      var Z = 2 * cosB - sinB;

      var perms = [[Z, cosB, sinB], [Z, sinB, cosB], [cosB, Z, sinB],
                   [sinB, Z, cosB], [cosB, sinB, Z], [sinB, cosB, Z]];
      var verts = [];
      for (var pi = 0; pi < perms.length; pi++) {
        var pp = perms[pi];
        for (var sx = -1; sx <= 1; sx += 2)
          for (var sy = -1; sy <= 1; sy += 2)
            for (var sz = -1; sz <= 1; sz += 2)
              verts.push([pp[0]*sx, pp[1]*sy, pp[2]*sz]);
      }

      var maxc = 0;
      for (var vi = 0; vi < verts.length; vi++) {
        for (var k = 0; k < 3; k++) {
          if (Math.abs(verts[vi][k]) > maxc) maxc = Math.abs(verts[vi][k]);
        }
      }
      var sc = 1.0 / maxc;
      for (var vi = 0; vi < verts.length; vi++) {
        verts[vi] = [verts[vi][0]*sc, verts[vi][1]*sc, verts[vi][2]*sc];
      }
      Z *= sc; cosB *= sc; sinB *= sc;

      var caras = [];
      var EPS = 1e-9;
      var GRIS_CARA = "#9ca3af";
      var GRIS_BORDE = "#4b5563";

      function pt(x, y, z) { return { x: x, y: y, z: z }; }

      function aPuntos(vs) {
        return vs.map(function (v) { return { x: v[0], y: v[1], z: v[2] }; });
      }

      function ordenarCara(vs) {
        var gx = 0, gy = 0, gz = 0;
        vs.forEach(function (v) { gx += v[0]; gy += v[1]; gz += v[2]; });
        gx /= vs.length; gy /= vs.length; gz /= vs.length;
        var L = Math.sqrt(gx*gx + gy*gy + gz*gz);
        var n = [gx/L, gy/L, gz/L];
        var t = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        var u = [n[1]*t[2]-n[2]*t[1], n[2]*t[0]-n[0]*t[2], n[0]*t[1]-n[1]*t[0]];
        var ul = Math.sqrt(u[0]*u[0] + u[1]*u[1] + u[2]*u[2]);
        u = [u[0]/ul, u[1]/ul, u[2]/ul];
        var w = [n[1]*u[2]-n[2]*u[1], n[2]*u[0]-n[0]*u[2], n[0]*u[1]-n[1]*u[0]];
        function ang(v) {
          var d = [v[0]-gx, v[1]-gy, v[2]-gz];
          return Math.atan2(d[0]*w[0] + d[1]*w[1] + d[2]*w[2],
                            d[0]*u[0] + d[1]*u[1] + d[2]*u[2]);
        }
        return { vs: vs.slice().sort(function (p, q) { return ang(p) - ang(q); }), n: n };
      }

      function addOct(axis, sign) {
        var X = sign * Z;
        var vs = verts.filter(function (v) { return Math.abs(v[axis] - X) < 1e-9; });
        var o = ordenarCara(vs);
        var nrm = [0, 0, 0]; nrm[axis] = sign;
        var color = (axis === 0) ? (sign > 0 ? "#ef4444" : "#b91c1c") :
                    (axis === 1) ? (sign > 0 ? "#22c55e" : "#15803d") :
                                   (sign > 0 ? "#3b82f6" : "#1d4ed8");
        var borde = (axis === 0) ? (sign > 0 ? "#b91c1c" : "#7f1d1d") :
                    (axis === 1) ? (sign > 0 ? "#15803d" : "#14532d") :
                                   (sign > 0 ? "#1d4ed8" : "#1e3a8a");
        var nombre = (axis === 0) ? (sign > 0 ? "X+" : "X-") :
                     (axis === 1) ? (sign > 0 ? "Y+" : "Y-") :
                                    (sign > 0 ? "Z+" : "Z-");
        caras.push({ nombre: nombre, normal: { x: nrm[0], y: nrm[1], z: nrm[2] },
                     color: color, borde: borde, principal: true, puntos: aPuntos(o.vs) });
      }
      addOct(0, 1); addOct(0, -1); addOct(1, 1); addOct(1, -1); addOct(2, 1); addOct(2, -1);

      // 8 hexagonos (un octante cada uno)
      [-1, 1].forEach(function (hx) {
        [-1, 1].forEach(function (hy) {
          [-1, 1].forEach(function (hz) {
            var hv = verts.filter(function (v) {
              return v[0]*hx > 0 && v[1]*hy > 0 && v[2]*hz > 0;
            });
            var center = [hx*Z*0.5, hy*Z*0.5, hz*Z*0.5];
            var sorted_hv = hv.slice().sort(function (a, b) {
              var da = (a[0]-center[0])*(a[0]-center[0]) + (a[1]-center[1])*(a[1]-center[1]) + (a[2]-center[2])*(a[2]-center[2]);
              var db = (b[0]-center[0])*(b[0]-center[0]) + (b[1]-center[1])*(b[1]-center[1]) + (b[2]-center[2])*(b[2]-center[2]);
              return da - db;
            });
            var hv6 = sorted_hv.slice(0, 6);
            var o = ordenarCara(hv6);
            caras.push({ nombre: "", normal: { x: o.n[0], y: o.n[1], z: o.n[2] },
                         color: GRIS_CARA, borde: GRIS_BORDE, principal: false, vertice: true, puntos: aPuntos(o.vs) });
          });
        });
      });

      // 12 rectangulos (aristas)
      [[0, 1], [0, 2], [1, 2]].forEach(function (pr) {
        var i = pr[0], j = pr[1];
        [-1, 1].forEach(function (si) {
          [-1, 1].forEach(function (sj) {
            var rv = verts.filter(function (v) {
              return (Math.abs(v[i] - si*Z) < EPS && Math.abs(v[j] - sj*cosB) < EPS * 100) ||
                     (Math.abs(v[i] - si*cosB) < EPS * 100 && Math.abs(v[j] - sj*Z) < EPS);
            });
            if (rv.length > 4) {
              var mid = [0, 0, 0]; mid[i] = si*Z*0.5; mid[j] = sj*Z*0.5;
              rv = rv.slice().sort(function (a, b) {
                var da = (a[0]-mid[0])*(a[0]-mid[0]) + (a[1]-mid[1])*(a[1]-mid[1]) + (a[2]-mid[2])*(a[2]-mid[2]);
                var db = (b[0]-mid[0])*(b[0]-mid[0]) + (b[1]-mid[1])*(b[1]-mid[1]) + (b[2]-mid[2])*(b[2]-mid[2]);
                return da - db;
              }).slice(0, 4);
            }
            if (rv.length >= 3) {
              var o = ordenarCara(rv);
              var nrm = [0, 0, 0]; nrm[i] = si; nrm[j] = sj;
              var nl = Math.sqrt(nrm[0]*nrm[0] + nrm[1]*nrm[1] + nrm[2]*nrm[2]) || 1;
              caras.push({ nombre: "", normal: { x: nrm[0]/nl, y: nrm[1]/nl, z: nrm[2]/nl },
                           color: GRIS_CARA, borde: GRIS_BORDE, principal: false, arista: true, puntos: aPuntos(o.vs) });
            }
          });
        });
      });

function actualizar() {
        if (!canvas || !canvas._proyectar) return;
        cont.style.display = (canvas.widgetsOcultos) ? "none" : ((canvas._gizmo && canvas._gizmo.activo) ? "block" : "none");
        var t = canvas.theta || 0;
        var p = canvas.phi || 0.8;
        var r = canvas.roll || 0;
        var cosT = Math.cos(t), sinT = Math.sin(t);
        var cosP = Math.cos(p), sinP = Math.sin(p);
        var cosR = Math.cos(r), sinR = Math.sin(r);

        function proyectar3D(x, y, z) {
          var x1 = x * cosT + y * sinT;
          var y1 = -x * sinT + y * cosT;
          var z1 = z;
          var x2 = x1 * cosP - z1 * sinP;
          var y2 = y1;
          var z2 = x1 * sinP + z1 * cosP;
          // Aplicar roll (z2 no cambia).
          var rx = x2 * cosR - y2 * sinR;
          var ry = x2 * sinR + y2 * cosR;
          // Proyeccion ortografica estable (z2 se conserva solo para ordenar caras).
          return {
            x: cx + rx * escala,
            y: cy - ry * escala,
            z: z2
          };
        }

        svg.innerHTML = "";

        // Proyectar y ordenar de atras hacia adelante (mayor z2 = mas lejos).
        var proyectadas = caras.map(function (cara) {
          var pts2d = cara.puntos.map(function (v) { return proyectar3D(v.x, v.y, v.z); });
          var zavg = 0;
          pts2d.forEach(function (pp) { zavg += pp.z; });
          zavg /= pts2d.length;
          return { cara: cara, pts2d: pts2d, zavg: zavg };
        });
        proyectadas.sort(function (a, b) { return b.zavg - a.zavg; });

        proyectadas.forEach(function (item) {
          var cara = item.cara;
          var puntosStr = item.pts2d.map(function (pp) { return pp.x + "," + pp.y; }).join(" ");

          var poligono = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
          poligono.setAttribute("points", puntosStr);
          poligono.setAttribute("fill", cara.color);
          poligono.setAttribute("fill-opacity", "1");
          poligono.setAttribute("stroke", cara.borde || cara.color);
          poligono.setAttribute("stroke-width", "1.2");
          poligono.setAttribute("stroke-linejoin", "round");
          poligono.setAttribute("data-cara", cara.nombre || "bisel");
          // Todas las caras (principales, aristas y vertices) son clicables:
          // encuadran la perspectiva segun la normal de la cara.
          poligono.setAttribute("cursor", "pointer");
          poligono.addEventListener("click", function (e) {
            e.stopPropagation();
            var n = cara.normal;
            if (typeof canvas._posicionarCamara === "function") {
              canvas._posicionarCamara(n.x, n.y, n.z);
            }
          });

          // Efecto hover en todas las caras: aclara el relleno y engrosa el borde.
          var colorBase = cara.color;
          poligono.addEventListener("mouseenter", function () {
            poligono.setAttribute("fill", aclarar(colorBase, 0.3));
            poligono.setAttribute("stroke-width", "2.2");
          });
          poligono.addEventListener("mouseleave", function () {
            poligono.setAttribute("fill", colorBase);
            poligono.setAttribute("stroke-width", "1.2");
          });
          svg.appendChild(poligono);

          // Etiqueta de las caras principales
          if (cara.principal && cara.nombre) {
            var mc = { x: 0, y: 0, z: 0 };
            cara.puntos.forEach(function (v) { mc.x += v.x; mc.y += v.y; mc.z += v.z; });
            mc.x /= cara.puntos.length; mc.y /= cara.puntos.length; mc.z /= cara.puntos.length;
            var centro = proyectar3D(mc.x, mc.y, mc.z);
            var txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
            txt.setAttribute("x", centro.x); txt.setAttribute("y", centro.y + 3);
            txt.setAttribute("fill", "#ffffff"); txt.setAttribute("font-weight", "bold");
            txt.setAttribute("font-size", "9"); txt.setAttribute("text-anchor", "middle");
            txt.setAttribute("pointer-events", "none");
            txt.textContent = cara.nombre;
            svg.appendChild(txt);
          }
        });
      }

      canvas._gizmoWidget = cont;
      canvas._gizmoWidgetUpdate = actualizar;
      cont.appendChild(svg);
      if (canvas.wrapper && typeof canvas.wrapper.appendChild === "function") {
        canvas.wrapper.appendChild(cont);
      }
      actualizar();
    }

    if (canvas._gizmoWidget) {
      function crearBotonGizmo(texto, onClick) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = texto;
        btn.className = "button is-small canvas3d-widget-button";
        btn.style.padding = "0.4rem 0.7rem";
        btn.style.fontSize = "1.1rem";
        btn.style.fontWeight = "bold";
        btn.addEventListener("click", function (e) { e.stopPropagation(); onClick(); });
        canvas._gizmoWidget.appendChild(btn);
        return btn;
      }
      crearBotonGizmo("+", function () { canvas.acercar(); });
      crearBotonGizmo("-", function () { canvas.alejar(); });
      crearBotonGizmo("⌂", function () { canvas.resetearVista(); });
    } else {
      crearBotonCanvas("+", function () { canvas.acercar(); });
      crearBotonCanvas("-", function () { canvas.alejar(); });
    }
    var btnPan = crearBotonCanvas("✥", function () {
      canvas.modoPan = !canvas.modoPan;
      btnPan.textContent = canvas.modoPan ? "✥ on" : "✥";
    });
    if (!canvas._gizmoWidget) {
      crearBotonCanvas("⌂", function () { canvas.resetearVista(); });
      crearBotonCanvas("⛶", function () { canvas.resetearVista(); });
    }

    // Botones para activar/desactivar widgets 3D independientes (DOM overlays)
    // Coordenadas y Gizmo activados por defecto (sin botones toggle).
    canvas._sistemaCoordenadasActivo = true;
    canvas._gizmo = canvas._gizmo || { activo: true };
    canvas._gizmo.activo = true;
    var btnRejilla = crearBotonCanvas("#", function () {
      var nuevoEstado = !canvas.rejillaActiva;
      Object.keys(canvases).forEach(function (k) {
        canvases[k].rejillaActiva = nuevoEstado;
        var btnK = canvases[k]._rejillaBtn;
        if (btnK) btnK.textContent = nuevoEstado ? "# ON" : "#";
        canvases[k].renderizar();
      });
      btnRejilla.textContent = nuevoEstado ? "# ON" : "#";
    });
    var btnW = document.createElement("button");
    btnW.type = "button";
    btnW.textContent = "W";
    btnW.className = "button is-small canvas3d-widget-button";
    btnW.style.padding = "0.35rem 0.5rem";
    btnW.style.fontSize = "0.8rem";
    btnW.style.fontWeight = "bold";
    btnW.style.marginBottom = "0.25rem";
    btnW.addEventListener("click", function (e) {
      e.stopPropagation();
      var mostrar = canvas.widgetsOcultos; // if currently hidden, show
      canvas.establecerWidgetsVisibles(mostrar);
      if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
      if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();
      btnW.textContent = "W";
      btnW.style.opacity = mostrar ? "1" : "0.4";
      btnW.style.filter = mostrar ? "none" : "grayscale(1)";
    });
    if (canvas && typeof canvas.agregarWidget === "function") {
      canvas.agregarWidget("topLeft", btnW, true, true);
    }
    // Guardar referencias para actualizar texto desde otros canvases
    canvas._rejillaBtn = btnRejilla;
    btnRejilla.textContent = canvas.rejillaActiva ? "# ON" : "#";
    canvas._wBtn = btnW;

    if (key === "v3") {
      btnSwapV3 = crearSwapWidget(canvas, null);
    }
    if (key === "v2") {
      btnSwapV2 = crearSwapWidget(canvas, null);
    }

    // Botones de plano ahora estan en el widget 2D (XYZ, Arriba, Abajo).

    if (typeof canvas.agregarOpcionContextual === "function") {
      canvas.agregarOpcionContextual("Zoom in", function () { canvas.acercar(); });
      canvas.agregarOpcionContextual("Zoom out", function () { canvas.alejar(); });
      canvas.agregarOpcionContextual("Resetear vista", function () { canvas.resetearVista(); });
      canvas.agregarOpcionContextual("Extender", function () { canvas.resetearVista(); });
    }
  }

  function bindDivider(node) {
    if (!node || node._dividerBound) return;
    node._dividerBound = true;
    function dc() { return (typeof window !== "undefined" && window.__visorDividerCtx) ? window.__visorDividerCtx : {}; }
    var startCoord = 0;
    var startSize = 0;
    var dragging = false;
    var orientacion = "vertical";

    function actualizarOrientacion() {
      var parent = node.parentElement;
      var w = parent ? (parent.clientWidth || window.innerWidth) : window.innerWidth;
      var h = parent ? (parent.clientHeight || window.innerHeight) : window.innerHeight;
      orientacion = (h > w) ? "horizontal" : "vertical";
      node.dataset.orientacion = orientacion;
      if (orientacion === "horizontal") {
        node.style.width = "100%";
        node.style.height = "6px";
        node.style.cursor = "row-resize";
      } else {
        node.style.width = "6px";
        node.style.height = "100%";
        node.style.cursor = "col-resize";
      }
    }
    actualizarOrientacion();
    if (typeof ResizeObserver !== "undefined" && node.parentElement) {
      try { new ResizeObserver(actualizarOrientacion).observe(node.parentElement); } catch (e) {}
    }
    if (typeof window !== "undefined") {
      window.addEventListener("resize", actualizarOrientacion);
      window.addEventListener("orientationchange", actualizarOrientacion);
    }

    function iniciarArrastre(clientX, clientY) {
      if (!node.isConnected) return;
      dragging = true;
      var _r = (dc().refs) || {};
      if (orientacion === "horizontal") {
        startCoord = clientY;
        if (_r.v2 && _r.v2.parentElement) startSize = _r.v2.getBoundingClientRect().height;
      } else {
        startCoord = clientX;
        if (_r.v2 && _r.v2.parentElement) startSize = _r.v2.getBoundingClientRect().width;
      }
    }
    node.addEventListener("mousedown", function (e) {
      if (!node.isConnected) return;
      iniciarArrastre(e.clientX, e.clientY);
      e.preventDefault();
    });
    node.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length) {
        iniciarArrastre(e.touches[0].clientX, e.touches[0].clientY);
        e.preventDefault();
      }
    }, { passive: false });

    var onMove = function (clientX, clientY) {
      if (!node.isConnected) { dragging = false; return; }
      var _r = (dc().refs) || {};
      var _c = (dc().canvases) || {};
      if (!dragging || !_r.v2 || !_r.vr) return;
      var coord = (orientacion === "horizontal") ? clientY : clientX;
      var delta = coord - startCoord;
      var total = 0;
      if (orientacion === "horizontal") {
        total = (_r.v2.parentElement ? _r.v2.parentElement.getBoundingClientRect().height : 0) - 6;
        var newTop = Math.max(60, startSize + delta);
        if (newTop > total - 60) newTop = total - 60;
        _r.v2.style.flex = "0 0 " + newTop + "px";
        _r.vr.style.flex = "0 0 " + (total - newTop) + "px";
      } else {
        total = (_r.v2.parentElement ? _r.v2.parentElement.getBoundingClientRect().width : 0) - 6;
        var newLeft = Math.max(60, startSize + delta);
        if (newLeft > total - 60) newLeft = total - 60;
        _r.v2.style.flex = "0 0 " + newLeft + "px";
        _r.vr.style.flex = "0 0 " + (total - newLeft) + "px";
      }
      if (_c.v2) _c.v2.redimensionar();
      if (_c.vr) _c.vr.redimensionar();
      var _rv = dc().redibujarVisor;
      if (typeof _rv === "function") _rv();

      // Actualizar kernel-var visor-2d-panel (0..1) segun posicion del divisor (sin acciones extremas).
      try {
        var _vr2 = _r.vr, _v22 = _r.v2;
        if (_v22 && _vr2) {
          var _tw = _v22.getBoundingClientRect().width + _vr2.getBoundingClientRect().width;
          var _ratio = (_tw > 0) ? (_v22.getBoundingClientRect().width / _tw) : 0.5;
          if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
            Kernel.vars("visor-2d-panel", _ratio);
          }
        }
      } catch (e) {}
    };
    document.addEventListener("mousemove", function (e) { if (node.isConnected) onMove(e.clientX, e.clientY); });
    document.addEventListener("touchmove", function (e) {
      if (node.isConnected && dragging && e.touches && e.touches.length) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
        e.preventDefault();
      }
    }, { passive: false });
    var onUp = function () {
      if (!dragging) return;
      dragging = false;
      // Acciones extremas solo al soltar.
      try {
        var _r = (dc().refs) || {};
        var _c = (dc().canvases) || {};
        var _v22 = _r.v2, _vr2 = _r.vr;
        if (_v22 && _vr2) {
          var _tw = _v22.getBoundingClientRect().width + _vr2.getBoundingClientRect().width;
          var _ratio = (_tw > 0) ? (_v22.getBoundingClientRect().width / _tw) : 0.5;
          if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
            if (_ratio <= 0.1) {
              // Cerrando panel izquierdo -> volver a modo 3D.
              Kernel.vars("visor-2d-panel", 0.5);
              if (typeof activar3D === "function") activar3D();
            } else if (_ratio >= 0.9) {
              // Cerrando panel derecho -> desactivar referencia.
              panelDerechoVisible = false;
              if (refs.vr) refs.vr.style.display = "none";
              if (refs.divider) refs.divider.style.display = "none";
              if (_c.vr) _c.vr.redimensionar();
              if (refs.v2 && refs.vr) { refs.v2.style.flex = "1"; refs.vr.style.flex = "1"; }
              Kernel.vars("visor-2d-panel", 0.5);
              if (typeof redibujarVisor === "function") redibujarVisor();
            } else {
              Kernel.vars("visor-2d-panel", _ratio);
            }
          }
        }
      } catch (e) {}
    };
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    document.addEventListener("touchcancel", onUp);
  }

  function bindSplit(node) {
    if (!node || node._splitBound) return;
    node._splitBound = true;
    node.style.display = "none";

    function actualizarOrientacion() {
      var w = node.clientWidth || window.innerWidth || 1;
      var h = node.clientHeight || window.innerHeight || 1;
      node.style.flexDirection = (h > w) ? "column" : "row";
    }
    actualizarOrientacion();
    if (typeof ResizeObserver !== "undefined") {
      try { new ResizeObserver(actualizarOrientacion).observe(node); } catch (e) {}
    }
    if (typeof window !== "undefined") {
      window.addEventListener("resize", actualizarOrientacion);
      window.addEventListener("orientationchange", actualizarOrientacion);
    }
  }

  return React.createElement("div", { className: "visor-3d", dir: "ltr", style: { flex: 1, minHeight: 0, width: "100%", position: "relative", display: "flex", flexDirection: "column", overflow: "hidden" } },
    React.createElement("div", {
      ref: function (node) { refs.single = node; initCanvas(node, "v3"); },
      className: "visor-single",
      dir: "ltr",
      style: { flex: 1, minHeight: 0, display: "block" }
    }),
    React.createElement("div", {
      ref: function (node) { refs.split = node; bindSplit(node); },
      className: "visor-split",
      dir: "ltr",
      style: { flex: 1, minHeight: 0, display: "none", alignItems: "stretch", direction: "ltr" }
    },
      React.createElement("div", { ref: function (node) { refs.v2 = node; initCanvas(node, "v2"); }, dir: "ltr", style: { flex: 1, minWidth: 0, minHeight: 0, alignSelf: "stretch", direction: "ltr" } }),
      React.createElement("div", { ref: function (node) { refs.divider = node; bindDivider(node); }, dir: "ltr", style: { background: "#4b5563", flexShrink: 0, alignSelf: "stretch", direction: "ltr" } }),
      React.createElement("div", { ref: function (node) { refs.vr = node; initCanvas(node, "vr"); }, dir: "ltr", style: { flex: 1, minWidth: 0, minHeight: 0, alignSelf: "stretch", direction: "ltr" } })
    )
  );
}

if (typeof window !== "undefined") {
  window.Visor = Visor;
  window["visor-3d"] = Visor;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Visor;
}
