// Comando que falla intencionalmente para probar kernel_panic.

function comando_que_va_a_fallar() {
  throw new Error("Fallo intencional para probar kernel_panic");
}

if (typeof window !== "undefined") {
  window.comando_que_va_a_fallar = comando_que_va_a_fallar;
  window["comando-que-va-a-fallar"] = comando_que_va_a_fallar;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = comando_que_va_a_fallar;
}
