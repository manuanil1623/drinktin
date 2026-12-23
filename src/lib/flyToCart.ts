import gsap from "gsap";
import { Beer } from "@/data/beers";
import { useStore } from "@/store/useStore";

export function flyToCart(
  sourceRect: DOMRect | null,
  beer: Beer,
  quiet = false
) {
  const store = useStore.getState();
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const badge = document.querySelector<HTMLElement>("[data-cart-badge]");
  if (reduced || !sourceRect || !badge) {
    store.addToCart(beer.id, 1, quiet);
    return;
  }

  const badgeRect = badge.getBoundingClientRect();
  const h = Math.min(sourceRect.height, sourceRect.width * 2.1, 140);
  const w = h / 1.9;

  const token = document.createElement("div");
  token.style.cssText = `
    position: fixed;
    left: 0;
    top: 0;
    width: ${w}px;
    height: ${h}px;
    border-radius: ${Math.round(w * 0.18)}px;
    background: linear-gradient(90deg, ${beer.colors.deep} 0%, ${beer.colors.can} 28%, ${beer.colors.canSecondary} 52%, ${beer.colors.can} 78%, ${beer.colors.deep} 100%);
    border-top: 4px solid #d7d9dc;
    border-bottom: 4px solid #b8bcc2;
    box-shadow: 0 12px 28px rgba(22,18,14,0.28);
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${beer.colors.labelInk};
    font-family: var(--font-big-shoulders), sans-serif;
    font-weight: 900;
    font-size: ${Math.max(10, Math.round(w * 0.34))}px;
    letter-spacing: 0.02em;
    pointer-events: none;
    z-index: 95;
    opacity: 0;
    transform: translate(-50%, -50%);
  `;
  token.textContent = beer.canWord;
  document.body.appendChild(token);

  const p0x = sourceRect.left + sourceRect.width * 0.5;
  const p0y = sourceRect.top + sourceRect.height * 0.5;
  const p2x = badgeRect.left + badgeRect.width * 0.5;
  const p2y = badgeRect.top + badgeRect.height * 0.5;
  const p1x = p0x + (p2x - p0x) * 0.35;
  const dy = Math.abs(p2y - p0y);
  const lift = Math.max(70, Math.min(220, 0.35 * dy + 60));
  const p1y = Math.min(p0y, p2y) - lift;

  const endScale = (badgeRect.height * 1.15) / h;
  const rotSign = p2x >= p0x ? 1 : -1;
  const state = { t: 0 };

  gsap.to(token, { opacity: 1, duration: 0.12 });
  gsap.to(state, {
    t: 1,
    duration: 0.85,
    ease: "power2.in",
    onUpdate: () => {
      const t = state.t;
      const omt = 1 - t;
      const x = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
      const y = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;
      const rot = rotSign * 20 * Math.sin(Math.PI * t);
      const sc = 1 + (endScale - 1) * (t * t);
      token.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`;
    },
    onComplete: () => {
      store.addToCart(beer.id, 1, quiet);
      gsap.to(token, {
        opacity: 0,
        duration: 0.14,
        onComplete: () => token.remove(),
      });
    },
  });
}
