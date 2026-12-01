// Modulo de memoria del navegador para Editor3DD.
// Guarda y recupera informacion en localStorage.

var Memoria = (function () {
  var PREFIX = "editor3dd:";

  function clave(key) {
    return PREFIX + String(key);
  }

  function disponible() {
    try {
      return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
    } catch (e) {
      return false;
    }
  }

  function get(key, defaultValue) {
    if (!disponible()) return (typeof defaultValue !== "undefined") ? defaultValue : null;
    try {
      var raw = window.localStorage.getItem(clave(key));
      if (raw === null) return (typeof defaultValue !== "undefined") ? defaultValue : null;
      return JSON.parse(raw);
    } catch (e) {
      return (typeof defaultValue !== "undefined") ? defaultValue : null;
    }
  }

  function set(key, value) {
    if (!disponible()) return false;
    try {
      window.localStorage.setItem(clave(key), JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remove(key) {
    if (!disponible()) return false;
    try {
      window.localStorage.removeItem(clave(key));
      return true;
    } catch (e) {
      return false;
    }
  }

  function has(key) {
    if (!disponible()) return false;
    try {
      return window.localStorage.getItem(clave(key)) !== null;
    } catch (e) {
      return false;
    }
  }

  function list() {
    if (!disponible()) return [];
    try {
      var keys = [];
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) {
          keys.push(k.slice(PREFIX.length));
        }
      }
      return keys.sort();
    } catch (e) {
      return [];
    }
  }

  function clear() {
    if (!disponible()) return false;
    try {
      var keys = [];
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) keys.push(k);
      }
      keys.forEach(function (k) { window.localStorage.removeItem(k); });
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    get: get,
    set: set,
    remove: remove,
    has: has,
    clear: clear,
    list: list,
    disponible: disponible,
  };
})();

if (typeof window !== "undefined") {
  window.Memoria = Memoria;
  window.memoria = Memoria;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = Memoria;
}
