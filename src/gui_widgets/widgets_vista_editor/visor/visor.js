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
    // P1-P4/PC se actualizan en actualizarViewportPlano (basado en viewport).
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
    // En 2D, el panel izquierdo queda bloqueado (sin rotacion libre).
    canvas.bloqueado = esCorteIzquierdo || (esPanelIzquierdo && planoActivo && esModoDividido());

    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var planoInfo = null;
    if (planoActivo && esModoDividido()) {
      planoInfo = calcularPuntosPlano();
    }

    var mostrarPlano = conPlano && planoActivo && esModoDividido() && planoInfo;

    if (esPanelIzquierdo && planoActivo && esModoDividido() && planoInfo && modelo && modelo.nodos && modelo.nodos.length) {
      // PANEL IZQUIERDO: Vista 2D fija ortogonal al plano - solo elementos cortados, sin rotacion
      canvas.establecerCamaraPlano(planoInfo.normal, planoInfo.pc);

      // Barra de texto: coordenadas de P1-P4.
      if (typeof canvas.establecerBarraTexto === "function" && planoInfo.p1) {
        function fmt(pt) { return "(" + (pt.x||0).toFixed(1) + "," + (pt.y||0).toFixed(1) + "," + (pt.z||0).toFixed(1) + ")"; }
        canvas.establecerBarraTexto("P1 " + fmt(planoInfo.p1) + "  P2 " + fmt(planoInfo.p2) + "  P3 " + fmt(planoInfo.p3) + "  P4 " + fmt(planoInfo.p4));
      }

      // Bloquear rotacion en el panel izquierdo; el paneo se mantiene habilitado.
      canvas.rotando = false;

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
          canvas.agregarTexto(a.x, a.y, a.z, "N" + a.id, 0, "#ffffff");
        } else if (enPlano2 && !enPlano1) {
          // Nodo 2 esta en el plano
          pt2 = { x: b.x, y: b.y, z: b.z };
          canvas.agregarTexto(b.x, b.y, b.z, "N" + b.id, 0, "#ffffff");
        } else if (enPlano1 && enPlano2) {
          // Ambos nodos en el plano - el elemento entero esta en el plano
          canvas.agregarPunto(a.x, a.y, a.z, null, 4);
          canvas.agregarPunto(b.x, b.y, b.z, null, 4);
          canvas.agregarLinea(a, b, null);
          canvas.agregarTexto(a.x, a.y, a.z, "N" + a.id, 0, "#ffffff");
          canvas.agregarTexto(b.x, b.y, b.z, "N" + b.id, 0, "#ffffff");
          canvas.agregarTexto((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, "E" + e.id, 0, "#ffffff");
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
          canvas.agregarTexto((puntos[0].x + puntos[1].x) / 2, (puntos[0].y + puntos[1].y) / 2, (puntos[0].z + puntos[1].z) / 2, "E" + e.id, 0, "#ffffff");
        } else if (puntos.length === 1) {
          // Un solo punto de corte (nodo en el plano o cruce simple)
          canvas.agregarPunto(puntos[0].x, puntos[0].y, puntos[0].z, null, 4);
          canvas.agregarTexto(puntos[0].x, puntos[0].y, puntos[0].z, "E" + e.id, 0, "#ffffff");
        }
      });

      canvas.renderizar();
      if (typeof actualizarViewportPlano === "function") actualizarViewportPlano(canvas);
      return;
    }

    if (mostrarPlano && planoInfo) {
      // PANEL DERECHO: Vista 3D con el plano dibujado (usar P1-P4 del viewport si existen).
      var _vp1 = getVar("P1", planoInfo.p1);
      var _vp2 = getVar("P2", planoInfo.p2);
      var _vp3 = getVar("P3", planoInfo.p3);
      var _vp4 = getVar("P4", planoInfo.p4);
      var _vpc = getVar("PC", planoInfo.pc);
      canvas.agregarPoligono([_vp1, _vp2, _vp3, _vp4], null, true, false);
      if (_vpc) canvas.agregarPunto(_vpc.x, _vpc.y, _vpc.z, null, 5);
    }

    if (modelo && Array.isArray(modelo.nodos) && modelo.nodos.length) {
      var nodeMap = {};
      modelo.nodos.forEach(function (n) { nodeMap[n.id] = n; });
      var mostrarNodo = soloSeleccion ? function (n) { return !!n.seleccionado; } : function () { return true; };
      (modelo.nodos || []).forEach(function (n) {
        if (mostrarNodo(n)) {
          canvas.agregarPunto(n.x, n.y, n.z, null, 3);
          canvas.agregarTexto(n.x, n.y, n.z, "N" + n.id, 0, "#ffffff");
        }
      });
      (modelo.elementos || []).forEach(function (e) {
        if (soloSeleccion && !e.seleccionado) return;
        var a = nodeMap[e.n1];
        var b = nodeMap[e.n2];
        if (a && b && (mostrarNodo(a) || mostrarNodo(b) || !soloSeleccion)) {
          canvas.agregarLinea({ x: a.x, y: a.y, z: a.z }, { x: b.x, y: b.y, z: b.z });
          canvas.agregarTexto((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, "E" + e.id, 0, "#ffffff");
        }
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

      // Cargas del caso actual.
      var casos = (modelo.casosCarga && modelo.casosCarga.length) ? modelo.casosCarga : [];
      var casoIdx = (getVar("Caso-actual", 1) || 1) - 1;
      if (casoIdx < 0 || casoIdx >= casos.length) casoIdx = 0;
      var caso = casos.length ? casos[casoIdx] : null;

      // Distancia minima entre nodos de elementos (referencia).
      var minLen = Infinity;
      if (modelo && modelo.elementos && modelo.elementos.length) {
        modelo.elementos.forEach(function (e) {
          var a = nodeMap[e.n1], b = nodeMap[e.n2];
          if (!a || !b) return;
          var L = Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)+(a.z-b.z)*(a.z-b.z));
          if (L > 0 && L < minLen) minLen = L;
        });
      }
      if (!isFinite(minLen) || minLen <= 0) minLen = 1;

      // Magnitud maxima de cargas (para normalizar).
      var maxLoad = 0;
      function mag3(x,y,z){ return Math.sqrt((x||0)*(x||0)+(y||0)*(y||0)+(z||0)*(z||0)); }
      if (caso) {
        (caso.nodosCargados||[]).forEach(function(c){ maxLoad = Math.max(maxLoad, mag3(c.fx,c.fy,c.fz), mag3(c.mxx,c.myy,c.mzz)); });
        (caso.cargasUniformes||[]).forEach(function(c){ maxLoad = Math.max(maxLoad, mag3(c.ux,c.uy,c.uz)); });
        (caso.cargasPuntuales||[]).forEach(function(c){ maxLoad = Math.max(maxLoad, mag3(c.px,c.py,c.pz)); });
        (caso.cargasTrapezoidales||[]).forEach(function(c){
          maxLoad = Math.max(maxLoad, mag3(c.wx1,c.wy1,c.wz1), mag3(c.wx2,c.wy2,c.wz2));
        });
      }
      if (maxLoad <= 0) maxLoad = 1;
      // Escala: flecha maxima ~ 30% de la distancia minima entre nodos.
      var esc = (minLen * 0.3) / maxLoad;
      if (!isFinite(esc) || esc <= 0) esc = 0.1;
      esc = Math.max(0.01, Math.min(esc, 10));

      if (caso && Array.isArray(caso.nodosCargados)) {
        caso.nodosCargados.forEach(function (c) {
          var n = nodeMap[c.nodo];
          if (!n) return;
          var fx = c.fx || 0, fy = c.fy || 0, fz = c.fz || 0;
          var mx = c.mxx || 0, my = c.myy || 0, mz = c.mzz || 0;
          if (fx !== 0 || fy !== 0 || fz !== 0) {
            canvas.agregarVector({ x: n.x, y: n.y, z: n.z }, { x: fx * esc, y: fy * esc, z: fz * esc }, null);
            canvas.agregarTexto(n.x, n.y, n.z, "F" + (Math.sqrt(fx*fx+fy*fy+fz*fz)).toFixed(1), 0, "#ff0000");
          }
          if (mx !== 0 || my !== 0 || mz !== 0) {
            canvas.agregarVector({ x: n.x, y: n.y, z: n.z }, { x: mx * esc, y: my * esc, z: mz * esc }, null);
          }
        });
      }
      if (caso && Array.isArray(caso.cargasUniformes)) {
        caso.cargasUniformes.forEach(function (c) {
          var e = (modelo.elementos || []).filter(function (el) { return el.id === c.elemento; })[0];
          if (!e) return;
          var a = nodeMap[e.n1], b = nodeMap[e.n2];
          if (!a || !b) return;
          var ux = c.ux || 0, uy = c.uy || 0, uz = c.uz || 0;
          if (ux === 0 && uy === 0 && uz === 0) return;
          var nArrows = 5;
          var prevTip = null;
          for (var i = 0; i < nArrows; i++) {
            var t = (i + 1) / (nArrows + 1);
            var pt = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
            canvas.agregarVector(pt, { x: ux * esc, y: uy * esc, z: uz * esc }, null);
            var tip = { x: pt.x + ux * esc, y: pt.y + uy * esc, z: pt.z + uz * esc };
            if (prevTip) canvas.agregarLinea(prevTip, tip, null);
            prevTip = tip;
          }
        });
      }
      if (caso && Array.isArray(caso.cargasPuntuales)) {
        caso.cargasPuntuales.forEach(function (c) {
          var e = (modelo.elementos || []).filter(function (el) { return el.id === c.elemento; })[0];
          if (!e) return;
          var a = nodeMap[e.n1], b = nodeMap[e.n2];
          if (!a || !b) return;
          var x = (typeof c.x === "number") ? c.x : 0.5;
          var pt = { x: a.x + (b.x - a.x) * x, y: a.y + (b.y - a.y) * x, z: a.z + (b.z - a.z) * x };
          var px = c.px || 0, py = c.py || 0, pz = c.pz || 0;
          if (px !== 0 || py !== 0 || pz !== 0) {
            canvas.agregarVector(pt, { x: px * esc, y: py * esc, z: pz * esc }, null);
            canvas.agregarTexto(pt.x, pt.y, pt.z, "P" + (Math.sqrt(px*px+py*py+pz*pz)).toFixed(1), 0, "#ff0000");
          }
        });
      }
      if (caso && Array.isArray(caso.cargasTrapezoidales)) {

        caso.cargasTrapezoidales.forEach(function (c) {
          var e = (modelo.elementos || []).filter(function (el) { return el.id === c.elemento; })[0];
          if (!e) return;
          var a = nodeMap[e.n1], b = nodeMap[e.n2];
          if (!a || !b) return;
          var L = Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)+(a.z-b.z)*(a.z-b.z));
          if (L <= 0) L = 1;
          var axes = [
            { x1: c.xx1, x2: c.xx2, w1: c.wx1, w2: c.wx2, comp: "x" },
            { x1: c.xy1, x2: c.xy2, w1: c.wy1, w2: c.wy2, comp: "y" },
            { x1: c.xz1, x2: c.xz2, w1: c.wz1, w2: c.wz2, comp: "z" }
          ];
          axes.forEach(function (ax) {
            var x1 = (typeof ax.x1 === "number") ? ax.x1 : 0;
            var x2 = (typeof ax.x2 === "number") ? ax.x2 : L;
            var x1n = x1 / L, x2n = x2 / L;
            if (x1n > x2n) { var tmp = x1n; x1n = x2n; x2n = tmp; var tmpw = ax.w1; ax.w1 = ax.w2; ax.w2 = tmpw; }
            if (x1n < 0) x1n = 0; if (x2n > 1) x2n = 1;
            var nArrows = 6;
            var prevTip = null;
            for (var i = 0; i < nArrows; i++) {
              var frac = (nArrows === 1) ? 0.5 : (i / (nArrows - 1));
              var t = x1n + (x2n - x1n) * frac;
              if (t < 0) t = 0; if (t > 1) t = 1;
              var pt = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
              var denom = (x2n - x1n) || 1;
              var f = (t - x1n) / denom;
              var w = (ax.w1 || 0) + ((ax.w2 || 0) - (ax.w1 || 0)) * f;
              if (w === 0) continue;
              var vec = { x: 0, y: 0, z: 0 };
              if (ax.comp === "x") vec.x = w * esc;
              else if (ax.comp === "y") vec.y = w * esc;
              else vec.z = w * esc;
              canvas.agregarVector(pt, vec, null);
              var tip = { x: pt.x + vec.x, y: pt.y + vec.y, z: pt.z + vec.z };
              if (prevTip) canvas.agregarLinea(prevTip, tip, null);
              prevTip = tip;
            }
          });
        });
      }
    } else if (!mostrarPlano) {
      // Modelo en blanco: no dibujar cubo de ejemplo.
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
    setVar("plano-viewport-offset", { du: 0, dv: 0 });
    calcularPuntosPlano();
    actualizarBarraTextoPlano();
    redibujarVisor();
  }

  function actualizarBarraTextoPlano() {
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var info = null;
    try { info = calcularPuntosPlano(); } catch (e) { info = null; }
    if (!info || !info.p1) return;
    function fmt(pt) { return "(" + (pt.x||0).toFixed(1) + "," + (pt.y||0).toFixed(1) + "," + (pt.z||0).toFixed(1) + ")"; }
    var msg = "P1 " + fmt(info.p1) + "  P2 " + fmt(info.p2) + "  P3 " + fmt(info.p3) + "  P4 " + fmt(info.p4);
    Object.keys(canvases).forEach(function (ck) {
      var cv = canvases[ck];
      if (cv && typeof cv.establecerBarraTexto === "function") {
        try { cv.establecerBarraTexto(msg); } catch (e) {}
      }
    });
  }

  function _camL(c, x, y, z) {
    var th = c.theta + (c.volteo ? Math.PI : 0);
    var ph = c.phi + (c.volteo ? Math.PI : 0);
    var cosT = Math.cos(th), sinT = Math.sin(th);
    var cosP = Math.cos(ph), sinP = Math.sin(ph);
    var x1 = x * cosT + y * sinT;
    var y1 = -x * sinT + y * cosT;
    var z1 = z;
    var x2 = x1 * cosP - z1 * sinP;
    var y2 = y1;
    var z2 = x1 * sinP + z1 * cosP;
    var cr = Math.cos(c.roll), sr = Math.sin(c.roll);
    var rx = x2 * cr - y2 * sr;
    var ry = x2 * sr + y2 * cr;
    var rz = z2;
    if (c._flipHorizontal) rx = -rx;
    if (c._flipVertical) ry = -ry;
    return { x: rx, y: ry, z: rz };
  }
  function _camLInv(c, X, Y, Z) {
    var rx = c._flipHorizontal ? -X : X;
    var ry = c._flipVertical ? -Y : Y;
    var rz = Z;
    var cr = Math.cos(c.roll), sr = Math.sin(c.roll);
    var x2 = rx * cr + ry * sr;
    var y2 = -rx * sr + ry * cr;
    var z2 = rz;
    var th = c.theta + (c.volteo ? Math.PI : 0);
    var ph = c.phi + (c.volteo ? Math.PI : 0);
    var cosT = Math.cos(th), sinT = Math.sin(th);
    var cosP = Math.cos(ph), sinP = Math.sin(ph);
    var x1 = x2 * cosP + z2 * sinP;
    var y1 = y2;
    var z1 = -x2 * sinP + z2 * cosP;
    var x = x1 * cosT - y1 * sinT;
    var y = x1 * sinT + y1 * cosT;
    var z = z1;
    return { x: x, y: y, z: z };
  }
  function actualizarViewportPlano(canvas) {
    if (!canvas) return;
    if (!canvas._esPanel2D) return;
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    if (!plano || plano.length < 4) return;
    var info = null;
    try { info = calcularPuntosPlano(); } catch (e) { info = null; }
    if (!info || !info.normal || !info.pc) return;
    var pc = info.pc;
    var w = (typeof canvas._renderW === "number" && canvas._renderW > 0) ? canvas._renderW : (canvas.canvas ? canvas.canvas.width : 320);
    var h = (typeof canvas._renderH === "number" && canvas._renderH > 0) ? canvas._renderH : (canvas.canvas ? canvas.canvas.height : 240);
    var scale = (typeof canvas._renderScale === "number" && canvas._renderScale > 0) ? canvas._renderScale : 1;
    var zoom = (typeof canvas.zoom === "number" && canvas.zoom > 0) ? canvas.zoom : 1;
    var panX = (typeof canvas.panX === "number") ? canvas.panX : 0;
    var panY = (typeof canvas.panY === "number") ? canvas.panY : 0;
    var cx = (typeof canvas._renderCx === "number") ? canvas._renderCx : 0;
    var cy = (typeof canvas._renderCy === "number") ? canvas._renderCy : 0;
    var factor = scale * zoom;
    if (!isFinite(factor) || factor === 0) factor = 1;
    // Profundidad del plano en coordenadas de camara (constante para todo el plano).
    var D = _camL(canvas, pc.x, pc.y, pc.z).z;
    // Esquinas de la pantalla -> puntos 3D exactos sobre el plano.
    var corners = [[0, 0], [w, 0], [w, h], [0, h]];
    var pts = corners.map(function (sc) {
      var X = cx + (sc[0] - w/2 - panX) / factor;
      var Y = cy - (sc[1] - h/2 - panY) / factor;
      return _camLInv(canvas, X, Y, D);
    });
    var p1 = pts[0], p2 = pts[1], p3 = pts[2], p4 = pts[3];
    setVar("P1", p1); setVar("P2", p2); setVar("P3", p3); setVar("P4", p4);
    setVar("PC", pc);

    // Barra de texto.
    if (typeof canvas.establecerBarraTexto === "function") {
      function fmt(pt) { return "(" + (pt.x||0).toFixed(1) + "," + (pt.y||0).toFixed(1) + "," + (pt.z||0).toFixed(1) + ")"; }
      canvas.establecerBarraTexto("P1 " + fmt(p1) + "  P2 " + fmt(p2) + "  P3 " + fmt(p3) + "  P4 " + fmt(p4));
    }
  }

  function moverPlanoArriba() {
    setVar("plano-viewport-offset", { du: 0, dv: 0 });
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var nuevo = plano_corte_arriba(null, plano);
    if (nuevo) {
      setVar("plano-corte", nuevo);
      calcularPuntosPlano();
      actualizarBarraTextoPlano();
      redibujarVisor();
    }
  }

  function moverPlanoAbajo() {
    setVar("plano-viewport-offset", { du: 0, dv: 0 });
    var plano = getVar("plano-corte", [0, 0, 1, 0]);
    var nuevo = plano_corte_abajo(null, plano);
    if (nuevo) {
      setVar("plano-corte", nuevo);
      calcularPuntosPlano();
      actualizarBarraTextoPlano();
      redibujarVisor();
    }
  }

  var _planoBtnsAdded = false;
  function anadirBotonesPlanoSiDividido() {
    // Botones de plano ahora estan en el widget 2D (XYZ, Arriba, Abajo).
    return;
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
    canvas._visorCtx = {
      cambiarOrientacionPlano: cambiarOrientacionPlano,
      moverPlanoArriba: moverPlanoArriba,
      moverPlanoAbajo: moverPlanoAbajo,
      redibujarVisor: redibujarVisor,
      actualizarViewportPlano: function (canvas) { if (typeof actualizarViewportPlano === "function") actualizarViewportPlano(canvas); },
      moverPlanoPorPan: function (ddx, ddy, canvas) {
        // Paneo del panel izquierdo: actualiza el viewport (P1-P4) sin mover el plano.
        if (typeof actualizarViewportPlano === "function") actualizarViewportPlano(canvas);
      }
    };
    poblarCanvas(canvas, modeloActual(), soloSeleccion, conPlano, key === "v2");

    // Actualizar widgets 3D independientes después de renderizar
    if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
    if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();

    // Crear widgets 3D independientes como elementos DOM (SVG overlays)
    if (esPanelEditor3D) {
      // Coordenadas y Gizmo activados por defecto.
      canvas._sistemaCoordenadasActivo = true;
      canvas._gizmo = canvas._gizmo || { activo: true };
      canvas._gizmo.activo = true;
      if (key === "v3" && typeof setupVista3D === "function") {
        setupVista3D(canvas, key);
      } else if (key === "vr" && typeof setupPanelDer === "function") {
        setupPanelDer(canvas, key);
      } else {
        if (!canvas._coordWidget) crearWidgetCoordenadas(canvas, key);
        if (!canvas._gizmoWidget) crearWidgetGizmo3D(canvas);
        if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
        if (canvas._gizmoWidgetUpdate) canvas._gizmoWidgetUpdate();
        if (key === "vr") {
          if (!canvas._planoCorteStrWidget) crearWidgetPlanoCorteStr(canvas);
          if (canvas._planoCorteStrUpdate) canvas._planoCorteStrUpdate();
        }
      }
    }
    // Widget 2D exclusivo del panel izquierdo (v2).
    if (key === "v2") {
      canvas._esPanel2D = true;
      canvas._sistemaCoordenadasActivo = true;
      if (typeof setupPanelIzq === "function") {
        setupPanelIzq(canvas, key);
      } else {
        if (!canvas._coordWidget) crearWidgetCoordenadas(canvas, key);
        if (canvas._coordWidgetUpdate) canvas._coordWidgetUpdate();
        if (!canvas._gizmo2DWidget) crearWidgetGizmo2D(canvas);
      }
      canvas._visorCtx = canvas._visorCtx || {};
      canvas._visorCtx.actualizarViewportPlano = function (c) { if (typeof actualizarViewportPlano === "function") actualizarViewportPlano(c); };
      canvas._visorCtx.redibujarVisor = redibujarVisor;
      canvas._visorCtx.cambiarOrientacionPlano = cambiarOrientacionPlano;
      canvas._visorCtx.moverPlanoArriba = moverPlanoArriba;
      canvas._visorCtx.moverPlanoAbajo = moverPlanoAbajo;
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
