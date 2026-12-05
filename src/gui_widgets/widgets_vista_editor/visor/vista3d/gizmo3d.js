// Widget 3D: cubo biselado (gizmo)
function crearWidgetGizmo3D(canvas) {
  var tam = Math.max(12, Math.min(24, Math.floor(((canvas && canvas.ancho) || 320) / 14)));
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
    var t = (typeof canvas.theta === "number") ? canvas.theta : 0;
    var p = (typeof canvas.phi === "number") ? canvas.phi : 0.8;
    var r = (typeof canvas.roll === "number") ? canvas.roll : 0;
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
