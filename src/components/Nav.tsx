"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { getLenis, scrollToSection, scrollToTop } from "@/lib/director";
import { RIG, VIEW } from "@/lib/rig";
import { getTotalCartCount, useStore } from "@/store/useStore";
import { CanLogoSvg } from "./Preloader";

const NAV_LINKS = [
  { id: "hero", label: "Beers" },
  { id: "dive", label: "Dive in" },
  { id: "tasting", label: "Flavour" },
  { id: "range", label: "Shop" },
];

export function Nav({ isDark }: { isDark: boolean }) {
  const cart = useStore((s) => s.cart);
  const entered = useStore((s) => s.entered);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const totalCount = getTotalCartCount(cart);

  const [activeNav, setActiveNav] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pillRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const prevCountRef = useRef(0);

  // Pop badge when cart count changes
  useEffect(() => {
    if (totalCount !== prevCountRef.current) {
      prevCountRef.current = totalCount;
      if (badgeRef.current) {
        gsap.fromTo(
          badgeRef.current,
          { scale: 1.6 },
          { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.5)" }
        );
      }
      if (cartBtnRef.current) {
        gsap.fromTo(
          cartBtnRef.current,
          { scaleX: 1.08, scaleY: 0.9 },
          { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.5)" }
        );
      }
    }
  }, [totalCount]);

  // Measure active section once per scroll
  useEffect(() => {
    let sectionTops: number[] = [];
    const measure = () => {
      sectionTops = NAV_LINKS.map((l) => {
        const el = document.getElementById(l.id);
        return el ? el.getBoundingClientRect().top + VIEW.y : 0;
      });
    };
    measure();
    window.addEventListener("resize", measure);

    const onScroll = () => {
      const thresh = VIEW.y + 0.45 * VIEW.height;
      let idx = 0;
      for (let i = 0; i < sectionTops.length; i++) {
        if (sectionTops[i] <= thresh) idx = i;
      }
      setActiveNav(idx);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Move active pill
  useEffect(() => {
    const btn = linkRefs.current[activeNav];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    gsap.to(pill, {
      x: btn.offsetLeft,
      width: btn.offsetWidth,
      duration: 0.65,
      ease: "expo.out",
    });
  }, [activeNav, entered]);

  const toggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    if (next) getLenis()?.stop();
    else getLenis()?.start();
  };

  const handleLink = (id: string) => {
    setMenuOpen(false);
    getLenis()?.start();
    if (id === "hero") scrollToTop();
    else scrollToSection(id);
  };

  return (
    <>
      <header
        style={{
          position: "fixed",
          top: 10,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(980px, calc(100% - 20px))",
          height: 60,
          zIndex: 80,
          borderRadius: 999,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 10px 0 14px",
          background: isDark
            ? "rgba(22, 18, 14, 0.78)"
            : "linear-gradient(90deg, rgba(255,252,247,0.88) 0%, color-mix(in srgb, var(--accent) 12%, rgba(255,252,247,0.88)) 100%)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: isDark
            ? "1px solid rgba(255,255,255,0.14)"
            : "1px solid rgba(22,18,14,0.09)",
          boxShadow: "0 10px 30px rgba(22,18,14,0.08)",
          color: isDark ? "#f2ece1" : "#16120e",
          transition: "background 0.4s ease, color 0.3s ease, border-color 0.3s ease",
        }}
      >
        {/* Left: Logo + DRINKTIN */}
        <button
          onClick={() => scrollToTop()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 0,
            color: "inherit",
          }}
        >
          <div style={{ marginTop: -2 }}>
            <CanLogoSvg idPrefix="nav-slot" size={26} />
          </div>
          <span
            className="font-logo"
            style={{
              fontSize: "1.35rem",
              fontWeight: 700,
              letterSpacing: "0.01em",
              color: isDark ? "#ffffff" : "var(--deep)",
              transition: "color 0.3s ease",
            }}
          >
            DRINK<b style={{ color: "var(--accent)" }}>TIN</b>
          </span>
        </button>

        {/* Center: Desktop links */}
        <nav
          className="hidden md:flex"
          style={{
            position: "relative",
            alignItems: "center",
            gap: 4,
          }}
        >
          <div
            ref={pillRef}
            style={{
              position: "absolute",
              left: 0,
              top: "50%",
              transform: "translateY(-50%)",
              height: 36,
              borderRadius: 999,
              background: "linear-gradient(135deg, var(--accent), var(--deep))",
              boxShadow: "0 6px 16px color-mix(in srgb, var(--deep) 40%, transparent)",
              zIndex: 0,
              pointerEvents: "none",
            }}
          />
          {NAV_LINKS.map((link, i) => (
            <button
              key={link.id}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              onClick={() => handleLink(link.id)}
              style={{
                position: "relative",
                zIndex: 1,
                border: "none",
                background: "transparent",
                padding: "8px 16px",
                borderRadius: 999,
                fontSize: "0.86rem",
                fontWeight: 600,
                cursor: "pointer",
                color:
                  activeNav === i
                    ? "#fff"
                    : isDark
                    ? "rgba(242,236,225,0.82)"
                    : "rgba(22,18,14,0.78)",
                transition: "color 0.25s ease",
              }}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right: Cart + Mobile Burger */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            ref={cartBtnRef}
            data-cart-pill
            onClick={() => setCartOpen(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              height: 42,
              padding: "0 6px 0 16px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              background: "linear-gradient(110deg, var(--accent), var(--deep))",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.86rem",
            }}
          >
            <span>Cart</span>
            <span
              ref={badgeRef}
              data-cart-badge
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "#fff",
                color: "#16120e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.82rem",
              }}
            >
              {totalCount}
            </span>
          </button>

          <button
            className="flex md:hidden"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              border: isDark
                ? "1px solid rgba(255,255,255,0.2)"
                : "1px solid rgba(22,18,14,0.14)",
              background: "transparent",
              color: "inherit",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "1.1rem",
              fontWeight: 700,
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div
        className="md:hidden"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 75,
          background: "#16120e",
          color: "#f2ece1",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 28px 40px",
          clipPath: menuOpen ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
          transition: "clip-path 0.65s var(--ease-out)",
          pointerEvents: menuOpen ? "auto" : "none",
        }}
      >
        {NAV_LINKS.map((link, i) => (
          <button
            key={link.id}
            onClick={() => handleLink(link.id)}
            style={{
              background: "transparent",
              border: "none",
              borderBottom: "1px solid rgba(242,236,225,0.12)",
              padding: "18px 0",
              display: "flex",
              alignItems: "baseline",
              gap: 16,
              color: "#f2ece1",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span
              className="font-serif-italic"
              style={{ fontSize: "1rem", color: "var(--accent)" }}
            >
              0{i + 1}
            </span>
            <span className="font-display" style={{ fontSize: "2.4rem" }}>
              {link.label}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
