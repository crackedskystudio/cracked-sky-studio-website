document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

if (!reduceMotion) {
  let ticking = false;
  const updateScene = () => {
    const y = window.scrollY || 0;
    const h = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const p = Math.min(y / h, 1);
    root.style.setProperty("--sky-y", `${Math.min(y * -0.025, -34)}px`);
    root.style.setProperty("--logo-y", `${Math.min(y * 0.075, 120)}px`);
    root.style.setProperty("--logo-x", `${Math.sin(p * Math.PI) * 18}px`);
    root.style.setProperty("--logo-scale", `${1 + p * 0.045}`);
    root.style.setProperty("--logo-opacity", `${Math.max(.15, .38 - p * .17)}`);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(updateScene); ticking = true; }
  }, { passive: true });
  updateScene();
}
