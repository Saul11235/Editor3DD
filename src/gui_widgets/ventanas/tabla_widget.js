// Tabla widget para ventanas: primera fila y primera columna fijas.

function TablaWidget(props) {
  // Permite uso funcional basico si se prefiere.
  return cr(TablaWidget.Component, props);
}

TablaWidget.Component = class extends React.Component {
  constructor(props) {
    super(props);
    var initialColumns = Array.isArray(props.columns) ? props.columns.slice() : [];
    var initialRows = Array.isArray(props.rows) ? props.rows.map(function (r) { return Array.isArray(r) ? r.slice() : []; }) : [];
    var initialWidths = Array.isArray(props.columnWidths) ? props.columnWidths.slice() : [];

    this.state = {
      columns: initialColumns,
      rows: initialRows,
      widths: initialWidths,
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.columns !== this.props.columns ||
        prevProps.rows !== this.props.rows ||
        prevProps.columnWidths !== this.props.columnWidths) {
      this.setState({
        columns: Array.isArray(this.props.columns) ? this.props.columns.slice() : this.state.columns,
        rows: Array.isArray(this.props.rows) ? this.props.rows.map(function (r) { return Array.isArray(r) ? r.slice() : []; }) : this.state.rows,
        widths: Array.isArray(this.props.columnWidths) ? this.props.columnWidths.slice() : this.state.widths,
      });
    }
  }

  agregarColumna(titulo, ancho) {
    this.setState(function (prev) {
      var columns = prev.columns.concat(titulo || "");
      var widths = prev.widths.concat(typeof ancho === "number" ? ancho : 120);
      var rows = prev.rows.map(function (row) {
        return row.concat("");
      });
      return { columns: columns, rows: rows, widths: widths };
    });
  }

  eliminarColumna(indice) {
    this.setState(function (prev) {
      if (indice < 0 || indice >= prev.columns.length) return null;
      var columns = prev.columns.filter(function (_, i) { return i !== indice; });
      var widths = prev.widths.filter(function (_, i) { return i !== indice; });
      var rows = prev.rows.map(function (row) {
        return row.filter(function (_, i) { return i !== indice; });
      });
      return { columns: columns, rows: rows, widths: widths };
    });
  }

  disminuirColumnas(cantidad) {
    var n = (typeof cantidad === "number" && cantidad > 0) ? cantidad : 1;
    for (var i = 0; i < n; i++) {
      this.eliminarColumna(this.state.columns.length - 1);
    }
  }

  modificarAncho(indice, ancho) {
    this.setState(function (prev) {
      if (indice < 0 || indice >= prev.widths.length) return null;
      var widths = prev.widths.slice();
      widths[indice] = (typeof ancho === "number" && ancho > 0) ? ancho : widths[indice];
      return { widths: widths };
    });
  }

  agregarFila(valores) {
    this.setState(function (prev) {
      var row = Array.isArray(valores) ? valores.slice() : [];
      while (row.length < prev.columns.length) row.push("");
      return { rows: prev.rows.concat([row]) };
    });
  }

  eliminarFila(indice) {
    this.setState(function (prev) {
      if (indice < 0 || indice >= prev.rows.length) return null;
      var rows = prev.rows.filter(function (_, i) { return i !== indice; });
      return { rows: rows };
    });
  }

  obtenerDatos() {
    return {
      columns: this.state.columns.slice(),
      rows: this.state.rows.map(function (r) { return r.slice(); }),
      widths: this.state.widths.slice(),
    };
  }

  render() {
    var columns = this.state.columns;
    var rows = this.state.rows;
    var widths = this.state.widths;

    var rtl = false;
    if (typeof Kernel !== "undefined" && Kernel && typeof Kernel.vars === "function") {
      var sentido = Kernel.vars("SentidoLectura");
      if (typeof sentido === "boolean") rtl = sentido;
    }

    var headerCells = columns.map(function (col, index) {
       var style = {
         minWidth: (widths[index] || 120) + "px",
         position: "sticky",
         top: 0,
         zIndex: 2,
         background: "var(--bulma-scheme-main)",
         textAlign: "start",
       };
      if (index === 0) {
        style.left = 0;
        style.zIndex = 3;
      }
      return cr("th", { key: index, style: style }, col);
    });

    var bodyRows = rows.map(function (row, rowIndex) {
      var cells = row.map(function (cell, colIndex) {
        var style = {
          minWidth: (widths[colIndex] || 120) + "px",
        };
        if (colIndex === 0) {
          style.position = "sticky";
          style.left = 0;
          style.background = "var(--bulma-scheme-main)";
          style.zIndex = 1;
        }
        return cr("td", { key: colIndex, style: style }, cell);
      });
      return cr("tr", { key: rowIndex }, cells);
    });

    return cr("div", {
      className: "tabla-widget",
      dir: rtl ? "rtl" : "ltr",
      style: { overflow: "auto", width: "100%", maxWidth: "100%", flex: "1 1 auto", minHeight: 0, border: "1px solid #dbdbdb", borderRadius: "0.5rem", overscrollBehavior: "contain", boxSizing: "border-box" },
    },
      cr("table", { className: "table is-fullwidth is-striped is-narrow", dir: rtl ? "rtl" : "ltr", style: { marginBottom: 0 } },
        cr("thead", null, cr("tr", null, headerCells)),
        cr("tbody", null, bodyRows)
      )
    );
  }
};

if (typeof window !== "undefined") {
  window.TablaWidget = TablaWidget;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = TablaWidget;
}
