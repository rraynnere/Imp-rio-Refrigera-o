/* Animações independentes de módulos para funcionar também em file://. */
(() => {
  const elementos = document.querySelectorAll(".reveal");
  if (!elementos.length) return;

  document.documentElement.classList.add("js");

  const semMovimento =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (semMovimento || !("IntersectionObserver" in window)) {
    elementos.forEach((elemento) => elemento.classList.add("is-visible"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("is-visible");
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  elementos.forEach((elemento) => observador.observe(elemento));
})();
