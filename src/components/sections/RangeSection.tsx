"use client";

import React, { useEffect, useRef } from "react";
import { BEERS } from "@/data/beers";
import { flyToCart } from "@/lib/flyToCart";
import { formatINR, RIG, VIEW } from "@/lib/rig";
import { useStore } from "@/store/useStore";

export function RangeSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const hoveredCard = useStore((s) => s.hoveredCard);
  const openCard = useStore((s) => s.openCard);
  const setHoveredCard = useStore((s) => s.setHoveredCard);
  const tapCard = useStore((s) => s.tapCard);
  const closeCard = useStore((s) => s.closeCard);

  const boxRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Measure each card's can box relative to the range stage
  useEffect(() => {
    const measure = () => {
      const stageEl = sectionRef.current;
      if (!stageEl) return;
      const stageRect = stageEl.getBoundingClientRect();
      const stageTopDoc = stageRect.top + VIEW.y;
      const vh = Math.max(1, VIEW.height);
      const vw = Math.max(1, VIEW.width);

      RIG.rangeTop = stageTopDoc;
      RIG.rangeEnd = stageTopDoc + stageEl.offsetHeight;

      RIG.cardBoxes = boxRefs.current.map((box) => {
        if (!box) return null;
        const r = box.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cyDoc = r.top + VIEW.y + r.height * 0.5;
        const cyWhenAtTop = cyDoc - stageTopDoc;
        return {
          x: (cx - vw * 0.5) / vw,
          y: (vh * 0.5 - cyWhenAtTop) / vh,
          s: r.height / vh,
        };
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (sectionRef.current) ro.observe(sectionRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sectionRef]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeCard]);

  return (
    <section
      id="range"
      ref={sectionRef}
      style={{
        position: "relative",
        minHeight: "100svh",
        background: "radial-gradient(70% 60% at 50% 45%, #fbf3e9, #f0dccc)",
        padding: "96px clamp(16px, 3.5vw, 48px) 64px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        zIndex: 5,
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "clamp(24px, 4vh, 42px)" }}>
        <div
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "rgba(22,18,14,0.6)",
            marginBottom: 8,
          }}
        >
          (06) THE RANGE
        </div>
        <h2
          className="font-display vel-type"
          style={{
            margin: "0 0 8px",
            fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)",
            lineHeight: 0.9,
          }}
        >
          THE{" "}
          <span
            className="font-serif-italic"
            style={{ textTransform: "none", fontWeight: 400 }}
          >
            line-up
          </span>
        </h2>
        <p
          className="font-serif-italic"
          style={{
            margin: 0,
            fontSize: "1.05rem",
            color: "rgba(22,18,14,0.7)",
          }}
        >
          Six cans. One brewery. Zero filler.
        </p>
      </div>

      {/* 6 Product Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4 max-w-[1340px] w-full mx-auto">
        {BEERS.map((beer, i) => {
          const isOpen = openCard === i;
          const isHov = hoveredCard === i;
          const dimmed = openCard !== null && !isOpen;

          return (
            <div
              key={beer.id}
              role="button"
              tabIndex={0}
              onClick={() => tapCard(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  tapCard(i);
                }
              }}
              onMouseEnter={() => setHoveredCard(i)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                perspective: 1100,
                cursor: "pointer",
                opacity: dimmed ? 0.52 : 1,
                transform: isHov && !isOpen ? "translateY(-8px)" : "translateY(0)",
                transition: "transform 0.35s var(--ease-out), opacity 0.35s ease",
              }}
            >
              <div
                className={`range-card-inner ${isOpen ? "is-flipped" : ""}`}
                style={{
                  position: "relative",
                  aspectRatio: "2 / 2.85",
                  width: "100%",
                  borderRadius: 18,
                }}
              >
                {/* Front Face */}
                <div
                  className="range-face"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 18,
                    padding: 12,
                    background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${beer.colors.can} 58%, #ffffff) 0%, ${beer.colors.deep} 140%)`,
                    color: "#fff",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: "0 16px 34px rgba(22,18,14,0.16)",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 8,
                      borderRadius: 12,
                      border: "1px dashed rgba(255,255,255,0.28)",
                      pointerEvents: "none",
                    }}
                  />

                  <div
                    className="font-display"
                    style={{
                      textAlign: "center",
                      fontSize: "clamp(1rem, 1.4vw, 1.35rem)",
                      letterSpacing: "0.02em",
                      paddingTop: 4,
                    }}
                  >
                    {beer.canWord}
                  </div>

                  {/* Reserved 3D Can Box */}
                  <div
                    ref={(el) => {
                      boxRefs.current[i] = el;
                    }}
                    style={{
                      flex: 1,
                      margin: "10px 0",
                      width: "100%",
                      position: "relative",
                    }}
                  />

                  {/* Peeking character badge */}
                  <div
                    style={{
                      position: "absolute",
                      right: "6%",
                      top: "38%",
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      background: beer.colors.canSecondary,
                      border: "2px solid #16120e",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 3,
                      transform: isHov
                        ? "translate(16%, -12%) scale(1.15)"
                        : "translate(0, 0) scale(1)",
                      transition: "transform 0.35s cubic-bezier(0.3,1.6,0.5,1)",
                      pointerEvents: "none",
                    }}
                  >
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        background: "#fff",
                        border: "1.5px solid #16120e",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#16120e" }} />
                    </span>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        background: "#fff",
                        border: "1.5px solid #16120e",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#16120e" }} />
                    </span>
                  </div>

                  {/* Bottom Price + Add */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0 4px 2px",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                      }}
                    >
                      {formatINR(beer.price)}
                    </span>
                    <button
                      aria-label={`Add ${beer.name} to cart`}
                      onClick={(e) => {
                        e.stopPropagation();
                        flyToCart(
                          (e.currentTarget as HTMLElement).getBoundingClientRect(),
                          beer
                        );
                      }}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        border: "1.5px solid rgba(255,255,255,0.5)",
                        background: "rgba(22,18,14,0.28)",
                        color: "#fff",
                        fontSize: "1.1rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Back Face */}
                <div
                  className="range-face range-face-back"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 18,
                    padding: 16,
                    background: `linear-gradient(160deg, color-mix(in srgb, ${beer.colors.can} 28%, #ffffff) 0%, ${beer.colors.canSecondary} 100%)`,
                    color: "#16120e",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: "0 20px 44px rgba(22,18,14,0.24)",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 6,
                      textAlign: "center",
                      borderBottom: "1px solid rgba(22,18,14,0.12)",
                      paddingBottom: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.6rem", opacity: 0.65, fontWeight: 700 }}>ABV</div>
                      <div className="font-display" style={{ fontSize: "1rem" }}>{beer.abv}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.6rem", opacity: 0.65, fontWeight: 700 }}>IBU</div>
                      <div className="font-display" style={{ fontSize: "1rem" }}>{beer.ibu}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.6rem", opacity: 0.65, fontWeight: 700 }}>SERVE</div>
                      <div className="font-display" style={{ fontSize: "1rem" }}>{beer.serveTemp}°C</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {beer.features.map((f) => (
                      <span
                        key={f}
                        style={{
                          fontSize: "0.74rem",
                          fontWeight: 600,
                          background: "rgba(255,255,255,0.55)",
                          padding: "4px 8px",
                          borderRadius: 8,
                          textAlign: "center",
                        }}
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      flyToCart(
                        (e.currentTarget as HTMLElement).getBoundingClientRect(),
                        beer
                      );
                    }}
                    style={{
                      background: "#16120e",
                      color: "#fff",
                      border: "none",
                      borderRadius: 999,
                      padding: "10px 14px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    Add · {formatINR(beer.price)}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
