/** Arc-shaped "fly to bag" feedback: X and Y are animated on nested elements with different easings. */
export function flyToCart(from: HTMLElement | null, imgSrc?: string) {
  if (!from || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  if (!target) return;
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const size = 44;
  const sx = a.left + a.width / 2 - size / 2, sy = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - size / 2 - sx, dy = b.top + b.height / 2 - size / 2 - sy;
  const outer = document.createElement("div");
  const inner = document.createElement("div");
  Object.assign(outer.style, { position: "fixed", left: `${sx}px`, top: `${sy}px`, width: `${size}px`, height: `${size}px`, zIndex: "9999", pointerEvents: "none" });
  Object.assign(inner.style, { width: "100%", height: "100%", borderRadius: "50%", background: imgSrc ? `center/cover url(${imgSrc})` : "#E3AA6F", boxShadow: "0 0 0 2px #E3AA6F" });
  outer.append(inner); document.body.append(outer);
  const dur = 620;
  outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: dur, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" });
  inner.animate([{ transform: "translateY(0) scale(1)", opacity: 1 }, { transform: `translateY(${dy}px) scale(.35)`, opacity: 0.4 }], { duration: dur, easing: "cubic-bezier(.5,-0.4,.8,.6)", fill: "forwards" })
    .finished.finally(() => outer.remove());
}
