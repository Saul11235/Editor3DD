//creacion de tests 
if (typeof nuevo_test === "function") {
  nuevo_test("getStr key inexistente", "Devuelve marcador para key no registrada", function () {
    return getStr_lang("palabra");
  }, "????palabra????");

  nuevo_test("getStr Tema-1", "Devuelve traduccion existente", function () {
    var prevLang = Kernel.vars("lang");
    try {
      Kernel.vars("lang", 1);
      return getStr_lang("Tema-1");
    } finally {
      Kernel.vars("lang", prevLang);
    }
  }, "Claro");

  nuevo_test("lang existe", "Verifica objeto lang", function () {
    return typeof lang === "object" && lang !== null;
  }, true);
}
