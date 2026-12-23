import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { choosePoseSet, clamp, damp, isMobileViewport, RIG, VIEW } from "@/lib/rig";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let directorTimeline: gsap.core.Timeline | null = null;
let directorTrigger: ScrollTrigger | null = null;
let cleanupFns: Array<() => void> = [];

export interface SectionRefs {
  dive: HTMLElement | null;
  read: HTMLElement | null;
  tasting: HTMLElement | null;
  chill: HTMLElement | null;
  pour: HTMLElement | null;
  range: HTMLElement | null;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { duration: 1.35 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.4 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function initSmoothScrollAndDirector(
  getSections: () => SectionRefs,
  onBackdropUpdate?: (state: {
    spot: number;
    coldClip: number;
    chillOpacity: number;
    taproomOpacity: number;
    counterY: number;
    pourCopyOpacity: number;
    diveActive: number;
  }) => void
) {
  cleanupScrollSystem();

  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:100vw;height:100svh;pointer-events:none;visibility:hidden;z-index:-1;";
  document.body.appendChild(probe);

  const measureView = () => {
    const rect = probe.getBoundingClientRect();
    VIEW.width = rect.width || window.innerWidth;
    VIEW.height = rect.height || window.innerHeight;
  };
  measureView();

  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false,
  });
  lenisInstance = lenis;
  lenis.stop();

  VIEW.y = window.scrollY || 0;

  lenis.on("scroll", ({ scroll }: { scroll: number }) => {
    VIEW.y = scroll;
    ScrollTrigger.update();
  });

  const onNativeScroll = () => {
    if (!lenisInstance) return;
    VIEW.y = window.scrollY || 0;
  };
  window.addEventListener("scroll", onNativeScroll, { passive: true });

  gsap.ticker.lagSmoothing(0);
  const tickerFn = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn, false, true);

  // Velocity skew & stretch for .vel-type elements
  let lastY = VIEW.y;
  let lastTime = performance.now();
  let skew = 0;
  let tickCount = 0;
  const visibleVelEls = new Set<HTMLElement>();

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visibleVelEls.add(el);
        else visibleVelEls.delete(el);
      }
    },
    { rootMargin: "25% 0px 25% 0px" }
  );

  const observeVelElements = () => {
    document.querySelectorAll<HTMLElement>(".vel-type").forEach((el) => {
      io.observe(el);
    });
  };
  observeVelElements();

  const velTicker = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const v = (VIEW.y - lastY) / dt;
    lastY = VIEW.y;

    RIG.vel = damp(RIG.vel, v, 10, dt);
    if (Math.abs(RIG.vel) < 0.5) RIG.vel = 0;

    const targetSkew = clamp(RIG.vel * -0.0016, -2.5, 2.5);
    const prevSkew = skew;
    skew = damp(skew, targetSkew, 8, dt);

    if (Math.abs(skew - prevSkew) > 0.004 || Math.abs(skew) > 0.01) {
      const stretch = Math.min(46, Math.abs(skew) * 18);
      visibleVelEls.forEach((el) => {
        el.style.setProperty("--vskew", `${skew.toFixed(3)}deg`);
        el.style.setProperty("--vst", stretch.toFixed(2));
      });
    }

    tickCount++;
    if (tickCount % 120 === 0) {
      observeVelElements();
    }
  };
  gsap.ticker.add(velTicker);

  const backdropState = {
    spot: 0,
    coldClip: 0,
    chillOpacity: 0,
    taproomOpacity: 0,
    counterY: 100,
    pourCopyOpacity: 0,
    diveActive: 0,
  };

  const buildDirector = () => {
    if (directorTrigger) {
      directorTrigger.kill();
      directorTrigger = null;
    }
    if (directorTimeline) {
      directorTimeline.kill();
      directorTimeline = null;
    }

    measureView();
    const vh = Math.max(400, VIEW.height);
    const P = choosePoseSet();
    const s = getSections();

    const getTop = (el: HTMLElement | null, fallback: number) => {
      if (!el) return fallback;
      return el.getBoundingClientRect().top + VIEW.y;
    };
    const getPin = (el: HTMLElement | null, fallbackVh: number) => {
      if (!el) return fallbackVh * vh - vh;
      return Math.max(vh * 0.5, el.offsetHeight - vh);
    };

    const K = getTop(s.dive, vh);
    const Rd = getTop(s.read, K + 2.5 * vh);
    const T = getTop(s.tasting, Rd + 2.8 * vh);
    const C = getTop(s.chill, T + 2.2 * vh);
    const Po = getTop(s.pour, C + 2.1 * vh);
    const R = getTop(s.range, Po + 2.8 * vh);

    RIG.rangeTop = R;
    RIG.rangeEnd = R + (s.range ? s.range.offsetHeight : vh);
    RIG.gx = P.pour.gx;
    RIG.gy = P.pour.gy;
    RIG.gs = P.pour.gs;

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - vh
    );

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "none" },
      onUpdate: () => {
        onBackdropUpdate?.(backdropState);
      },
    });

    tl.set(
      RIG,
      {
        story: 0,
        dive: 0,
        deep: 0,
        spot: 0,
        read: 0,
        burst: 0,
        orbit: 0,
        frost: 0,
        fizz: 0,
        bubbles: 0,
        glass: 0,
        lock: 0,
        pour: 0,
        range: 0,
      },
      0
    );
    tl.set(RIG.pose, { ...P.dive.from }, 0);
    tl.set(
      backdropState,
      {
        spot: 0,
        coldClip: 0,
        chillOpacity: 0,
        taproomOpacity: 0,
        counterY: 100,
        pourCopyOpacity: 0,
        diveActive: 0,
      },
      0
    );

    // Hero -> solo flight
    tl.to(RIG, { story: 1, duration: Math.max(1, K) }, 0);

    // Dive
    const divePin = getPin(s.dive, 3.0);
    tl.to(
      backdropState,
      { diveActive: 1, duration: 0.3 * vh },
      Math.max(0, K - 0.5 * vh)
    );
    tl.to(
      RIG,
      { dive: 1, duration: 0.3 * vh + 0.4 * divePin },
      Math.max(0, K - 0.3 * vh)
    );
    tl.to(
      RIG.pose,
      { ...P.dive.to, duration: 0.85 * divePin, ease: "power1.inOut" },
      K + 0.12 * divePin
    );
    tl.to(
      RIG,
      { deep: 1, duration: 0.38 * divePin + 0.1 * vh, ease: "power1.in" },
      K + 0.62 * divePin
    );

    // Read
    const readPin = getPin(s.read, 3.2);
    tl.to(
      RIG.pose,
      { ...P.read.from, duration: vh, ease: "power2.inOut" },
      Math.max(0, Rd - vh)
    );
    tl.to(
      RIG,
      { spot: 1, dive: 0, deep: 0, duration: 0.9 * vh },
      Math.max(0, Rd - vh)
    );
    tl.to(
      backdropState,
      { spot: 1, diveActive: 0, duration: 0.9 * vh },
      Math.max(0, Rd - vh)
    );
    tl.to(RIG, { read: 1, duration: 0.9 * readPin }, Rd);
    tl.to(RIG.pose, { ...P.read.to, duration: readPin }, Rd);
    tl.to(
      RIG,
      { spot: 0, duration: 0.85 * vh },
      Math.max(0, T - vh)
    );
    tl.to(
      backdropState,
      { spot: 0, duration: 0.85 * vh },
      Math.max(0, T - vh)
    );

    // Tasting
    const tastingPin = getPin(s.tasting, 2.4);
    tl.to(
      RIG.pose,
      { ...P.tasting.from, duration: vh, ease: "power2.inOut" },
      Math.max(0, T - vh)
    );
    tl.to(
      RIG,
      { burst: 1, duration: 0.8 * vh, ease: "power2.out" },
      Math.max(0, T - 0.55 * vh)
    );
    tl.to(
      RIG.pose,
      { ...P.tasting.to, duration: tastingPin },
      T
    );
    tl.to(RIG, { orbit: 1, duration: tastingPin }, T);
    tl.to(
      RIG,
      { burst: 0, duration: 0.6 * vh, ease: "power2.in" },
      Math.max(0, C - vh)
    );

    // Chill
    const chillPin = getPin(s.chill, 2.3);
    tl.to(
      RIG.pose,
      { ...P.chill.from, duration: vh, ease: "power2.inOut" },
      Math.max(0, C - vh)
    );
    tl.to(
      backdropState,
      { coldClip: 75, duration: 0.85 * vh, ease: "power2.out" },
      Math.max(0, C - 0.9 * vh)
    );
    tl.to(
      backdropState,
      { chillOpacity: 1, duration: 0.6 * vh },
      Math.max(0, C - 0.8 * vh)
    );
    tl.to(
      RIG,
      { frost: 1, duration: 0.9 * vh },
      Math.max(0, C - 0.5 * vh)
    );
    tl.to(RIG, { fizz: 1, duration: 0.55 * chillPin }, C);
    tl.to(RIG.pose, { ...P.chill.to, duration: chillPin }, C);
    tl.to(RIG, { bubbles: 1, duration: chillPin }, C);

    // Pour
    const pourPin = getPin(s.pour, 3.2);
    tl.to(
      RIG.pose,
      { ...P.pour.from, duration: vh, ease: "power2.inOut" },
      Math.max(0, Po - vh)
    );
    tl.to(
      backdropState,
      {
        taproomOpacity: 1,
        counterY: 0,
        pourCopyOpacity: 1,
        chillOpacity: 0,
        duration: 0.9 * vh,
      },
      Math.max(0, Po - 0.95 * vh)
    );
    tl.to(
      RIG,
      { glass: 1, duration: 0.8 * vh, ease: "power2.out" },
      Po
    );
    tl.to(RIG, { lock: 1, duration: 0.9 * vh }, Po);
    tl.to(RIG, { pour: 1, duration: 0.92 * pourPin }, Po);
    tl.to(
      RIG.pose,
      { rz: P.pour.to.rz, duration: 0.92 * pourPin },
      Po
    );

    // Range
    tl.to(
      RIG,
      {
        range: 1,
        lock: 0,
        glass: 0,
        frost: 0,
        bubbles: 0,
        duration: vh,
      },
      Math.max(0, R - vh)
    );
    tl.to(
      backdropState,
      {
        coldClip: 0,
        taproomOpacity: 0,
        pourCopyOpacity: 0,
        counterY: 100,
        duration: vh,
      },
      Math.max(0, R - vh)
    );

    // Pad timeline to maxScroll
    tl.set({}, {}, maxScroll);

    directorTimeline = tl;
    directorTrigger = ScrollTrigger.create({
      start: 0,
      end: maxScroll,
      scrub: true,
      animation: tl,
    });
    ScrollTrigger.refresh();
  };

  // Build after fonts load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => buildDirector());
  } else {
    buildDirector();
  }

  let resizeTimer: ReturnType<typeof setTimeout> | null = null;
  let lastWidth = window.innerWidth;
  const isTouch = isMobileViewport() || "ontouchstart" in window;

  const onResize = () => {
    const newWidth = window.innerWidth;
    if (isTouch && Math.abs(newWidth - lastWidth) < 2) {
      return;
    }
    lastWidth = newWidth;
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDirector();
    }, 180);
  };
  window.addEventListener("resize", onResize);

  cleanupFns.push(() => {
    if (resizeTimer) clearTimeout(resizeTimer);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onNativeScroll);
    gsap.ticker.remove(tickerFn);
    gsap.ticker.remove(velTicker);
    io.disconnect();
    lenis.destroy();
    lenisInstance = null;
    if (directorTrigger) directorTrigger.kill();
    if (directorTimeline) directorTimeline.kill();
    probe.remove();
  });

  return { rebuild: buildDirector };
}

export function cleanupScrollSystem() {
  for (const fn of cleanupFns) fn();
  cleanupFns = [];
}
