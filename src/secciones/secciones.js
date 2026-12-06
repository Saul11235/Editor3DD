// Modulo de secciones transversales.

function _rotarPunto(p, ang) {
  ang = ang || 0;
  var c = Math.cos(ang), s = Math.sin(ang);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

function _poligonoRect(b, h, ang) {
  var pts = [{ x: -b / 2, y: -h / 2 }, { x: b / 2, y: -h / 2 }, { x: b / 2, y: h / 2 }, { x: -b / 2, y: h / 2 }];
  return pts.map(function (p) { return _rotarPunto(p, ang); });
}

function SeccionRectangular(b, h) {
  this.b = b; this.h = h;
}
SeccionRectangular.prototype.getPropiedades = function () {
  var b = this.b, h = this.h, v = 0.3;
  var Ax = b * h;
  var Iy = b * Math.pow(h, 3) / 12;
  var Iz = h * Math.pow(b, 3) / 12;
  var ratio = Math.min(b, h) / Math.max(b, h);
  var Q = 1 / 3 - 0.2244 / (Math.max(b, h) / Math.min(b, h) + 0.1607);
  var Jx = Q * Math.max(b, h) * Math.pow(Math.min(b, h), 3);
  var Asy = Ax * (5 + 5 * v) / (6 + 5 * v);
  var Asz = Asy;
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionRectangular.prototype.toString = function () { return "Seccion rectangular " + this.b.toFixed(2) + "x" + this.h.toFixed(2); };
SeccionRectangular.prototype.getPuntos = function (ang) { return [_poligonoRect(this.b, this.h, ang || 0)]; };
SeccionRectangular.prototype.getAcotamiento = function (ang) {
  var pts = this.getPuntos(ang)[0];
  var xs = pts.map(function (p) { return p.x; });
  var ys = pts.map(function (p) { return p.y; });
  return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
};

function SeccionCuadrada(a) { this.a = a; }
SeccionCuadrada.prototype = Object.create(SeccionRectangular.prototype);
SeccionCuadrada.prototype.constructor = SeccionCuadrada;
SeccionCuadrada.prototype.getPropiedades = function () {
  var r = new SeccionRectangular(this.a, this.a);
  return r.getPropiedades();
};
SeccionCuadrada.prototype.toString = function () { return "Seccion cuadrada " + this.a.toFixed(2) + "x" + this.a.toFixed(2); };
SeccionCuadrada.prototype.getPuntos = function (ang) { return [ _poligonoRect(this.a, this.a, ang || 0) ]; };

function SeccionCircular(r) { this.r = r; }
SeccionCircular.prototype.getPropiedades = function () {
  var r = this.r, v = 0.3;
  var Ax = Math.PI * r * r;
  var factor = (6 + 12 * v + 6 * v * v) / (7 + 12 * v + 4 * v * v);
  var Asy = Ax * factor;
  var Asz = Ax * factor;
  var Jx = Math.PI * Math.pow(r, 4) / 2;
  var Iy = Math.PI * Math.pow(r, 4) / 4;
  var Iz = Iy;
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionCircular.prototype.toString = function () { return "Seccion circular r=" + this.r.toFixed(3); };
SeccionCircular.prototype.getPuntos = function (ang) {
  var pts = [];
  var n = 32;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * Math.PI * 2;
    pts.push(_rotarPunto({ x: this.r * Math.cos(a), y: this.r * Math.sin(a) }, ang || 0));
  }
  return [pts];
};
SeccionCircular.prototype.getAcotamiento = function (ang) {
  var pts = this.getPuntos(ang)[0];
  var xs = pts.map(function (p) { return p.x; });
  var ys = pts.map(function (p) { return p.y; });
  return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
};

function SeccionTuboCircular(Ro, Ri) {
  this.Ro = Ro; this.Ri = Ri;
}
SeccionTuboCircular.prototype.getPropiedades = function () {
  var Ro = this.Ro, Ri = this.Ri;
  var Ax = Math.PI * (Ro * Ro - Ri * Ri);
  var ratio = Ri / Ro;
  var As = Ax / (0.54414 + 2.97294 * ratio - 1.51899 * ratio * ratio);
  var Jx = 0.5 * Math.PI * (Math.pow(Ro, 4) - Math.pow(Ri, 4));
  var Iy = 0.25 * Math.PI * (Math.pow(Ro, 4) - Math.pow(Ri, 4));
  var Iz = Iy;
  return { Ax: Ax, Asy: As, Asz: As, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionTuboCircular.prototype.toString = function () { return "Tubo circular Ro=" + this.Ro.toFixed(3) + " Ri=" + this.Ri.toFixed(3); };
SeccionTuboCircular.prototype.getPuntos = function (ang) {
  function circ(r) {
    var pts = [];
    var n = 32;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      pts.push(_rotarPunto({ x: r * Math.cos(a), y: r * Math.sin(a) }, ang || 0));
    }
    return pts;
  }
  return [circ(this.Ro), circ(this.Ri)];
};

function reconstruirSeccion(Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = (typeof tol === "number") ? tol : 1e-3;
  // Circular (primero, para evitar confundir con cuadrado)
  if (Iy > 0 && (Math.abs(Iy - Iz) / Math.max(Math.abs(Iy), Math.abs(Iz), 1e-12)) < 1e-9) {
    var r = Math.pow(4 * Iy / Math.PI, 0.25);
    var secC = new SeccionCircular(r);
    var pc = secC.getPropiedades();
    if (Math.abs(pc.Ax - Ax) < tol * Math.max(1, Ax) &&
        Math.abs(pc.Jx - Jx) < tol * Math.max(1, Jx)) {
      return secC;
    }
  }
  // Rectangular
  if (Iy > 0 && Iz > 0 && Ax > 0) {
    var ratio = Iy / Iz;
    var b = Math.sqrt(Ax / Math.sqrt(ratio));
    var h = b * Math.sqrt(ratio);
    var sec = new SeccionRectangular(b, h);
    var p = sec.getPropiedades();
      if (Math.abs(p.Ax - Ax) < tol * Math.max(1, Ax) &&

          Math.abs(p.Iy - Iy) < tol * Math.max(1, Iy) &&
          Math.abs(p.Jx - Jx) < tol * Math.max(1, Jx)) {
      // Evitar que un circular se confunda con cuadrado: si b~h y Jx circular, ya se manejo arriba.
      return sec;
    }
  }
  // Tubo circular
  if (Ax > 0 && Iy > 0 && (Math.abs(Iy - Iz) / Math.max(Math.abs(Iy), Math.abs(Iz), 1e-12)) < 1e-9) {
    var sum = 4 * Iy / Ax;
    var diff = Ax / Math.PI;
    var a = (sum + diff) / 2;
    var c = (sum - diff) / 2;
    if (a > 0 && c >= 0) {
      var Ro = Math.sqrt(a), Ri = Math.sqrt(c);
      var secT = new SeccionTuboCircular(Ro, Ri);
      var pt = secT.getPropiedades();
      if (Math.abs(pt.Ax - Ax) < tol * Math.max(1, Ax) &&
          Math.abs(pt.Iy - Iy) < tol * Math.max(1, Iy) &&
          Math.abs(pt.Jx - Jx) < tol * Math.max(1, Jx)) {
        return secT;
      }
    }
  }
  // Seccion I (busqueda numerica)
  if (Ax > 0 && Iy > 0 && Iz > 0 && Jx > 0) {
    var L = Math.sqrt(Ax);
    var best = null, bestErr = Infinity;
    for (var it = 0; it < 4000; it++) {
      var d = L * (0.5 + Math.random() * 4);
      var b = L * (0.5 + Math.random() * 4);
      var t = L * (0.01 + Math.random() * 0.2);
      var w = L * (0.01 + Math.random() * 0.2);
      if (t * 2 >= d || w >= b) continue;
      var secI = new SeccionI(d, b, t, w);
      var pi = secI.getPropiedades();
      var err = Math.pow((pi.Ax - Ax) / Math.max(1, Ax), 2) +
                Math.pow((pi.Iy - Iy) / Math.max(1, Iy), 2) +
                Math.pow((pi.Iz - Iz) / Math.max(1, Iz), 2) +
                Math.pow((pi.Jx - Jx) / Math.max(1, Jx), 2);
      if (err < bestErr) { bestErr = err; best = secI; }
    }
    if (best && bestErr < tol * tol) {
      var pb = best.getPropiedades();
      if (Math.abs(pb.Ax - Ax) < tol * Math.max(1, Ax) &&
          Math.abs(pb.Iy - Iy) < tol * Math.max(1, Iy) &&
          Math.abs(pb.Iz - Iz) < tol * Math.max(1, Iz)) {
        return best;
      }
    }
  }
  // Seccion T (busqueda numerica)
  if (Ax > 0 && Iy > 0 && Iz > 0) {
    var L2 = Math.sqrt(Ax);
    var best2 = null, bestErr2 = Infinity;
    for (var it2 = 0; it2 < 4000; it2++) {
      var d2 = L2 * (0.5 + Math.random() * 4);
      var b2 = L2 * (0.5 + Math.random() * 4);
      var t2 = L2 * (0.01 + Math.random() * 0.2);
      var w2 = L2 * (0.05 + Math.random() * 0.3);
      if (t2 >= d2) continue;
      var secT = new SeccionT(d2, b2, t2, w2);
      var pt2 = secT.getPropiedades();
      var err2 = Math.pow((pt2.Ax - Ax) / Math.max(1, Ax), 2) +
                 Math.pow((pt2.Iy - Iy) / Math.max(1, Iy), 2) +
                 Math.pow((pt2.Iz - Iz) / Math.max(1, Iz), 2) +
                 Math.pow((pt2.Jx - Jx) / Math.max(1, Jx), 2);
      if (err2 < bestErr2) { bestErr2 = err2; best2 = secT; }
    }
    if (best2 && bestErr2 < tol * tol) {
      var pb2 = best2.getPropiedades();
      if (Math.abs(pb2.Ax - Ax) < tol * Math.max(1, Ax) &&
          Math.abs(pb2.Iy - Iy) < tol * Math.max(1, Iy) &&
          Math.abs(pb2.Iz - Iz) < tol * Math.max(1, Iz) &&
          Math.abs(pb2.Jx - Jx) < tol * Math.max(1, Jx)) {
        return best2;
      }
    }
  }
  return false;
}

function SeccionI(d, b, t, w) {
  this.d = d; this.b = b; this.t = t; this.w = w;
}
SeccionI.prototype.getPropiedades = function () {
  var d = this.d, b = this.b, t = this.t, w = this.w;
  var Ax = b * d - (d - 2 * t) * (b - w);
  var Asy = 1.64 * b * t;
  var Asz = d * w;
  var Jx = (1 / 3) * (2 * b * Math.pow(t, 3) + d * Math.pow(w, 3));
  var Iy = (1 / 12) * (b * Math.pow(d, 3) - (b - w) * Math.pow(d - 2 * t, 3));
  var Iz = (1 / 12) * (2 * t * Math.pow(b, 3) + (d - 2 * t) * Math.pow(w, 3));
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionI.prototype.toString = function () { return "Seccion I d=" + this.d.toFixed(3) + " b=" + this.b.toFixed(3); };
SeccionI.prototype.getPuntos = function (ang) {
  // Aproximacion: rectangulo exterior (no huecos internos exactos).
  return [_poligonoRect(this.b, this.d, ang || 0)];
};
SeccionI.prototype.getAcotamiento = function (ang) {
  var pts = this.getPuntos(ang)[0];
  var xs = pts.map(function (p) { return p.x; });
  var ys = pts.map(function (p) { return p.y; });
  return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
};

function SeccionT(d, b, t, w) {
  this.d = d; this.b = b; this.t = t; this.w = w;
}
SeccionT.prototype.getPropiedades = function () {
  var d = this.d, b = this.b, t = this.t, w = this.w;
  var hw = d - t;
  var Ax = b * t + w * hw;
  // centroide desde la base del ala
  var yFlange = d - t / 2;
  var yWeb = hw / 2;
  var yc = (b * t * yFlange + w * hw * yWeb) / Ax;
  var Iy = (b * Math.pow(t, 3) / 12 + b * t * Math.pow(yFlange - yc, 2)) +
          (w * Math.pow(hw, 3) / 12 + w * hw * Math.pow(yc - yWeb, 2));
  var Iz = (t * Math.pow(b, 3) / 12) + (hw * Math.pow(w, 3) / 12);
  var Jx = (1 / 3) * (b * Math.pow(t, 3) + hw * Math.pow(w, 3));
  var Asy = 1.2 * (b * t);
  var Asz = 1.2 * (w * hw);
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionT.prototype.toString = function () { return "Seccion T d=" + this.d.toFixed(3) + " b=" + this.b.toFixed(3); };
SeccionT.prototype.getPuntos = function (ang) {
  return [_poligonoRect(this.b, this.d, ang || 0)];
};
SeccionT.prototype.getAcotamiento = function (ang) {
  var pts = this.getPuntos(ang)[0];
  var xs = pts.map(function (p) { return p.x; });
  var ys = pts.map(function (p) { return p.y; });
  return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
};

function SeccionGeneral(props) {
  props = props || {};
  this.Ax = (typeof props.Ax === "number") ? props.Ax : 0;
  this.Asy = (typeof props.Asy === "number") ? props.Asy : 0;
  this.Asz = (typeof props.Asz === "number") ? props.Asz : 0;
  this.Jx = (typeof props.Jx === "number") ? props.Jx : 0;
  this.Iy = (typeof props.Iy === "number") ? props.Iy : 0;
  this.Iz = (typeof props.Iz === "number") ? props.Iz : 0;
  this.nombre = props.nombre || "Seccion general";
}
SeccionGeneral.prototype.getPropiedades = function () {
  return { Ax: this.Ax, Asy: this.Asy, Asz: this.Asz, Jx: this.Jx, Iy: this.Iy, Iz: this.Iz };
};
SeccionGeneral.prototype.toString = function () { return this.nombre; };
SeccionGeneral.prototype.getPuntos = function (ang) { return []; };
SeccionGeneral.prototype.getAcotamiento = function (ang) { return null; };

function SeccionTuboCuadrado(b, t) {
  this.b = b; this.t = t;
}
SeccionTuboCuadrado.prototype.getPropiedades = function () {
  var b = this.b, t = this.t;
  var Ax = b * b - Math.pow(b - 2 * t, 2);
  var ratio = t / b;
  var Asy = Ax / (2.39573 - 0.25009 * ratio - 7.89675 * ratio * ratio);
  var Asz = Asy;
  var Jx = Math.pow(b - t, 3) * t;
  var Iy = (Math.pow(b, 4) - Math.pow(b - 2 * t, 4)) / 12;
  var Iz = Iy;
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionTuboCuadrado.prototype.toString = function () { return "Tubo cuadrado " + this.b.toFixed(3) + "x" + this.t.toFixed(3); };
SeccionTuboCuadrado.prototype.getPuntos = function (ang) {
  function sq(s) {
    var h = s / 2;
    return [_rotarPunto({ x: -h, y: -h }, ang || 0), _rotarPunto({ x: h, y: -h }, ang || 0), _rotarPunto({ x: h, y: h }, ang || 0), _rotarPunto({ x: -h, y: h }, ang || 0)];
  }
  return [sq(this.b), sq(this.b - 2 * this.t)];
};

function SeccionTuboRectangular(a, b, t) {
  this.a = a; this.b = b; this.t = t;
}
SeccionTuboRectangular.prototype.getPropiedades = function () {
  var a = this.a, b = this.b, t = this.t;
  var Ax = a * b - (a - 2 * t) * (b - 2 * t);
  var Asy, Asz;
  if (a > b) {
    Asy = Ax / (0.93498 - 1.28084 * (t / b) + 1.36441 * (b / a) + 0.00295 * Math.pow(a / b, 2) + 0.25797 * (t * a / (b * b)));
    Asz = Ax / (1.63544 - 8.34935 * (t / b) + 0.60125 * (a / b) + 0.41403 * Math.pow(a / b, 2) + 4.95373 * (t * a / (b * b)));
  } else {
    Asy = Ax / (1.63544 - 8.34935 * (t / a) + 0.60125 * (b / a) + 0.41403 * Math.pow(b / a, 2) + 4.95373 * (t * b / (a * a)));
    Asz = Ax / (0.93498 - 1.28084 * (t / a) + 1.36441 * (a / b) + 0.00295 * Math.pow(b / a, 2) + 0.25797 * (t * b / (a * a)));
  }
  var Jx = 2 * t * Math.pow(a - t, 2) * Math.pow(b - t, 2) / (a + b - 2 * t);
  var Iy = (a * Math.pow(b, 3) - (a - 2 * t) * Math.pow(b - 2 * t, 3)) / 12;
  var Iz = (Math.pow(a, 3) * b - Math.pow(a - 2 * t, 3) * (b - 2 * t)) / 12;
  return { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz };
};
SeccionTuboRectangular.prototype.toString = function () { return "Tubo rectangular " + this.a.toFixed(3) + "x" + this.b.toFixed(3) + " t=" + this.t.toFixed(3); };
SeccionTuboRectangular.prototype.getPuntos = function (ang) {
  function rect(w, h) {
    var hw = w / 2, hh = h / 2;
    return [_rotarPunto({ x: -hw, y: -hh }, ang || 0), _rotarPunto({ x: hw, y: -hh }, ang || 0), _rotarPunto({ x: hw, y: hh }, ang || 0), _rotarPunto({ x: -hw, y: hh }, ang || 0)];
  }
  return [rect(this.a, this.b), rect(this.a - 2 * this.t, this.b - 2 * this.t)];
};

function _errorProps(p, props) {
  return Math.pow((p.Ax - props.Ax) / Math.max(1, props.Ax), 2) +
         Math.pow((p.Asy - props.Asy) / Math.max(1, props.Asy), 2) +
         Math.pow((p.Asz - props.Asz) / Math.max(1, props.Asz), 2) +
         Math.pow((p.Jx - props.Jx) / Math.max(1, props.Jx), 2) +
         Math.pow((p.Iy - props.Iy) / Math.max(1, props.Iy), 2) +
         Math.pow((p.Iz - props.Iz) / Math.max(1, props.Iz), 2);
}

function _numericSolve(makeSection, props, tol, iters) {
  var scale = Math.sqrt(Math.max(props.Ax, 1));
  var best = null, bestErr = Infinity;
  for (var it = 0; it < iters; it++) {
    var sec = makeSection(scale);
    if (!sec) continue;
    var p = sec.getPropiedades();
    var err = _errorProps(p, props);
    if (err < bestErr) { bestErr = err; best = sec; }
  }
  if (best && bestErr < (tol * tol * 6)) return best;
  return null;
}

SeccionRectangular.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  if (Iy > 0 && Iz > 0 && Ax > 0) {
    var ratio = Iy / Iz;
    var b = Math.sqrt(Ax / Math.sqrt(ratio));
    var h = b * Math.sqrt(ratio);
    var sec = new SeccionRectangular(b, h);
    var p = sec.getPropiedades();
    if (Math.abs(p.Ax - Ax) < tol * Math.max(1, Ax) &&
        Math.abs(p.Iy - Iy) < tol * Math.max(1, Iy) &&
        Math.abs(p.Iz - Iz) < tol * Math.max(1, Iz) &&
        Math.abs(p.Jx - Jx) < tol * Math.max(1, Jx)) {
      return sec;
    }
  }
  return null;
};

SeccionCircular.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  if (Iy > 0 && (Math.abs(Iy - Iz) / Math.max(Math.abs(Iy), Math.abs(Iz), 1e-12)) < 1e-9) {
    var r = Math.pow(4 * Iy / Math.PI, 0.25);
    var sec = new SeccionCircular(r);
    var p = sec.getPropiedades();
    if (Math.abs(p.Ax - Ax) < tol * Math.max(1, Ax) &&
        Math.abs(p.Jx - Jx) < tol * Math.max(1, Jx)) {
      return sec;
    }
  }
  return null;
};

SeccionTuboCircular.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  if (Ax > 0 && Iy > 0 && (Math.abs(Iy - Iz) / Math.max(Math.abs(Iy), Math.abs(Iz), 1e-12)) < 1e-9) {
    var sum = 4 * Iy / Ax;
    var diff = Ax / Math.PI;
    var a = (sum + diff) / 2;
    var c = (sum - diff) / 2;
    if (a > 0 && c >= 0) {
      var Ro = Math.sqrt(a), Ri = Math.sqrt(c);
      var sec = new SeccionTuboCircular(Ro, Ri);
      var p = sec.getPropiedades();
      if (Math.abs(p.Ax - Ax) < tol * Math.max(1, Ax) &&

          Math.abs(p.Iy - Iy) < tol * Math.max(1, Iy) &&
          Math.abs(p.Jx - Jx) < tol * Math.max(1, Jx)) {
        return sec;
      }
    }
  }
  return null;
};

SeccionCuadrada.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  var secR = SeccionRectangular.fromProperties(Ax, Asy, Asz, Jx, Iy, Iz, tol);
  if (secR && Math.abs(secR.b - secR.h) < tol * Math.max(1, secR.b)) {
    return new SeccionCuadrada(secR.b);
  }
  return null;
};

SeccionI.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  var K = (2 * Asy / 1.64 + Asz - Ax) / 2;
  if (K <= 0) return null;
  function props(t) {
    if (t <= 0) return null;
    var w = K / t;
    if (w <= 0) return null;
    var b = Asy / (1.64 * t);
    var d = Asz / w;
    if (!(b > 0) || !(d > 0) || t * 2 >= d || w >= b) return null;
    var sec = new SeccionI(d, b, t, w);
    return sec.getPropiedades();
  }
  function err(t) {
    var p = props(t);
    if (!p) return Infinity;
    return Math.pow((p.Ax - Ax) / Math.max(1, Ax), 2) +
           Math.pow((p.Iy - Iy) / Math.max(1, Iy), 2) +
           Math.pow((p.Iz - Iz) / Math.max(1, Iz), 2) +
           Math.pow((p.Jx - Jx) / Math.max(1, Jx), 2);
  }
  // Ternary search over t
  var lo = 1e-6, hi = Math.max(1, Asy);
  for (var it = 0; it < 200; it++) {
    var m1 = lo + (hi - lo) / 3;
    var m2 = hi - (hi - lo) / 3;
    if (err(m1) < err(m2)) hi = m2; else lo = m1;
  }
  var tbest = (lo + hi) / 2;
  var pbest = props(tbest);
  if (!pbest) return null;
  var secBest = new SeccionI(pbest.Iy > 0 ? (Asz / (K / tbest)) : 0, Asy / (1.64 * tbest), tbest, K / tbest);
  // reconstruct params
  var wbest = K / tbest;
  var bbest = Asy / (1.64 * tbest);
  var dbest = Asz / wbest;
  var sec = new SeccionI(dbest, bbest, tbest, wbest);
  var pp = sec.getPropiedades();
  if (Math.abs(pp.Ax - Ax) < tol * 10 * Math.max(1, Ax) &&
      Math.abs(pp.Iy - Iy) < tol * 10 * Math.max(1, Iy) &&
      Math.abs(pp.Iz - Iz) < tol * 10 * Math.max(1, Iz) &&
      Math.abs(pp.Jx - Jx) < tol * 10 * Math.max(1, Jx)) {
    return sec;
  }
  return null;
};

SeccionT.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  function make(scale) {
    var d = scale * (0.5 + Math.random() * 4);
    var b = scale * (0.5 + Math.random() * 4);
    var t = scale * (0.01 + Math.random() * 0.2);
    var w = scale * (0.05 + Math.random() * 0.3);
    if (t >= d) return null;
    return new SeccionT(d, b, t, w);
  }
  var sec = _numericSolve(make, { Ax: Ax, Asy: Asy, Asz: Asz, Jx: Jx, Iy: Iy, Iz: Iz }, tol, 500);
  if (sec) {
    var p = sec.getPropiedades();
    if (Math.abs(p.Ax - Ax) < tol * 10 * Math.max(1, Ax) &&
        Math.abs(p.Iy - Iy) < tol * 10 * Math.max(1, Iy) &&
        Math.abs(p.Iz - Iz) < tol * 10 * Math.max(1, Iz)) {
      return sec;
    }
  }
  return null;
};

SeccionTuboCuadrado.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = tol || 1e-6;
  // no analytic; skip numeric for now
  return null;
};
SeccionTuboRectangular.fromProperties = function (Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  return null;
};

function reconstruirSeccion(Ax, Asy, Asz, Jx, Iy, Iz, tol) {
  tol = (typeof tol === "number") ? tol : 1e-3;
  var sim = Math.abs(Iy - Iz) <= tol * Math.max(1, Math.abs(Iy), Math.abs(Iz));
  var rAs = Math.max(Asy, Asz) / Math.max(1e-9, Math.min(Asy, Asz));
  // Exactas primero
  var exactas = [SeccionCircular, SeccionCuadrada, SeccionRectangular];
  for (var i = 0; i < exactas.length; i++) {
    if (typeof exactas[i].fromProperties === "function") {
      var sec = exactas[i].fromProperties(Ax, Asy, Asz, Jx, Iy, Iz, tol);
      if (sec) return sec;
    }
  }
  // Numericas con pre-filtros
  // Tubo circular: simetrico y Jx/Iy ~ 2
  if (sim && Math.abs(Jx / Math.max(1, Iy) - 2) < 1e-2) {
    var secTC = SeccionTuboCircular.fromProperties(Ax, Asy, Asz, Jx, Iy, Iz, tol);
    if (secTC) return secTC;
  }
  // Tubo cuadrado: simetrico
  if (sim) {
    // no fromProperties implemented; skip
  }
  // I: no simetrico, rAs <= 2
  if (!sim && rAs <= 2) {
    var secI = SeccionI.fromProperties(Ax, Asy, Asz, Jx, Iy, Iz, tol);
    if (secI) return secI;
  }
  // Tubo rectangular: no simetrico, rAs >= 2
  if (!sim && rAs >= 2) {
    // no fromProperties implemented; skip
  }
  // T: no simetrico (skip for now)
  return false;
}

if (typeof window !== "undefined") {
  window.SeccionRectangular = SeccionRectangular;
  window.SeccionCuadrada = SeccionCuadrada;
  window.SeccionCircular = SeccionCircular;
  window.SeccionTuboCircular = SeccionTuboCircular;
  window.SeccionTuboCuadrado = SeccionTuboCuadrado;
  window.SeccionTuboRectangular = SeccionTuboRectangular;
  window.SeccionI = SeccionI;
  window.SeccionT = SeccionT;
  window.SeccionGeneral = SeccionGeneral;
  window.reconstruirSeccion = reconstruirSeccion;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { SeccionRectangular: SeccionRectangular, SeccionCuadrada: SeccionCuadrada, SeccionCircular: SeccionCircular, SeccionTuboCircular: SeccionTuboCircular, SeccionTuboCuadrado: SeccionTuboCuadrado, SeccionTuboRectangular: SeccionTuboRectangular, SeccionI: SeccionI, SeccionT: SeccionT, SeccionGeneral: SeccionGeneral, reconstruirSeccion: reconstruirSeccion };
}