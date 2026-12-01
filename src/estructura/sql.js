// Modulo de estructura: acceso legible a sql.js (vendor).
// El binario WASM ya esta embebido en src/vendor/sql.js.

function initSqlEstructura(config) {
  if (typeof initSqlJs !== "function") {
    throw new Error("sql.js no esta disponible; carga src/vendor/sql.js primero");
  }
  return initSqlJs(config || {});
}

function sqlEstructuraDisponible() {
  return typeof initSqlJs === "function";
}

if (typeof window !== "undefined") {
  window.initSqlEstructura = initSqlEstructura;
  window.sqlEstructuraDisponible = sqlEstructuraDisponible;
  window["init-sql-estructura"] = initSqlEstructura;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { initSqlEstructura: initSqlEstructura, sqlEstructuraDisponible: sqlEstructuraDisponible };
}
