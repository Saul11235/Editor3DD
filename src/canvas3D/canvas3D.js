// Clase Canvas3D para vistas dinamicas 3D.

function _aPunto(p) {
  if (Array.isArray(p)) return { x: _numero(p[0]), y: _numero(p[1]), z: _numero(p[2]) };
  if (p && typeof p === "object") return { x: _numero(p.x), y: _numero(p.y), z: _numero(p.z) };
  return { x: 0, y: 0, z: 0 };
}

function Canvas3D(container, opciones) {
  opciones = opciones || {};
  this.container = container;
  this.ancho = opciones.ancho || opciones.width || 320;
  this.alto = opciones.alto || opciones.height || 240;
  this.vista = opciones.vista || "ortogonal";
  this.distancia = (typeof opciones.distancia === "number") ? opciones.distancia : 5;
  this.limiteEtiquetas = (typeof opciones.limiteEtiquetas === "number") ? opciones.limiteEtiquetas : 50;
  this.tema = opciones.tema || "oscuro";
  this.zoom = 1;
  this.panX = 0;
  this.panY = 0;
  // Vista isometrica por defecto: desde arriba, viendo X, Y, Z positivos.
  // Isometrica desde el octante positivo (X+, Y+, Z+): camara en (-,-,-).
  this.theta = (typeof opciones.theta === "number") ? opciones.theta : Math.PI / 4;
  this.phi = (typeof opciones.phi === "number") ? opciones.phi : Math.acos(1 / Math.sqrt(3));
  this.roll = (typeof opciones.roll === "number") ? opciones.roll : 0;
  if (typeof opciones.roll !== "number") this._actualizarRoll();
  this.radio = (typeof opciones.radio === "number") ? opciones.radio : 5;
  this.camara = opciones.camara || this._calcularCamara();
  this.rotando = false;
  this.paneando = false;
  this.modoPan = false;
  this.ultimoMouse = null;
  this.bloqueado = false;
  this.rejillaActiva = (opciones.rejillaActiva === false) ? false : true;
  this.capasVisibles = (opciones.capasVisibles && typeof opciones.capasVisibles === "object") ? opciones.capasVisibles : {};
  this.widgetsOcultos = false;
  this._chromeWidgets = [];
  this.barraTextoVisible = true;
  this.barraTextoMensaje = "hola mundo";
  this.barraTextoColor = "";
  this.barraTextoTemporalTimer = null;

  this.wrapper = document.createElement("div");
  this.wrapper.style.position = "relative";
  this.wrapper.style.width = this.ancho + "px";
  this.wrapper.style.height = this.alto + "px";
  this.wrapper.style.overflow = "hidden";

  this.canvas = document.createElement("canvas");
  this.canvas.width = this.ancho;
  this.canvas.height = this.alto;
  this.canvas.tabIndex = 0;
  this.canvas.style.outline = "none";
  this.wrapper.appendChild(this.canvas);

  if (container && typeof container.appendChild === "function") {
    container.appendChild(this.wrapper);
  }

  this.ctx = this.canvas.getContext("2d");
  this.elementos = [];
  this.textos = [];
  this.comandos = {};
  this.atajos = {};
  this.menuContextual = [];
  this.widgets = { topLeft: [], topRight: [], bottomLeft: [], bottomRight: [], left: [], right: [], top: [], bottom: [] };
  this.widgetContainers = {};
  this.animacion = null;
  this._crearContenedoresWidgets();
  // Eventos se vinculan en el setup de cada vista (visor).
  this._bindRedimension();
  this._actualizarRoll();
  this._crearBarraTexto();
  this.limpiar();
}

Canvas3D.prototype._calcularCamara = function () {
  return {
    x: this.radio * Math.sin(this.phi + (this.volteo ? Math.PI : 0)) * Math.cos(this.theta + (this.volteo ? Math.PI : 0)),
    y: this.radio * Math.sin(this.phi + (this.volteo ? Math.PI : 0)) * Math.sin(this.theta + (this.volteo ? Math.PI : 0)),
    z: this.radio * Math.cos(this.phi + (this.volteo ? Math.PI : 0))
  };
};

Canvas3D.prototype._actualizarCamara = function () {
  this.camara = this._calcularCamara();
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("camara3d", { x: this.camara.x, y: this.camara.y, z: this.camara.z, theta: this.theta, phi: this.phi, roll: this.roll, radio: this.radio });
  }
};
Canvas3D.prototype._color = function (clave, defecto) {
  if (typeof getColor === "function") {
    var c = getColor(clave);
    if (c) return c;
  }
  return defecto || "#ffffff";
};

Canvas3D.prototype._crearContenedoresWidgets = function () {
  var posiciones = ["topLeft", "topRight", "bottomLeft", "bottomRight", "left", "right", "top", "bottom"];
  var self = this;
  posiciones.forEach(function (pos) {
    var div = document.createElement("div");
    div.className = "canvas3d-widget-stack canvas3d-widget-" + pos;
    div.style.position = "absolute";
    div.style.display = "flex";
    div.style.flexDirection = "column";
    div.style.gap = "0.25rem";
    div.style.zIndex = "5";
    if (pos === "topLeft") { div.style.top = "0.25rem"; div.style.left = "0.25rem"; }
    if (pos === "topRight") { div.style.top = "0.25rem"; div.style.right = "0.25rem"; }
    if (pos === "bottomLeft") { div.style.bottom = "0.25rem"; div.style.left = "0.25rem"; }
    if (pos === "bottomRight") { div.style.bottom = "0.25rem"; div.style.right = "0.25rem"; }
    if (pos === "top") { div.style.top = "0.25rem"; div.style.left = "50%"; div.style.transform = "translateX(-50%)"; }
    if (pos === "bottom") { div.style.bottom = "0.25rem"; div.style.left = "50%"; div.style.transform = "translateX(-50%)"; }
    if (pos === "left") { div.style.left = "0.25rem"; div.style.top = "50%"; div.style.transform = "translateY(-50%)"; }
    if (pos === "right") { div.style.right = "0.25rem"; div.style.top = "50%"; div.style.transform = "translateY(-50%)"; }
    self.wrapper.appendChild(div);
    self.widgetContainers[pos] = div;
  });
};

Canvas3D.prototype._bindEventos = function () {
  var self = this;
  this.canvas.addEventListener("keydown", function (e) {
    var tecla = (e.key || "").toLowerCase();
    var esFlecha = (tecla === "arrowleft" || tecla === "arrowright" || tecla === "arrowup" || tecla === "arrowdown");
    if (self.bloqueado && !esFlecha) return;
    if (tecla === "+" || tecla === "=") { self.acercar(); e.preventDefault(); return; }
    if (tecla === "-") { self.alejar(); e.preventDefault(); return; }
    if (tecla === "arrowleft") { self.panear(-20, 0); e.preventDefault(); return; }
    if (tecla === "arrowright") { self.panear(20, 0); e.preventDefault(); return; }
    if (tecla === "arrowup") { self.panear(0, -20); e.preventDefault(); return; }
    if (tecla === "arrowdown") { self.panear(0, 20); e.preventDefault(); return; }
    if (tecla === "r") { self.resetearVista(); e.preventDefault(); return; }
    if (Object.prototype.hasOwnProperty.call(self.atajos, tecla)) {
      self.atajos[tecla](e);
      e.preventDefault();
    }
  });
  this.canvas.addEventListener("contextmenu", function (e) {
    if (self.bloqueado) { e.preventDefault(); return; }
    e.preventDefault();
    self._mostrarMenuContextual(e.offsetX, e.offsetY);
  });
  this.canvas.addEventListener("wheel", function (e) {
    e.preventDefault();
    if (e.deltaY < 0) {
      self.acercar();
    } else if (e.deltaY > 0) {
      self.alejar();
    }
  }, { passive: false });
  this.canvas.addEventListener("mousedown", function (e) {
    // Determinar si este canvas es el panel izquierdo 2D (tiene actualizarViewportPlano).
    var esPanel2D = !!self._esPanel2D || !!self.bloqueado;
    // En el panel 2D, el click izquierdo siempre panea (nunca rota).
    if (esPanel2D && e.button === 0) {
      self.canvas.focus();
      self.ultimoMouse = { x: e.offsetX, y: e.offsetY };
      self.paneando = true;
      e.preventDefault();
      return;
    }
    if (self.bloqueado && e.button !== 1) return;
    if (e.button === 0) {
      self.canvas.focus();
      self.ultimoMouse = { x: e.offsetX, y: e.offsetY };
      if (self.modoPan) {
        self.paneando = true;
      } else {
        self.rotando = true;
      }
      e.preventDefault();
    } else if (e.button === 1) {
      // Arrastrar con la rueda del mouse = paneo.
      self.canvas.focus();
      self.ultimoMouse = { x: e.offsetX, y: e.offsetY };
      self.paneando = true;
      e.preventDefault();
    }
  });
  this.canvas.addEventListener("mousemove", function (e) {
    if (!self.ultimoMouse) return;
    if (self.bloqueado && !self.paneando) return;
    var dx = e.offsetX - self.ultimoMouse.x;
    var dy = e.offsetY - self.ultimoMouse.y;
    self.ultimoMouse = { x: e.offsetX, y: e.offsetY };
    if (self.rotando) {
      self.theta += dx * 0.01;
      self.phi += dy * 0.01;
      if (self.phi < 0.1) self.phi = 0.1;
      if (self.phi > Math.PI - 0.1) self.phi = Math.PI - 0.1;
      self._actualizarCamara();
      self.renderizar();
    } else if (self.paneando) {
      self.panear(dx, dy);
    }
  });
  this.canvas.addEventListener("mouseup", function () {
    self.rotando = false;
    self.paneando = false;
    self.ultimoMouse = null;
  });

  // Soporte tactil basico: un dedo = pan/rotacion, dos dedos = zoom.
  var _touchStart = null;
  this.canvas.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) {
      _touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, pan: self.paneando };
      self.ultimoMouse = { x: e.touches[0].offsetX || e.touches[0].clientX, y: e.touches[0].offsetY || e.touches[0].clientY };
      if (self.bloqueado) {
        var esPanel2D = !!self._esPanel2D || !!self.bloqueado;
        if (esPanel2D) self.paneando = true; else self.rotando = false;
      } else {
        self.paneando = true;
      }
    } else if (e.touches.length === 2) {
      self.rotando = false;
      self.paneando = false;
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      self._pinchDist = Math.hypot(dx, dy);
    }
    e.preventDefault();
  }, { passive: false });

  this.canvas.addEventListener("touchmove", function (e) {
    if (e.touches.length === 1 && _touchStart) {
      var t = e.touches[0];
      var dx = (t.offsetX || t.clientX) - self.ultimoMouse.x;
      var dy = (t.offsetY || t.clientY) - self.ultimoMouse.y;
      self.ultimoMouse = { x: (t.offsetX || t.clientX), y: (t.offsetY || t.clientY) };
      if (self.paneando) self.panear(dx, dy);
      else if (self.rotando) { self.theta += dx*0.01; self.phi += dy*0.01; self._actualizarCamara(); self.renderizar(); }
    } else if (e.touches.length === 2 && self._pinchDist) {
      var dx2 = e.touches[0].clientX - e.touches[1].clientX;
      var dy2 = e.touches[0].clientY - e.touches[1].clientY;
      var d = Math.hypot(dx2, dy2);
      var factor = d / self._pinchDist;
      if (factor > 1.05) { self.acercar(factor); self._pinchDist = d; }
      else if (factor < 0.95) { self.alejar(1/factor); self._pinchDist = d; }
    }
    e.preventDefault();
  }, { passive: false });

  this.canvas.addEventListener("touchend", function (e) {
    _touchStart = null;
    self.paneando = false;
    self.rotando = false;
    self._pinchDist = null;
    self.ultimoMouse = null;
  }, { passive: false });

  this.canvas.addEventListener("mouseleave", function () {
    self.rotando = false;
    self.paneando = false;
    self.ultimoMouse = null;
  });

  function touchPos(touch) {
    var rect = self.canvas.getBoundingClientRect();
    return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
  }
  function distanciaTouch(t1, t2) {
    var dx = t1.clientX - t2.clientX;
    var dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  this.canvas.addEventListener("touchstart", function (e) {
    e.preventDefault();
    var tp0, tp1;
    if (e.touches.length === 1) {
      tp0 = touchPos(e.touches[0]);
      self.ultimoMouse = tp0;
      self.canvas.focus();
      if (self.bloqueado) {
        self.paneando = true;
        self.rotando = false;
      } else if (self.modoPan) {
        self.paneando = true;
        self.rotando = false;
      } else {
        self.rotando = true;
        self.paneando = false;
      }
    } else if (e.touches.length === 2) {
      tp0 = touchPos(e.touches[0]);
      tp1 = touchPos(e.touches[1]);
      self.rotando = false;
      self.paneando = false;
      self.ultimoMouse = null;
      var mid = { x: (tp0.x + tp1.x) / 2, y: (tp0.y + tp1.y) / 2 };
      var ang = Math.atan2(tp1.y - tp0.y, tp1.x - tp0.x);
      self._pinch = {
        distancia: distanciaTouch(e.touches[0], e.touches[1]),
        zoom: self.zoom,
        midX: mid.x,
        midY: mid.y,
        angulo: ang,
        roll: self.roll,
        twistPermitido: !self.bloqueado
      };
    }
  }, { passive: false });

  this.canvas.addEventListener("touchmove", function (e) {
    e.preventDefault();
    if (e.touches.length === 1 && self.ultimoMouse) {
      var p = touchPos(e.touches[0]);
      var dx = p.x - self.ultimoMouse.x;
      var dy = p.y - self.ultimoMouse.y;
      self.ultimoMouse = p;
      if (self.bloqueado) {
        if (self.paneando) self.panear(dx, dy);
      } else if (self.rotando) {
        self.theta += dx * 0.01;
        self.phi += dy * 0.01;
        if (self.phi < 0.1) self.phi = 0.1;
        if (self.phi > Math.PI - 0.1) self.phi = Math.PI - 0.1;
        self._actualizarCamara();
        self.renderizar();
      } else if (self.paneando) {
        self.panear(dx, dy);
      }
    } else if (e.touches.length === 2 && self._pinch) {
      var t0 = touchPos(e.touches[0]);
      var t1 = touchPos(e.touches[1]);
      var newMid = { x: (t0.x + t1.x) / 2, y: (t0.y + t1.y) / 2 };
      // Pan por desplazamiento del punto medio
      var pdx = newMid.x - self._pinch.midX;
      var pdy = newMid.y - self._pinch.midY;
      self._pinch.midX = newMid.x;
      self._pinch.midY = newMid.y;
      self.panear(pdx, pdy);
      // Pinch zoom
      var d = distanciaTouch(e.touches[0], e.touches[1]);
      if (self._pinch.distancia > 0) {
        var escala = d / self._pinch.distancia;
        self.zoom = Math.max(0.1, self._pinch.zoom * escala);
        self._pinch.zoom = self.zoom;
        self._pinch.distancia = d;
      }
      // Twist (rotacion en el sentido del vector de vista) -> roll
      if (self._pinch.twistPermitido) {
        var newAng = Math.atan2(t1.y - t0.y, t1.x - t0.x);
        var dang = newAng - self._pinch.angulo;
        // normalizar a [-pi, pi]
        if (dang > Math.PI) dang -= 2*Math.PI;
        if (dang < -Math.PI) dang += 2*Math.PI;
        self._pinch.angulo = newAng;
        self.roll = self._pinch.roll + dang;
        self._pinch.roll = self.roll;
        self._actualizarCamara();
      }
      self.renderizar();
    }
  }, { passive: false });

  this.canvas.addEventListener("touchend", function (e) {
    e.preventDefault();
    if (e.touches.length === 0) {
      self.rotando = false;
      self.paneando = false;
      self.ultimoMouse = null;
      self._pinch = null;
    } else if (e.touches.length === 1) {
      self._pinch = null;
      self.ultimoMouse = touchPos(e.touches[0]);
      if (self.modoPan) {
        self.paneando = true;
      } else {
        self.rotando = true;
      }
    }
  }, { passive: false });

  this.canvas.addEventListener("touchcancel", function () {
    self.rotando = false;
    self.ultimoMouse = null;
    self._pinch = null;
  });
};

Canvas3D.prototype._mostrarMenuContextual = function (x, y) {
  var anterior = this.wrapper.querySelector(".canvas3d-context-menu");
  if (anterior) anterior.remove();
  if (!this.menuContextual.length) return;
  var menu = document.createElement("div");
  menu.className = "canvas3d-context-menu";
  menu.style.position = "absolute";
  menu.style.left = x + "px";
  menu.style.top = y + "px";
  menu.style.background = "#1f2937";
  menu.style.color = "#fff";
  menu.style.border = "1px solid #374151";
  menu.style.borderRadius = "0.35rem";
  menu.style.padding = "0.25rem 0";
  menu.style.zIndex = "10";
  menu.style.minWidth = "8rem";
  var self = this;
  this.menuContextual.forEach(function (item) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = item.etiqueta || item.label || "";
    btn.style.display = "block";
    btn.style.width = "100%";
    btn.style.border = "0";
    btn.style.background = "transparent";
    btn.style.color = "inherit";
    btn.style.padding = "0.35rem 0.75rem";
    btn.style.textAlign = "left";
    btn.style.cursor = "pointer";
    btn.addEventListener("click", function () {
      menu.remove();
      try { item.fn(); } catch (e) { console.error(e); }
    });
    menu.appendChild(btn);
  });
  this.wrapper.appendChild(menu);
  var cerrar = function (ev) {
    if (!menu.contains(ev.target)) {
      menu.remove();
      document.removeEventListener("click", cerrar);
    }
  };
  setTimeout(function () { document.addEventListener("click", cerrar); }, 0);
};

Canvas3D.prototype.registrarComando = function (nombre, fn, descripcion) {
  if (typeof nombre !== "string" || typeof fn !== "function") return false;
  this.comandos[String(nombre).toUpperCase()] = { fn: fn, descripcion: descripcion || "" };
  return true;
};

Canvas3D.prototype.ejecutarComando = function (nombre) {
  var entrada = this.comandos[String(nombre).toUpperCase()];
  if (!entrada || typeof entrada.fn !== "function") return { ok: false, error: "Comando no encontrado: " + nombre };
  try {
    var args = Array.prototype.slice.call(arguments, 1);
    var resultado = entrada.fn.apply(this, args);
    return { ok: true, resultado: resultado };
  } catch (e) {
    return { ok: false, error: (e && e.message) ? e.message : String(e) };
  }
};

Canvas3D.prototype.limpiar = function () {
  this.elementos = [];
  this.textos = [];
  this.renderizar();
};

Canvas3D.prototype.agregarPunto = function (x, y, z, color, tamano, colorKey) {
  this.elementos.push({ tipo: "punto", x: _numero(x), y: _numero(y), z: _numero(z), color: color || null, colorKey: colorKey || "nodo", tamano: tamano || 4, seleccionado: false });
  return this.elementos.length;
};

Canvas3D.prototype.agregarLinea = function (a, b, color, colorKey) {
  this.elementos.push({ tipo: "linea", a: _aPunto(a), b: _aPunto(b), color: color || null, colorKey: colorKey || "elemento" });
  return this.elementos.length;
};

Canvas3D.prototype.agregarPoligono = function (puntos, color, relleno, hatch) {
  var pts = (puntos || []).map(_aPunto);
  this.elementos.push({ tipo: "poligono", puntos: pts, color: color || null, colorKey: "elemento", relleno: (relleno !== false), hatch: !!hatch });
  return this.elementos.length;
};

Canvas3D.prototype.agregarVector = function (origen, direccion, color) {
  this.elementos.push({ tipo: "vector", origen: _aPunto(origen), direccion: _aPunto(direccion), color: color || null, colorKey: "carga" });
  return this.elementos.length;
};

Canvas3D.prototype.agregarTexto = function (x, y, z, texto, inclinacion, color) {
  this.textos.push({ x: _numero(x), y: _numero(y), z: _numero(z), texto: String(texto), inclinacion: _numero(inclinacion, 0), color: color || null, colorKey: "texto", seleccionado: false });
  return true;
};

Canvas3D.prototype.textosVisibles = function () {
  return this.textos.slice(0, this.limiteEtiquetas);
};

Canvas3D.prototype.establecerVista = function (modo) {
  var m = String(modo || "").toLowerCase();
  if (m === "ortogonal" || m === "ortho" || m === "ortografica") m = "ortogonal";
  if (m === "perspectiva" || m === "conico" || m === "conica" || m === "perspective") m = "perspectiva";
  if (m === "ortogonal" || m === "perspectiva") {
    this.vista = m;
    this.renderizar();
    return true;
  }
  return false;
};

Canvas3D.prototype._orientarVista = function (objetivo) {
  // objetivo: array de {eje:"x"|"y"|"z", dx, dy} donde (dx,dy) es la direccion
  // deseada en pantalla (1,0=derecha, 0,1=arriba, -1,0=izquierda, 0,-1=abajo).
  // Prueba combinaciones de roll (0,90,180,270) y volteo (on/off) y elige la
  // que maximiza la coincidencia con el objetivo.
  var mejor = { roll: this.roll, volteo: this.volteo, score: -Infinity };
  var rolls = [0, Math.PI/2, Math.PI, 3*Math.PI/2];
  var volteos = [false, true];
  for (var vi = 0; vi < volteos.length; vi++) {
    for (var ri = 0; ri < rolls.length; ri++) {
      var th = this.theta + (volteos[vi] ? Math.PI : 0);
      var ph = this.phi + (volteos[vi] ? Math.PI : 0);
      var rl = rolls[ri];
      var cosT=Math.cos(th), sinT=Math.sin(th);
      var cosP=Math.cos(ph), sinP=Math.sin(ph);
      var cr=Math.cos(rl), sr=Math.sin(rl);
      function proj(wx,wy,wz) {
        var x1=wx*cosT+wy*sinT, y1=-wx*sinT+wy*cosT, z1=wz;
        var x2=x1*cosP - z1*sinP, y2=y1;
        var rx=x2*cr - y2*sr, ry=x2*sr + y2*cr;
        if (this && this._flipHorizontal) rx=-rx;
        if (this && this._flipVertical) ry=-ry;
        return { x: rx, y: -ry };
      }
      var score = 0;
      for (var k = 0; k < objetivo.length; k++) {
        var o = objetivo[k];
        var w = (o.eje === "x") ? [1,0,0] : (o.eje === "y") ? [0,1,0] : [0,0,1];
        var p = proj(w[0],w[1],w[2]);
        var len = Math.hypot(p.x,p.y) || 1;
        score += (p.x/len)*o.dx + (p.y/len)*o.dy;
      }
      if (score > mejor.score) {
        mejor = { roll: rl, volteo: volteos[vi], score: score };
      }
    }
  }
  this.roll = mejor.roll;
  this.volteo = mejor.volteo;
};

Canvas3D.prototype.obtenerAngulosEjes = function (theta, phi, roll, volteo, flipH, flipV) {
  // Devuelve [angX, angY, angZ]. Si un eje es perpendicular al plano de proyeccion
  // (longitud proyectada ~0), devuelve "" para ese eje.
  var th = theta + (volteo ? Math.PI : 0);
  var ph = phi + (volteo ? Math.PI : 0);
  var cosT=Math.cos(th), sinT=Math.sin(th);
  var cosP=Math.cos(ph), sinP=Math.sin(ph);
  var cr=Math.cos(roll), sr=Math.sin(roll);
  var res = [];
  var vecs = [[1,0,0],[0,1,0],[0,0,1]];
  for (var i = 0; i < 3; i++) {
    var wx=vecs[i][0], wy=vecs[i][1], wz=vecs[i][2];
    var x1=wx*cosT+wy*sinT, y1=-wx*sinT+wy*cosT, z1=wz;
    var x2=x1*cosP - z1*sinP, y2=y1;
    var rx=x2*cr - y2*sr, ry=x2*sr + y2*cr;
    if (flipH) rx = -rx;
    if (flipV) ry = -ry;
    var screenX = rx, screenY = ry;
    var L = Math.hypot(screenX, screenY);
    if (L < 1e-6) res.push("");
    else res.push(Math.atan2(screenY, screenX)); // radianes, 0=derecha, +pi/2=arriba
  }
  return res;
};

Canvas3D.prototype.consultarAngulosEjes = function () {
  return this.obtenerAngulosEjes(this.theta, this.phi, this.roll, this.volteo, this._flipHorizontal, this._flipVertical);
};

Canvas3D.prototype.calcularOrientacionPlano = function (normal) {
  var nx = normal.x, ny = normal.y, nz = normal.z;
  var len = Math.sqrt(nx*nx+ny*ny+nz*nz) || 1;
  nx/=len; ny/=len; nz/=len;
  var esX = (Math.abs(nx) > 0.9 && Math.abs(ny) < 1e-9 && Math.abs(nz) < 1e-9);
  var esY = (Math.abs(ny) > 0.9 && Math.abs(nx) < 1e-9 && Math.abs(nz) < 1e-9);
  var esZ = (Math.abs(nz) > 0.9 && Math.abs(nx) < 1e-9 && Math.abs(ny) < 1e-9);

  this.theta = Math.atan2(ny, nx);
  this.phi = Math.acos(Math.max(-1, Math.min(1, nz)));
  this.volteo = (nx < -0.9) || (ny < -0.9) || (nz < -0.9);

  // Objetivo: que eje queda arriba y cual a la derecha.
  // Z es dominante sobre Y: cuando ambos presentes, Z arriba y el otro a la derecha.
  var upTarget, rightTarget;
  if (esX) { upTarget = "z"; rightTarget = "y"; }
  else if (esY) { upTarget = "z"; rightTarget = "x"; }
  else if (esZ) { upTarget = "y"; rightTarget = "x"; }
  else { upTarget = "z"; rightTarget = "x"; } // inclinado

  var axisIdx = { x: 0, y: 1, z: 2 };
  var upIdx = axisIdx[upTarget];
  var rightIdx = axisIdx[rightTarget];
  var UP = Math.PI / 2;   // arriba
  var RIGHT = 0;           // derecha

  // Buscar la mejor combinacion de roll (0/90/180/270) y volteo (on/off) y flips.
  var mejor = null;
  var rolls = [0, Math.PI/2, Math.PI, 3*Math.PI/2];
  var volteos = [false, true];
  var flipsH = [false, true];
  var flipsV = [false, true];
  for (var vi = 0; vi < volteos.length; vi++)
  for (var ri = 0; ri < rolls.length; ri++)
  for (var fi = 0; fi < flipsH.length; fi++)
  for (var fv = 0; fv < flipsV.length; fv++) {
    var ang = this.obtenerAngulosEjes(this.theta, this.phi, rolls[ri], volteos[vi], flipsH[fi], flipsV[fv]);
    var upAng = ang[upIdx];
    var rightAng = ang[rightIdx];
    if (upAng === "" || rightAng === "") continue;
    // error angular: distancia al objetivo (arriba=pi/2, derecha=0)
    function angErr(a, target) {
      var d = a - target;
      while (d > Math.PI) d -= 2*Math.PI;
      while (d < -Math.PI) d += 2*Math.PI;
      return Math.abs(d);
    }
    var err = angErr(upAng, UP) + angErr(rightAng, RIGHT);
    if (!mejor || err < mejor.err) {
      mejor = { roll: rolls[ri], volteo: volteos[vi], flipH: flipsH[fi], flipV: flipsV[fv], err: err, angs: ang };
    }
  }
  if (mejor) {
    this.roll = mejor.roll;
    this.volteo = mejor.volteo;
    this._flipHorizontal = mejor.flipH;
    this._flipVertical = mejor.flipV;
    this._orientacionPlano = { upAxis: upTarget, rightAxis: rightTarget, theta: this.theta, phi: this.phi, roll: this.roll, flipH: this._flipHorizontal, flipV: this._flipVertical, volteo: this.volteo, angs: mejor.angs };
  } else {
    this.roll = 0;
  }
};

Canvas3D.prototype.establecerCamaraPlano = function (normal, centro) {
  var n = { x: normal.x, y: normal.y, z: normal.z };
  var len = Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z) || 1;
  n = { x: n.x / len, y: n.y / len, z: n.z / len };
  var dist = (typeof this.radio === "number" && this.radio > 0) ? this.radio : 5;
  var camPos = {
    x: centro.x + n.x * dist,
    y: centro.y + n.y * dist,
    z: centro.z + n.z * dist
  };
  var dx = camPos.x - centro.x;
  var dy = camPos.y - centro.y;
  var dz = camPos.z - centro.z;
  this.theta = Math.atan2(dy, dx);
  var h = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  this.phi = Math.acos(Math.max(-1, Math.min(1, dz / h)));
  this.vista = "ortogonal";
  // Volteo: se activa cuando el normal apunta en sentido negativo del eje dominante.
  this.volteo = (normal.x < -0.9) || (normal.y < -0.9) || (normal.z < -0.9);
  // Algoritmo robusto: calcula roll + flips para orientar los ejes segun el plano.
  this.calcularOrientacionPlano(normal);
  this._actualizarCamara();
  this.renderizar();
};
Canvas3D.prototype.establecerProyeccion = function (tipo) {
  var t = String(tipo || "").toLowerCase();
  if (t === "ortogonal" || t === "ortho" || t === "ortografica") {
    this.vista = "ortogonal";
  } else if (t === "perspectiva" || t === "conico" || t === "conica" || t === "perspective") {
    this.vista = "perspectiva";
  } else {
    // toggle
    this.vista = this.vista === "ortogonal" ? "perspectiva" : "ortogonal";
  }
  this._actualizarCamara();
  this.renderizar();
  return this.vista;
};

Canvas3D.prototype.establecerVistaArriba = function () {
  this._posicionarCamara(0, 1, 0);
};

Canvas3D.prototype.establecerVistaAbajo = function () {
  this._posicionarCamara(0, -1, 0);
};

Canvas3D.prototype.establecerVistaIzq = function () {
  this._posicionarCamara(-1, 0, 0);
};

Canvas3D.prototype.establecerVistaDerecha = function () {
  this._posicionarCamara(1, 0, 0);
};

Canvas3D.prototype.establecerVistaSuperior = function () {
  this._posicionarCamara(0, 0, 1);
};

Canvas3D.prototype.establecerVistaInferior = function () {
  this._posicionarCamara(0, 0, -1);
};

Canvas3D.prototype.establecerVistaIsometrica = function () {
  var dist = (typeof this.radio === "number" && this.radio > 0) ? this.radio : 5;
  var theta = Math.PI / 4;
  var phi = Math.acos(1 / Math.sqrt(3));
  this.vista = "perspectiva";
  this.theta = theta;
  this.phi = phi;
  this.roll = 0;
  this._flipHorizontal = false;
  this._flipVertical = false;
  this.volteo = false;
  this.camara = {
    x: dist * Math.sin(phi) * Math.cos(theta),
    y: dist * Math.sin(phi) * Math.sin(theta),
    z: dist * Math.cos(phi)
  };
  this._actualizarRoll();
  this._actualizarCamara();
  this.renderizar();
};

Canvas3D.prototype._actualizarRoll = function () {
  // Calcula un roll determinista para que, preferentemente, Z apunte hacia
  // arriba en pantalla y (cuando Z es la direccion de vista) Y apunte a la
  // derecha. Se calcula con la rotacion sin roll.
  var theta = this.theta, phi = this.phi;
  function rot(px, py, pz) {
    var cosT = Math.cos(theta), sinT = Math.sin(theta);
    var cosP = Math.cos(phi), sinP = Math.sin(phi);
    var x1 = px * cosT + py * sinT;
    var y1 = -px * sinT + py * cosT;
    var z1 = pz;
    var x2 = x1 * cosP - z1 * sinP;
    var y2 = y1;
    return { x: x2, y: y2, z: x1 * sinP + z1 * cosP };
  }
  var zc = rot(0, 0, 1);
  var yc = rot(0, 1, 0);
  var zlen = Math.hypot(zc.x, zc.y);
  var gamma = 0;
  if (zlen > 0.5) {
    // Z en el plano de vista: orientar Z hacia arriba.
    // Evalua la posicion de Z proyectado para decidir roll de 90/180/270.
    gamma = Math.atan2(zc.x, zc.y);
  } else {
    // Z es la direccion de vista: orientar Y hacia la derecha.
    var ylen = Math.hypot(yc.x, yc.y);
    if (ylen > 1e-9) gamma = -Math.atan2(yc.y, yc.x);
  }
  // Cuantiza a multiplos de 90 grados para evitar rolls arbitrarios.
  var paso = Math.PI / 2;
  this.roll = Math.round(gamma / paso) * paso;
};

Canvas3D.prototype._posicionarCamara = function (dx, dy, dz) {
  var dist = (typeof this.radio === "number" && this.radio > 0) ? this.radio : 5;
  var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  this.vista = "ortogonal";
  this.theta = Math.atan2(dy, dx);
  this.phi = Math.acos(Math.max(-1, Math.min(1, dz / len)));
  this.camara = {
    x: dx / len * dist,
    y: dy / len * dist,
    z: dz / len * dist
  };
  this.roll = 0;
  this._flipHorizontal = false;
  this._flipVertical = false;
  this.volteo = false;
  this._actualizarRoll();
  this._actualizarCamara();
  this.renderizar();
};

Canvas3D.prototype.acercar = function (factor) {
  factor = (typeof factor === "number" && factor > 1) ? factor : 1.2;
  this.zoom *= factor;
  if (this.zoom < 0.1) this.zoom = 0.1;
  this.renderizar();
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" && Kernel.vars("Modo2D")) {
    var cvs = (typeof window !== "undefined" && window.__visorCanvases) ? window.__visorCanvases : null;
    if (cvs && this === cvs.v2 && this._visorCtx && typeof this._visorCtx.actualizarViewportPlano === "function") {
      var self = this;
      if (!this._zoomUpdateScheduled) {
        this._zoomUpdateScheduled = true;
        var raf = (typeof requestAnimationFrame === "function") ? requestAnimationFrame : function (cb) { setTimeout(cb, 16); };
        raf(function () {
          self._zoomUpdateScheduled = false;
          try {
            self._visorCtx.actualizarViewportPlano(self);
            if (typeof self._visorCtx.redibujarVisor === "function") self._visorCtx.redibujarVisor();
          } catch (e) {}
        });
      }
    }
  }
  return this.zoom;
};

Canvas3D.prototype.alejar = function (factor) {
  factor = (typeof factor === "number" && factor > 1) ? factor : 1.2;
  this.zoom /= factor;
  if (this.zoom < 0.1) this.zoom = 0.1;
  this.renderizar();
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function" && Kernel.vars("Modo2D")) {
    var cvs = (typeof window !== "undefined" && window.__visorCanvases) ? window.__visorCanvases : null;
    if (cvs && this === cvs.v2 && this._visorCtx && typeof this._visorCtx.actualizarViewportPlano === "function") {
      var self = this;
      if (!this._zoomUpdateScheduled) {
        this._zoomUpdateScheduled = true;
        var raf = (typeof requestAnimationFrame === "function") ? requestAnimationFrame : function (cb) { setTimeout(cb, 16); };
        raf(function () {
          self._zoomUpdateScheduled = false;
          try {
            self._visorCtx.actualizarViewportPlano(self);
            if (typeof self._visorCtx.redibujarVisor === "function") self._visorCtx.redibujarVisor();
          } catch (e) {}
        });
      }
    }
  }
  return this.zoom;
};

Canvas3D.prototype.panear = function (dx, dy) {
  this.panX += (typeof dx === "number") ? dx : 0;
  this.panY += (typeof dy === "number") ? dy : 0;
  this.renderizar();
  // En modo 2D, actualizar P1-P4 y redibujar el panel derecho sincronicamente.
  if (this._visorCtx && typeof this._visorCtx.actualizarViewportPlano === "function") {
    try { this._visorCtx.actualizarViewportPlano(this); } catch (e) {}
    try { if (typeof this._visorCtx.redibujarVisor === "function") this._visorCtx.redibujarVisor(); } catch (e) {}
  }
  return { x: this.panX, y: this.panY };
};

Canvas3D.prototype.resetearVista = function () {
  this.zoom = 1;
  this.panX = 0;
  this.panY = 0;
  this.renderizar();
  if (this._visorCtx && typeof this._visorCtx.actualizarViewportPlano === "function") {
    try { this._visorCtx.actualizarViewportPlano(this); } catch (e) {}
    try { if (typeof this._visorCtx.redibujarVisor === "function") this._visorCtx.redibujarVisor(); } catch (e) {}
  }
  return true;
};

Canvas3D.prototype._proyectar = function (p) {
  var x = p.x, y = p.y, z = p.z;
  // Rotacion estandar (esferica): Rz(-theta) y luego Ry(-phi), consistente
  // con _posicionarCamara (theta=atan2(dy,dx), phi=acos(dz/len)).
  var _th = this.theta + (this.volteo ? Math.PI : 0);
  var _ph = this.phi + (this.volteo ? Math.PI : 0);
  var cosT = Math.cos(_th), sinT = Math.sin(_th);
  var cosP = Math.cos(_ph), sinP = Math.sin(_ph);
  var x1 = x * cosT + y * sinT;
  var y1 = -x * sinT + y * cosT;
  var z1 = z;
  var x2 = x1 * cosP - z1 * sinP;
  var y2 = y1;
  var z2 = x1 * sinP + z1 * cosP;
  // Aplicar roll (rotacion alrededor del eje de profundidad).
  var cr = Math.cos(this.roll), sr = Math.sin(this.roll);
  var rx = x2 * cr - y2 * sr;
  var ry = x2 * sr + y2 * cr;
  if (this._flipHorizontal) rx = -rx;
  if (this._flipVertical) ry = -ry;
  x = rx; y = ry; z = z2;

  if (this.vista === "perspectiva") {
    // Distancia de camara valida (evita denominadores <= 0 o no finitos).
    var d = (typeof this.distancia === "number" && isFinite(this.distancia) && this.distancia > 0) ? this.distancia : 5;
    // El punto nunca debe alcanzar el plano de la camara: acotar d + z.
    var denom = d + z;
    var minDenom = Math.max(d * 0.1, 1e-6);
    if (!isFinite(denom) || denom < minDenom) denom = minDenom;
    var f = d / denom;
    var px = x * f, py = y * f;
    if (!isFinite(px) || !isFinite(py)) return { x: 0, y: 0 };
    return { x: px, y: py };
  }
  // Ortagrafica: proyectar eliminando la profundidad (z).
  if (!isFinite(x) || !isFinite(y)) return { x: 0, y: 0 };
  return { x: x, y: y };
};

Canvas3D.prototype._desplazamientoActual = function (id) {
  if (!this.animacion || !this.animacion.activo) return { x: 0, y: 0, z: 0 };
  var t = (Date.now() - this.animacion.inicio) / this.animacion.duracion;
  if (t > 1) t = 1;
  var d = this.animacion.desplazamientos || {};
  var v = d[id];
  if (!v) return { x: 0, y: 0, z: 0 };
  return { x: v.x * t, y: v.y * t, z: v.z * t };
};

Canvas3D.prototype._puntosElemento = function (el) {
  if (el.tipo === "punto") return [{ x: el.x, y: el.y, z: el.z }];
  if (el.tipo === "linea") return [el.a, el.b];
  if (el.tipo === "poligono") return el.puntos || [];
  if (el.tipo === "vector") return [el.origen, { x: el.origen.x + el.direccion.x, y: el.origen.y + el.direccion.y, z: el.origen.z + el.direccion.z }];
  return [];
};

Canvas3D.prototype.animar = function (desplazamientos, duracion) {
  this.animacion = { activo: true, inicio: Date.now(), duracion: duracion || 1000, desplazamientos: desplazamientos || {} };
  var self = this;
  var step = function () {
    if (!self.animacion || !self.animacion.activo) return;
    var t = (Date.now() - self.animacion.inicio) / self.animacion.duracion;
    if (t >= 1) {
      self.animacion.activo = false;
      self.animacion = null;
      self.renderizar();
      return;
    }
    self.renderizar();
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(step);
    } else {
      setTimeout(step, 16);
    }
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(step);
  } else {
    setTimeout(step, 16);
  }
};

Canvas3D.prototype.redimensionar = function () {
  if (!this.container || !this.canvas) return;
  var w = this.container.clientWidth;
  var h = this.container.clientHeight;
  if (w < 50) w = this.ancho || 320;
  if (h < 50) h = this.alto || 240;
  if (w === this.canvas.width && h === this.canvas.height) return;
    this.ancho = w;
    this.alto = h;
    this.canvas.width = w;
    this.canvas.height = h;
    if (this.wrapper) {
      this.wrapper.style.width = w + "px";
      this.wrapper.style.height = h + "px";
    }
    this.renderizar();
    if (this._visorCtx && typeof this._visorCtx.actualizarViewportPlano === "function") {
      try { this._visorCtx.actualizarViewportPlano(this); } catch (e) {}
    }
  };

Canvas3D.prototype._bindRedimension = function () {
  var self = this;
  if (typeof ResizeObserver !== "undefined" && this.container) {
    try {
      this._resizeObserver = new ResizeObserver(function () { self.redimensionar(); });
      this._resizeObserver.observe(this.container);
    } catch (e) {}
  }
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    this._onWindowResize = function () { self.redimensionar(); };
    window.addEventListener("resize", this._onWindowResize);
    window.addEventListener("orientationchange", this._onWindowResize);
  }
};

// Calcula un paso "redondo" (1,2,5 x 10^n) para la rejilla segun la extension.
Canvas3D.prototype._pasoRejilla = function (extension) {
  var objetivo = (isFinite(extension) && extension > 0 ? extension : 1) / 8;
  var p = Math.pow(10, Math.floor(Math.log10(objetivo)));
  if (!isFinite(p) || p <= 0) p = 1;
  var m = objetivo / p;
  var nice = m < 1.5 ? 1 : (m < 3 ? 2 : (m < 7 ? 5 : 10));
  return nice * p;
};

// Dibuja el suelo de rejilla sobre el plano Z = zSuelo.
Canvas3D.prototype._dibujarRejilla = function (ctx, toScreen, zSuelo, extension, centroX, centroY) {
  if (!isFinite(zSuelo) || !isFinite(centroX) || !isFinite(centroY)) return;
  var paso = this._pasoRejilla(extension);
  if (!isFinite(paso) || paso <= 0) paso = 1;
  // Ajustar el centro a la rejilla para que los ejes coincidan con lineas de la rejilla.
  var cx = Math.round(centroX / paso) * paso;
  var cy = Math.round(centroY / paso) * paso;
  var counts = Math.min(80, Math.max(10, Math.ceil((extension * 3) / paso)));
  var R = counts * paso;
  var temaClaro = this.tema === "claro";
  var colorRejilla = this._color("rejilla", temaClaro ? "#cbd5e1" : "#334155");
  var i, a, b;

  ctx.save();
  ctx.strokeStyle = colorRejilla;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  for (i = -counts; i <= counts; i++) {
    var gx = cx + i * paso;
    a = toScreen({ x: gx, y: cy - R, z: zSuelo });
    b = toScreen({ x: gx, y: cy + R, z: zSuelo });
    if (isFinite(a.x) && isFinite(a.y) && isFinite(b.x) && isFinite(b.y)) {
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
    var gy = cy + i * paso;
    a = toScreen({ x: cx - R, y: gy, z: zSuelo });
    b = toScreen({ x: cx + R, y: gy, z: zSuelo });
    if (isFinite(a.x) && isFinite(a.y) && isFinite(b.x) && isFinite(b.y)) {
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
  }
  ctx.stroke();

  // Ejes X e Y del suelo para orientacion (alineados con la rejilla).
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.5;
  a = toScreen({ x: cx - R, y: cy, z: zSuelo });
  b = toScreen({ x: cx + R, y: cy, z: zSuelo });
  ctx.strokeStyle = this._color("ejeX", "#ef4444");
  ctx.beginPath();
  if (isFinite(a.x) && isFinite(a.y) && isFinite(b.x) && isFinite(b.y)) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
  ctx.stroke();
  a = toScreen({ x: cx, y: cy - R, z: zSuelo });
  b = toScreen({ x: cx, y: cy + R, z: zSuelo });
  ctx.strokeStyle = this._color("ejeY", "#22c55e");
  ctx.beginPath();
  if (isFinite(a.x) && isFinite(a.y) && isFinite(b.x) && isFinite(b.y)) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
  ctx.stroke();
  ctx.restore();
};

Canvas3D.prototype._capaVisible = function (capa) {
  if (!capa) return true;
  if (Object.prototype.hasOwnProperty.call(this.capasVisibles, capa)) {
    return this.capasVisibles[capa] !== false;
  }
  return true;
};

Canvas3D.prototype.establecerCapaVisible = function (capa, visible) {
  if (!capa) return false;
  this.capasVisibles[capa] = (visible !== false);
  this.renderizar();
  return this.capasVisibles[capa];
};

Canvas3D.prototype.capaVisible = function (capa) {
  return this._capaVisible(capa);
};

Canvas3D.prototype._crearBarraTexto = function () {
  if (this.barraTexto) return this.barraTexto;
  var bar = document.createElement("div");
  bar.style.position = "absolute";
  bar.style.bottom = "0";
  bar.style.left = "0";
  bar.style.right = "0";
  bar.style.minHeight = "16px";
  bar.style.padding = "2px 6px";
  bar.style.fontSize = "11px";
  bar.style.lineHeight = "1.2";
  bar.style.textAlign = "center";
  bar.style.background = "rgba(0,0,0,0.55)";
  bar.style.color = this.barraTextoColor || "#ffffff";
  bar.style.cursor = "default";
  bar.style.zIndex = "6";
  bar.style.boxSizing = "border-box";
  bar.style.display = this.barraTextoVisible ? "block" : "none";
  bar.style.pointerEvents = "auto";
  bar.textContent = this.barraTextoMensaje || "";
  if (this.wrapper && typeof this.wrapper.appendChild === "function") {
    this.wrapper.appendChild(bar);
  }
  this.barraTexto = bar;
  if (this._chromeWidgets) this._chromeWidgets.push(bar);
  this._actualizarEspacioBarra();
  return bar;
};

Canvas3D.prototype._actualizarEspacioBarra = function () {
  var alto = this.barraTextoVisible ? 24 : 4;
  var cont = this.widgetContainers && this.widgetContainers.bottomRight;
  if (cont) cont.style.bottom = alto + "px";
  var contBL = this.widgetContainers && this.widgetContainers.bottomLeft;
  if (contBL) contBL.style.bottom = alto + "px";
};

Canvas3D.prototype.establecerBarraTexto = function (mensaje, color) {
  this.barraTextoMensaje = (mensaje == null) ? "" : String(mensaje);
  if (color) this.barraTextoColor = color;
  if (!this.barraTextoTemporalTimer && this.barraTexto) {
    this.barraTexto.textContent = this.barraTextoMensaje;
    if (this.barraTextoColor) this.barraTexto.style.color = this.barraTextoColor;
  }
  return this.barraTextoMensaje;
};

Canvas3D.prototype.mostrarBarraTexto = function (visible) {
  this.barraTextoVisible = (visible !== false);
  if (this.barraTexto) this.barraTexto.style.display = this.barraTextoVisible ? "block" : "none";
  this._actualizarEspacioBarra();
  return this.barraTextoVisible;
};

Canvas3D.prototype.barraTextoClickeable = function (fn) {
  if (!this.barraTexto) return false;
  if (typeof fn === "function") {
    this.barraTexto.style.cursor = "pointer";
    var self = this;
    this.barraTexto.onclick = function (e) { e.stopPropagation(); fn(e); };
  } else {
    this.barraTexto.style.cursor = "default";
    this.barraTexto.onclick = null;
  }
  return true;
};

Canvas3D.prototype.mensajeTemporalBarra = function (mensaje, color, duracion) {
  var self = this;
  if (this.barraTextoTemporalTimer) {
    clearTimeout(this.barraTextoTemporalTimer);
    this.barraTextoTemporalTimer = null;
  }
  if (this.barraTexto) {
    this.barraTexto.textContent = (mensaje == null) ? "" : String(mensaje);
    if (color) this.barraTexto.style.color = color;
  }
  var ms = (typeof duracion === "number" && duracion > 0) ? duracion : 2000;
  this.barraTextoTemporalTimer = setTimeout(function () {
    self.barraTextoTemporalTimer = null;
    if (self.barraTexto) {
      self.barraTexto.textContent = self.barraTextoMensaje;
      if (self.barraTextoColor) self.barraTexto.style.color = self.barraTextoColor;
    }
  }, ms);
  return true;
};

Canvas3D.prototype.renderizar = function () {
  var ctx = this.ctx;
  if (!ctx) return;
  var w = this.canvas.width;
  var h = this.canvas.height;
  ctx.fillStyle = this._color("fondo", "#111827");
  ctx.fillRect(0, 0, w, h);

  var elementos = this.elementos.slice();
  var puntos = [];
  elementos.forEach(function (el) {
    // Los poligonos del plano de corte no deben afectar el suelo/grid ni el centrado.
    if (el.tipo === "poligono") return;
    this._puntosElemento(el).forEach(function (p) {
      var d = this._desplazamientoActual(el.id || 0);
      puntos.push({ x: p.x + d.x, y: p.y + d.y, z: p.z + d.z });
    }.bind(this));
  }.bind(this));
  this.textos.forEach(function (t) {
    var d = this._desplazamientoActual(t.id || 0);
    puntos.push({ x: t.x + d.x, y: t.y + d.y, z: t.z + d.z });
  }.bind(this));

  if (!puntos.length) {
    return;
  }

  var min3X = puntos[0].x, max3X = puntos[0].x, min3Y = puntos[0].y, max3Y = puntos[0].y, min3Z = puntos[0].z, max3Z = puntos[0].z;
  puntos.forEach(function (p) {
    if (p.x < min3X) min3X = p.x;
    if (p.x > max3X) max3X = p.x;
    if (p.y < min3Y) min3Y = p.y;
    if (p.y > max3Y) max3Y = p.y;
    if (p.z < min3Z) min3Z = p.z;
    if (p.z > max3Z) max3Z = p.z;
  });
  // Distancia de camara basada en el radio real del modelo (centro + radio),
  // garantiza que d + z sea siempre positivo y acotado.
  var c3x = (min3X + max3X) / 2;
  var c3y = (min3Y + max3Y) / 2;
  var c3z = (min3Z + max3Z) / 2;
  var maxR = 1;
  puntos.forEach(function (p) {
    var ddx = p.x - c3x, ddy = p.y - c3y, ddz = p.z - c3z;
    var r = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz);
    if (isFinite(r) && r > maxR) maxR = r;
  });
  this.distancia = maxR * 4 + 10;

  var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  puntos.forEach(function (p) {
    var q = this._proyectar(p);
    if (!isFinite(q.x) || !isFinite(q.y)) return;
    if (q.x < minX) minX = q.x;
    if (q.x > maxX) maxX = q.x;
    if (q.y < minY) minY = q.y;
    if (q.y > maxY) maxY = q.y;
  }.bind(this));
  if (!isFinite(minX) || !isFinite(maxX) || !isFinite(minY) || !isFinite(maxY)) {
    minX = -1; maxX = 1; minY = -1; maxY = 1;
  }

  // Escala basada en la extension 3D del modelo (invariante a la rotacion),
  // para que rotar no cambie el zoom aparente. El centrado sigue usando la
  // proyeccion 2D para mantener el modelo centrado.
  var size3D = Math.max(max3X - min3X, max3Y - min3Y, max3Z - min3Z, 1);
  if (!isFinite(size3D) || size3D <= 0) size3D = 1;
  var scale = Math.min(w, h) * 0.8 / size3D;
  if (!isFinite(scale) || scale <= 0) scale = Math.min(w, h) * 0.8;
  var cx = (minX + maxX) / 2;
  var cy = (minY + maxY) / 2;
  this._renderScale = scale;
  this._renderCx = cx;
  this._renderCy = cy;
  this._renderW = w;
  this._renderH = h;
  if (!isFinite(cx)) cx = 0;
  if (!isFinite(cy)) cy = 0;

  function toScreen(p) {
    var q = self._proyectar(p);
    return { x: w / 2 + (q.x - cx) * scale * self.zoom + self.panX, y: h / 2 - (q.y - cy) * scale * self.zoom + self.panY };
  }
  var self = this;

  // Suelo de rejilla en el Z menor del modelo (rejilla "infinita"),
  // anclado al origen (0,0) para que los ejes X/Y sean los ejes reales.
  if (this.rejillaActiva && !this.bloqueado) {
    var extension = Math.max(max3X - min3X, max3Y - min3Y, max3Z - min3Z, 1);
    var maxCoord = Math.max(Math.abs(min3X), Math.abs(max3X), Math.abs(min3Y), Math.abs(max3Y), extension);
    this._dibujarRejilla(ctx, toScreen, min3Z, maxCoord, 0, 0);
  }

  // Poligonos
  elementos.forEach(function (el) {
    if (el.tipo !== "poligono") return;
    if (!self._capaVisible(el.colorKey || "elemento")) return;
    var pts = el.puntos.map(function (p) {
      var d = self._desplazamientoActual(el.id);
      return toScreen({ x: p.x + d.x, y: p.y + d.y, z: p.z + d.z });
    });
    if (pts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (el.relleno !== false) {
      ctx.fillStyle = el.color || self._color(el.colorKey || "elemento", "#cbd5e1");
      ctx.globalAlpha = 0.35;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (el.hatch) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = el.color || self._color(el.colorKey || "elemento", "#cbd5e1");
      ctx.lineWidth = 1;
      for (var hx = -h; hx < w + h; hx += 6) {
        ctx.beginPath();
        ctx.moveTo(hx, 0);
        ctx.lineTo(hx + h, h);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = el.color || self._color(el.colorKey || "elemento", "#cbd5e1");
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Lineas
  ctx.lineWidth = 1.5;
  elementos.forEach(function (el) {
    if (el.tipo !== "linea" && el.tipo !== "vector") return;
    if (!self._capaVisible(el.colorKey || "elemento")) return;
    var a, b;
    if (el.tipo === "linea") { a = el.a; b = el.b; }
    else { a = el.origen; b = { x: el.origen.x + el.direccion.x, y: el.origen.y + el.direccion.y, z: el.origen.z + el.direccion.z }; }
    var da = self._desplazamientoActual(el.id);
    var db = self._desplazamientoActual(el.id);
    var sa = toScreen({ x: a.x + da.x, y: a.y + da.y, z: a.z + da.z });
    var sb = toScreen({ x: b.x + db.x, y: b.y + db.y, z: b.z + db.z });
    ctx.strokeStyle = el.color || self._color(el.colorKey || "elemento", "#cbd5e1");
    ctx.beginPath();
    ctx.moveTo(sa.x, sa.y);
    ctx.lineTo(sb.x, sb.y);
    ctx.stroke();
    if (el.tipo === "vector") {
      var ang = Math.atan2(sb.y - sa.y, sb.x - sa.x);
      var len = 8;
      ctx.fillStyle = el.color || self._color(el.colorKey || "carga", "#ef4444");
      ctx.beginPath();
      ctx.moveTo(sb.x, sb.y);
      ctx.lineTo(sb.x - len * Math.cos(ang - Math.PI / 6), sb.y - len * Math.sin(ang - Math.PI / 6));
      ctx.lineTo(sb.x - len * Math.cos(ang + Math.PI / 6), sb.y - len * Math.sin(ang + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }
  });

  // Puntos
  elementos.forEach(function (el) {
    if (el.tipo !== "punto") return;
    if (!self._capaVisible(el.colorKey || "nodo")) return;
    var d = self._desplazamientoActual(el.id);
    var s = toScreen({ x: el.x + d.x, y: el.y + d.y, z: el.z + d.z });
    ctx.fillStyle = el.color || self._color(el.colorKey || "nodo", "#facc15");
    ctx.beginPath();
    ctx.arc(s.x, s.y, el.tamano || 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Textos (limitados)
  var visibles = this.textosVisibles();
  ctx.font = "12px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  visibles.forEach(function (t) {
    if (!self._capaVisible(t.colorKey || "texto")) return;
    var d = self._desplazamientoActual(t.id || 0);
    var s = toScreen({ x: t.x + d.x, y: t.y + d.y, z: t.z + d.z });
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((t.inclinacion || 0) * Math.PI / 180);
    ctx.fillStyle = t.color || self._color(t.colorKey || "texto", "#e2e8f0");
    ctx.fillText(t.texto, 0, 0);
    ctx.restore();
  });

  // Widgets 3D (coordenadas / gizmo) que dependen de la orientacion de la camara
  if (typeof this._coordWidgetUpdate === "function") this._coordWidgetUpdate();
  if (typeof this._gizmoWidgetUpdate === "function") this._gizmoWidgetUpdate();
  if (typeof this._planoCorteStrUpdate === "function") this._planoCorteStrUpdate();

  // Animacion
  if (this.animacion && this.animacion.activo) {
    var t = (Date.now() - this.animacion.inicio) / this.animacion.duracion;
    if (t >= 1) {
      this.animacion.activo = false;
      this.animacion = null;
    } else {
      var self2 = this;
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(function () { self2.renderizar(); });
    }
  }
};

Canvas3D.prototype.agregarAtajo = function (tecla, fn) {
  if (typeof tecla !== "string" || typeof fn !== "function") return false;
  this.atajos[tecla.toLowerCase()] = fn;
  return true;
};

Canvas3D.prototype.agregarOpcionContextual = function (etiqueta, fn) {
  if (typeof etiqueta !== "string" || typeof fn !== "function") return false;
  this.menuContextual.push({ etiqueta: etiqueta, label: etiqueta, fn: fn });
  return true;
};

Canvas3D.prototype.agregarWidget = function (posicion, widget, protegido, primero) {
  if (!Object.prototype.hasOwnProperty.call(this.widgets, posicion)) return false;
  var elemento = (typeof widget === "function") ? widget() : widget;
  if (!elemento || typeof elemento.appendChild !== "function" && elemento.nodeType !== 1) {
    // allow any object with nodeType 1
  }
  if (elemento && typeof elemento.nodeType === "number") {
    this.widgets[posicion].push(elemento);
    if (this.widgetContainers[posicion]) {
      if (primero) {
        this.widgetContainers[posicion].insertBefore(elemento, this.widgetContainers[posicion].firstChild);
      } else {
        this.widgetContainers[posicion].appendChild(elemento);
      }
    }
    if (!protegido) {
      this._chromeWidgets.push(elemento);
    }
    return true;
  }
  return false;
};

Canvas3D.prototype.establecerWidgetsVisibles = function (visible) {
  this.widgetsOcultos = (visible === false);
  var self = this;
  (this._chromeWidgets || []).forEach(function (el) {
    if (!el) return;
    el.style.display = visible ? "" : "none";
  });
  if (this._coordWidgetUpdate) this._coordWidgetUpdate();
  if (this._gizmoWidgetUpdate) this._gizmoWidgetUpdate();
};

if (typeof window !== "undefined") {
  window.Canvas3D = Canvas3D;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Canvas3D;
}


// Expone _bindEventos para que las vistas puedan vincular eventos por canvas.
if (typeof window !== "undefined") {
  window.bindCanvasEvents = function (canvas) { if (canvas && typeof canvas._bindEventos === "function") canvas._bindEventos(); };
}
