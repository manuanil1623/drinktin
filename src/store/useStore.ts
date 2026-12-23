import { create } from "zustand";
import { BEERS } from "@/data/beers";

interface StoreState {
  active: number;
  dir: 1 | -1;
  hoveredCard: number | null;
  openCard: number | null;
  ready: boolean;
  entered: boolean;
  logoDone: boolean;
  cart: Record<string, number>;
  cartOpen: boolean;
  toast: { message: string; id: number } | null;

  setActive: (index: number, direction?: 1 | -1) => void;
  next: (delta: number) => void;
  setHoveredCard: (index: number | null) => void;
  tapCard: (index: number) => void;
  closeCard: () => void;
  addToCart: (beerId: string, count?: number, quiet?: boolean) => void;
  updateCartQty: (beerId: string, delta: number) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  setReady: (v: boolean) => void;
  setEntered: (v: boolean) => void;
  setLogoDone: (v: boolean) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let toastSeq = 0;

export const useStore = create<StoreState>((set, get) => ({
  active: 0,
  dir: 1,
  hoveredCard: null,
  openCard: null,
  ready: false,
  entered: false,
  logoDone: false,
  cart: {},
  cartOpen: false,
  toast: null,

  setActive: (index, direction) => {
    const n = BEERS.length;
    const nextIdx = ((index % n) + n) % n;
    const cur = get().active;
    if (nextIdx === cur) return;
    let d: 1 | -1 = direction ?? 1;
    if (!direction) {
      const forward = (nextIdx - cur + n) % n;
      const backward = (cur - nextIdx + n) % n;
      d = forward <= backward ? 1 : -1;
    }
    set({ active: nextIdx, dir: d });
  },

  next: (delta) => {
    const cur = get().active;
    get().setActive(cur + delta, delta >= 0 ? 1 : -1);
  },

  setHoveredCard: (index) => set({ hoveredCard: index }),

  tapCard: (index) => {
    const cur = get().openCard;
    set({ openCard: cur === index ? null : index });
  },

  closeCard: () => set({ openCard: null }),

  addToCart: (beerId, count = 1, quiet = false) => {
    const cart = { ...get().cart };
    cart[beerId] = (cart[beerId] || 0) + count;
    set({ cart });
    if (!quiet) {
      const beer = BEERS.find((b) => b.id === beerId);
      if (beer) {
        get().showToast(`Added ${beer.name} to your cart`);
      }
    }
  },

  updateCartQty: (beerId, delta) => {
    const cart = { ...get().cart };
    const next = (cart[beerId] || 0) + delta;
    if (next <= 0) delete cart[beerId];
    else cart[beerId] = next;
    set({ cart });
  },

  clearCart: () => set({ cart: {} }),
  setCartOpen: (cartOpen) => set({ cartOpen }),

  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    const id = ++toastSeq;
    set({ toast: { message, id } });
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 2200);
  },

  clearToast: () => set({ toast: null }),
  setReady: (ready) => set({ ready }),
  setEntered: (entered) => set({ entered }),
  setLogoDone: (logoDone) => set({ logoDone }),
}));

export function syncRootBeerTokens() {
  if (typeof document === "undefined") return () => {};
  const apply = (idx: number) => {
    const beer = BEERS[idx] ?? BEERS[0];
    const root = document.documentElement;
    root.style.setProperty("--accent", beer.colors.accent);
    root.style.setProperty("--deep", beer.colors.deep);
  };
  apply(useStore.getState().active);
  return useStore.subscribe((state, prev) => {
    if (state.active !== prev.active) {
      apply(state.active);
    }
  });
}

export function getTotalCartCount(cart: Record<string, number>): number {
  let total = 0;
  for (const k in cart) total += cart[k];
  return total;
}
