// Homepage interactions: header state, mobile menu, scale numbers, index preview, case parallax.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header hairline on scroll
const hdr = document.querySelector<HTMLElement>("[data-hdr]");
const onScroll = () => hdr?.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile menu
const btn = document.querySelector<HTMLButtonElement>("[data-menu-btn]");
const menu = document.querySelector<HTMLElement>("[data-menu]");
const setMenu = (open: boolean) => {
  if (!btn || !menu) return;
  btn.setAttribute("aria-expanded", String(open));
  menu.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
};
btn?.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
menu?.querySelectorAll("[data-menu-link]").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && btn?.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); }
});
window.matchMedia("(min-width: 1100px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

// Scale numbers: seen once (fade-in), one active (accent) at a time
const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-scale]"));
if (reduce || !("IntersectionObserver" in window)) {
  rows.forEach((r) => r.classList.add("is-seen"));
}
if ("IntersectionObserver" in window) {
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-seen"); seen.unobserve(e.target); }
  }), { rootMargin: "0px 0px -15% 0px" });
  const active = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) {
      rows.forEach((r) => r.classList.toggle("is-active", r === e.target));
    } else {
      e.target.classList.remove("is-active");
    }
  }), { rootMargin: "-40% 0px -50% 0px" });
  rows.forEach((r) => { if (!reduce) seen.observe(r); active.observe(r); });
}

// Index preview: hover / focus shows the row photo
const previews = Array.from(document.querySelectorAll<HTMLElement>("[data-preview]"));
document.querySelectorAll<HTMLElement>("[data-idx]").forEach((li) => {
  const show = () => previews.forEach((p) => p.classList.toggle("is-on", p.dataset.preview === li.dataset.idx));
  li.addEventListener("pointerenter", show);
  li.addEventListener("focusin", show);
});

// Case parallax: <= 6 % shift, desktop only, no reduced motion
const frame = document.querySelector<HTMLElement>("[data-parallax]");
const img = frame?.querySelector<HTMLImageElement>("img");
const desktop = window.matchMedia("(min-width: 1024px)");
if (frame && img && !reduce && "IntersectionObserver" in window) {
  let visible = false;
  let ticking = false;
  img.style.transform = "scale(1.12)";
  const update = () => {
    ticking = false;
    if (!desktop.matches) { img.style.transform = ""; return; }
    const r = frame.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))); // 0..1
    const shift = (p - 0.5) * 2 * 5; // -5%..5%
    img.style.transform = `translate3d(0, ${shift.toFixed(2)}%, 0) scale(1.12)`;
  };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) update(); }).observe(frame);
  window.addEventListener("scroll", () => {
    if (visible && !ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  desktop.addEventListener("change", update);
}
