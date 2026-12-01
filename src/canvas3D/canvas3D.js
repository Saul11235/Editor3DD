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
  this.vista = opciones.vista || "perspectiva";
  this.distancia = (typeof opciones.distancia === "number") ? opciones.distancia : 5;
  this.limiteEtiquetas = (typeof opciones.limiteEtiquetas === "number") ? opciones.limiteEtiquetas : 50;
  this.tema = opciones.tema || "oscuro";
  this.zoom = 1;
  this.panX = 0;
  this.panY = 0;
  this.theta = (typeof opciones.theta === "number") ? opciones.theta : 0.8;
  this.phi = (typeof opciones.phi === "number") ? opciones.phi : 0.8;
  this.radio = (typeof opciones.radio === "number") ? opciones.radio : 5;
  this.camara = opciones.camara || this._calcularCamara();
  this.rotando = false;
  this.paneando = false;
  this.modoPan = false;
  this.ultimoMouse = null;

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
  this._bindEventos();
  this._bindRedimension();
  this.limpiar();
}

Canvas3D.prototype._calcularCamara = function () {
  return {
    x: this.radio * Math.sin(this.phi) * Math.cos(this.theta),
    y: this.radio * Math.sin(this.phi) * Math.sin(this.theta),
    z: this.radio * Math.cos(this.phi)
  };
};

Canvas3D.prototype._actualizarCamara = function () {
  this.camara = this._calcularCamara();
  if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
    Kernel.vars("camara3d", { x: this.camara.x, y: this.camara.y, z: this.camara.z, theta: this.theta, phi: this.phi, radio: this.radio });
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
    if (e.button === 0) {
      self.canvas.focus();
      self.ultimoMouse = { x: e.offsetX, y: e.offsetY };
      if (self.modoPan) {
        self.paneando = true;
      } else {
        self.rotando = true;
      }
      e.preventDefault();
    }
  });
  this.canvas.addEventListener("mousemove", function (e) {
    if (!self.ultimoMouse) return;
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
    if (e.touches.length === 1) {
      self.ultimoMouse = touchPos(e.touches[0]);
      self.canvas.focus();
      if (self.modoPan) {
        self.paneando = true;
      } else {
        self.rotando = true;
      }
    } else if (e.touches.length === 2) {
      self.rotando = false;
      self.paneando = false;
      self.ultimoMouse = null;
      self._pinch = { distancia: distanciaTouch(e.touches[0], e.touches[1]), zoom: self.zoom };
    }
  }, { passive: false });

  this.canvas.addEventListener("touchmove", function (e) {
    e.preventDefault();
    if (e.touches.length === 1 && self.ultimoMouse) {
      var p = touchPos(e.touches[0]);
      var dx = p.x - self.ultimoMouse.x;
      var dy = p.y - self.ultimoMouse.y;
      self.ultimoMouse = p;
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
    } else if (e.touches.length === 2 && self._pinch) {
      var d = distanciaTouch(e.touches[0], e.touches[1]);
      if (self._pinch.distancia > 0) {
        var escala = d / self._pinch.distancia;
        self.zoom = Math.max(0.1, self._pinch.zoom * escala);
        self.renderizar();
      }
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

Canvas3D.prototype.agregarPunto = function (x, y, z, color, tamano) {
  this.elementos.push({ tipo: "punto", x: _numero(x), y: _numero(y), z: _numero(z), color: color || null, colorKey: "nodo", tamano: tamano || 4, seleccionado: false });
  return this.elementos.length;
};

Canvas3D.prototype.agregarLinea = function (a, b, color) {
  this.elementos.push({ tipo: "linea", a: _aPunto(a), b: _aPunto(b), color: color || null, colorKey: "elemento" });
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
Canvas3D.prototype.acercar = function (factor) {
  factor = (typeof factor === "number" && factor > 1) ? factor : 1.2;
  this.zoom *= factor;
  if (this.zoom < 0.1) this.zoom = 0.1;
  this.renderizar();
  return this.zoom;
};

Canvas3D.prototype.alejar = function (factor) {
  factor = (typeof factor === "number" && factor > 1) ? factor : 1.2;
  this.zoom /= factor;
  if (this.zoom < 0.1) this.zoom = 0.1;
  this.renderizar();
  return this.zoom;
};

Canvas3D.prototype.panear = function (dx, dy) {
  this.panX += (typeof dx === "number") ? dx : 0;
  this.panY += (typeof dy === "number") ? dy : 0;
  this.renderizar();
  return { x: this.panX, y: this.panY };
};

Canvas3D.prototype.resetearVista = function () {
  this.zoom = 1;
  this.panX = 0;
  this.panY = 0;
  this.renderizar();
  return true;
};

Canvas3D.prototype._proyectar = function (p) {
  var x = p.x, y = p.y, z = p.z;
  // rotacion de camara
  var cosT = Math.cos(this.theta), sinT = Math.sin(this.theta);
  var x1 = x * cosT + z * sinT;
  var z1 = -x * sinT + z * cosT;
  var cosP = Math.cos(this.phi), sinP = Math.sin(this.phi);
  var y2 = y * cosP - z1 * sinP;
  var z2 = y * sinP + z1 * cosP;
  x = x1; y = y2; z = z2;

  if (this.vista === "perspectiva") {
    var d = this.distancia;
    var f = d / (d + z);
    return { x: x * f, y: y * f };
  }
  return { x: x - y, y: (x + y) / 2 - z };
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
  this.distancia = Math.max(max3X - min3X, max3Y - min3Y, max3Z - min3Z, 1) * 2 + 10;

  var minX = puntos[0].x, maxX = puntos[0].x, minY = puntos[0].y, maxY = puntos[0].y;
  puntos.forEach(function (p) {
    var q = this._proyectar(p);
    if (q.x < minX) minX = q.x;
    if (q.x > maxX) maxX = q.x;
    if (q.y < minY) minY = q.y;
    if (q.y > maxY) maxY = q.y;
  }.bind(this));

  var rangeX = maxX - minX || 1;
  var rangeY = maxY - minY || 1;
  var scale = Math.min(w, h) * 0.8 / Math.max(rangeX, rangeY);
  var cx = (minX + maxX) / 2;
  var cy = (minY + maxY) / 2;

  function toScreen(p) {
    var q = self._proyectar(p);
    return { x: w / 2 + (q.x - cx) * scale * self.zoom + self.panX, y: h / 2 - (q.y - cy) * scale * self.zoom + self.panY };
  }
  var self = this;

  // Poligonos
  elementos.forEach(function (el) {
    if (el.tipo !== "poligono") return;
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
    var d = self._desplazamientoActual(t.id || 0);
    var s = toScreen({ x: t.x + d.x, y: t.y + d.y, z: t.z + d.z });
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((t.inclinacion || 0) * Math.PI / 180);
    ctx.fillStyle = t.color || self._color(t.colorKey || "texto", "#e2e8f0");
    ctx.fillText(t.texto, 0, 0);
    ctx.restore();
  });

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

Canvas3D.prototype.agregarWidget = function (posicion, widget) {
  if (!Object.prototype.hasOwnProperty.call(this.widgets, posicion)) return false;
  var elemento = (typeof widget === "function") ? widget() : widget;
  if (!elemento || typeof elemento.appendChild !== "function" && elemento.nodeType !== 1) {
    // allow any object with nodeType 1
  }
  if (elemento && typeof elemento.nodeType === "number") {
    this.widgets[posicion].push(elemento);
    if (this.widgetContainers[posicion]) {
      this.widgetContainers[posicion].appendChild(elemento);
    }
    return true;
  }
  return false;
};

if (typeof window !== "undefined") {
  window.Canvas3D = Canvas3D;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Canvas3D;
}
