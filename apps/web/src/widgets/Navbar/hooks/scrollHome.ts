/** En la home, «Inicio» vuelve arriba con desplazamiento suave en lugar de no hacer nada. */
export function scrollHome(e: { preventDefault: () => void }, delayMs = 0): void {
  if (window.location.pathname !== "/") return;
  e.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // El retardo deja que el menú móvil libere el bloqueo de scroll antes de moverse.
  window.setTimeout(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, "", "/");
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, delayMs);
}
