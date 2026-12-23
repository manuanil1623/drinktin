"use client";

import React, { useRef, useState } from "react";
import { BEERS, Beer } from "@/data/beers";
import { flyToCart } from "@/lib/flyToCart";
import { formatINR, packPrice } from "@/lib/rig";
import { useStore } from "@/store/useStore";

function MiniCanGraphic({
  beer,
  tilted = false,
  className = "",
  style,
}: {
  beer: Beer;
  tilted?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        width: 52,
        height: 112,
        borderRadius: "10px / 7px",
        background: `linear-gradient(90deg, ${beer.colors.deep} 0%, ${beer.colors.can} 28%, ${beer.colors.canSecondary} 52%, ${beer.colors.can} 78%, ${beer.colors.deep} 100%)`,
        borderTop: "5px solid #e1e3e6",
        borderBottom: "4px solid #aeb2b8",
        boxShadow:
          "inset 3px 0 6px rgba(255,255,255,0.28), inset -4px 0 8px rgba(0,0,0,0.35), 0 8px 18px rgba(0,0,0,0.35)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 4px 12px",
        color: beer.colors.labelInk,
        transform: tilted ? "rotate(-7deg)" : "none",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Top shine */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "22%",
          width: "16%",
          height: "100%",
          background: "linear-gradient(90deg, rgba(255,255,255,0.22), transparent)",
          pointerEvents: "none",
        }}
      />
      <span style={{ fontSize: "0.42rem", fontWeight: 800, letterSpacing: "0.1em", opacity: 0.85 }}>
        DRINKTIN
      </span>
      <span
        style={{
          fontFamily: "var(--font-big-shoulders), sans-serif",
          fontWeight: 900,
          fontSize: beer.canWord.length > 7 ? "0.78rem" : "1.05rem",
          lineHeight: 0.9,
          textAlign: "center",
        }}
      >
        {beer.canWord}
      </span>
      <span
        style={{
          width: 24,
          height: 24,
          borderRadius: "50%",
          background: "#f4eee2",
          border: `2px solid ${beer.colors.canSecondary}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.46rem",
          fontWeight: 800,
          color: "#16120e",
        }}
      >
        {beer.num}
      </span>
    </div>
  );
}

export function SixPackSection() {
  const showToast = useStore((s) => s.showToast);

  const [slots, setSlots] = useState<Array<Beer | null>>(() => [...BEERS]);
  const [busy, setBusy] = useState(false);

  const carrierRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<HTMLButtonElement>(null);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filled = slots.filter((b): b is Beer => b !== null);
  const count = filled.length;
  const rawSum = filled.reduce((s, b) => s + b.price, 0);
  const deal = count > 0 ? packPrice(rawSum) : 0;

  const addCan = (beer: Beer) => {
    if (busy) return;
    const freeIdx = slots.indexOf(null);
    if (freeIdx < 0) {
      carrierRef.current?.animate(
        [
          { transform: "translateX(-10px)" },
          { transform: "translateX(10px)" },
          { transform: "translateX(-6px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 350 }
      );
      showToast("Carrier is full (6/6)! Tap a can to remove it.");
      return;
    }
    setSlots((prev) => {
      const next = [...prev];
      next[freeIdx] = beer;
      return next;
    });
  };

  const removeSlot = (idx: number) => {
    if (busy) return;
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
  };

  const oneOfEach = () => {
    if (busy) return;
    setSlots([...BEERS]);
  };

  const surpriseMe = () => {
    if (busy) return;
    setSlots(
      Array.from({ length: 6 }, () => BEERS[Math.floor(Math.random() * BEERS.length)])
    );
  };

  const emptyIt = () => {
    if (busy) return;
    setSlots(Array(6).fill(null));
  };

  const checkout = () => {
    if (count < 6 || busy) {
      checkoutRef.current?.animate(
        [
          { transform: "translateX(-8px)" },
          { transform: "translateX(8px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 250 }
      );
      if (count < 6) showToast(`Pick ${6 - count} more cans to complete your six-pack`);
      return;
    }

    setBusy(true);
    carrierRef.current?.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-22px)" },
        { transform: "translateY(0)" },
        { transform: "translateY(-10px)" },
        { transform: "translateY(0)" },
      ],
      { duration: 800 }
    );

    slots.forEach((b, k) => {
      if (!b) return;
      setTimeout(() => {
        const rect = slotRefs.current[k]?.getBoundingClientRect() ?? null;
        flyToCart(rect, b, true);
      }, 650 + k * 90);
    });

    setTimeout(() => {
      showToast(`Your six-pack is in the cart: 6 cans for ${formatINR(deal)}`);
      setBusy(false);
    }, 1500);
  };

  return (
    <section
      id="six-pack"
      style={{
        padding: "60px max(16px, 3vw) 60px",
        background: "#f0dccc",
        position: "relative",
        zIndex: 25,
      }}
    >
      <div
        style={{
          maxWidth: 1380,
          margin: "0 auto",
          background: "radial-gradient(60% 80% at 10% 0%, #3a241a, #16120e)",
          color: "#f7efe2",
          borderRadius: 36,
          padding: "clamp(22px, 4vw, 60px)",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 24px 64px rgba(22,18,14,0.28)",
        }}
      >
        {/* Spinning Stamp (exact circular SVG textPath) */}
        <div
          className="hidden md:block"
          style={{
            position: "absolute",
            right: 28,
            top: 28,
            width: 126,
            height: 126,
            background: "#ff7a45",
            borderRadius: "50%",
            zIndex: 3,
          }}
        >
          <svg viewBox="0 0 130 130" className="spin-slow" style={{ width: "100%", height: "100%" }}>
            <path
              id="sixpack-stamp-ring"
              d="M65 65m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0"
              fill="none"
            />
            <text fontSize="11" fontWeight="700" fill="#fff" letterSpacing="2">
              <textPath href="#sixpack-stamp-ring">
                ANY SIX ✦ ANY MIX ✦ ANY SIX ✦ ANY MIX ✦
              </textPath>
            </text>
          </svg>
          <b
            className="font-serif-italic"
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeContent: "center",
              textAlign: "center",
              fontSize: 22,
              lineHeight: 1.05,
            }}
          >
            save
            <br />
            12%
          </b>
        </div>

        {/* Two-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Heading + 6 Beer Tiles */}
          <div className="lg:col-span-5">
            <p className="font-serif-italic" style={{ color: "#ff7a45", fontSize: "1.65rem", margin: "0 0 4px" }}>
              can&apos;t pick one?
            </p>
            <h2
              className="font-display"
              style={{
                margin: 0,
                fontSize: "clamp(2.1rem, 4.2vw, 3.6rem)",
                lineHeight: 0.92,
              }}
            >
              BUILD YOUR{" "}
              <span
                style={{
                  background: "#f7efe2",
                  color: "#16120e",
                  borderRadius: 10,
                  padding: "0 12px",
                  display: "inline-block",
                }}
              >
                6
              </span>{" "}
              <br />
              PACK &amp;{" "}
              <em
                style={{
                  fontStyle: "normal",
                  color: "transparent",
                  WebkitTextStroke: "2px #f7efe2",
                }}
              >
                SAVE 12%
              </em>
            </h2>

            {/* 6 Tiles */}
            <div className="grid grid-cols-3 gap-4" style={{ margin: "24px 0 18px", maxWidth: 460 }}>
              {BEERS.map((b) => {
                const qty = slots.filter((s) => s?.id === b.id).length;
                return (
                  <button
                    key={b.id}
                    onClick={() => addCan(b)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "inherit",
                      cursor: "pointer",
                      textAlign: "center",
                      padding: 0,
                    }}
                  >
                    <div
                      className="font-display"
                      style={{ fontSize: "1.05rem", letterSpacing: "0.02em" }}
                    >
                      {b.canWord}
                    </div>
                    <div
                      style={{
                        fontSize: "0.72rem",
                        opacity: 0.58,
                        marginBottom: 8,
                        minHeight: 28,
                      }}
                    >
                      {b.style}
                    </div>

                    <div
                      style={{
                        position: "relative",
                        height: 132,
                        borderRadius: 18,
                        border: `2px solid color-mix(in srgb, ${b.colors.can} 65%, #fff)`,
                        background: `radial-gradient(color-mix(in srgb, ${b.colors.can} 82%, #fff), color-mix(in srgb, ${b.colors.can} 45%, #000))`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <MiniCanGraphic beer={b} tilted />
                      {qty > 0 && (
                        <b
                          style={{
                            position: "absolute",
                            right: 6,
                            top: 6,
                            background: "#f7efe2",
                            color: "#16120e",
                            borderRadius: 12,
                            padding: "1px 7px",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                          }}
                        >
                          ×{qty}
                        </b>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <p
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                opacity: 0.5,
                textAlign: "center",
                maxWidth: 460,
                margin: 0,
              }}
            >
              TAP A CAN TO DROP IT IN THE CARRIER
            </p>
          </div>

          {/* Right: Scalloped Kraft Carrier + Chips + Big Checkout Bar */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div
              ref={carrierRef}
              style={{
                position: "relative",
                width: "min(700px, 100%)",
                aspectRatio: "1.75",
              }}
            >
              {/* Back of Kraft Carrier */}
              <svg
                viewBox="0 0 700 400"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
              >
                <path
                  d="M20 190 90 150H230V50Q230 30 250 30H450Q470 30 470 50V150H610L680 190V360H20Z"
                  fill="#b8905c"
                />
                <rect x="290" y="62" width="120" height="30" rx="15" fill="#2a1c12" />
              </svg>

              {/* 6 Packed Can Slots */}
              <div
                style={{
                  position: "absolute",
                  left: "5%",
                  right: "5%",
                  top: "20%",
                  bottom: "18%",
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  gap: 6,
                  alignItems: "end",
                  zIndex: 2,
                }}
              >
                {slots.map((b, k) => (
                  <button
                    key={k}
                    ref={(el) => {
                      slotRefs.current[k] = el;
                    }}
                    onClick={() => b && removeSlot(k)}
                    aria-label={b ? `Remove ${b.name}` : "Empty slot"}
                    style={{
                      background: "transparent",
                      border: "none",
                      height: "100%",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      cursor: b ? "pointer" : "default",
                      padding: 0,
                    }}
                  >
                    {b && (
                      <MiniCanGraphic
                        beer={b}
                        style={{
                          width: "82%",
                          height: "92%",
                        }}
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Scalloped Kraft Front Panel */}
              <svg
                viewBox="0 0 700 400"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  pointerEvents: "none",
                  zIndex: 3,
                }}
              >
                <path
                  d="M20 290q28 -36 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0L680 385H20Z"
                  fill="#cda46e"
                />
                <text
                  x="350"
                  y="350"
                  textAnchor="middle"
                  fontFamily="var(--font-big-shoulders), Impact, sans-serif"
                  fontWeight="900"
                  fontSize="36"
                  fill="#2a1c12"
                >
                  THE DRINKTIN SIX
                </text>
                <text
                  x="350"
                  y="372"
                  textAnchor="middle"
                  fontSize="10"
                  letterSpacing="3"
                  fill="#2a1c12"
                >
                  6 × 500 ML ✦ PACKED BY YOU ✦ BREWED IN BENGALURU
                </text>
                {BEERS.map((b, i) => (
                  <circle
                    key={b.id}
                    cx={i < 3 ? 70 + i * 20 : 590 + (i - 3) * 20}
                    cy={338}
                    r={8}
                    fill={b.colors.can}
                  />
                ))}
              </svg>
            </div>

            {/* Quick Chips */}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", margin: "14px 0 18px", flexWrap: "wrap" }}>
              {[
                { label: "ONE OF EACH", fn: oneOfEach },
                { label: "SURPRISE ME", fn: surpriseMe },
                { label: "EMPTY IT", fn: emptyIt },
              ].map((chip) => (
                <button
                  key={chip.label}
                  onClick={chip.fn}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.22)",
                    color: "#f7efe2",
                    borderRadius: 30,
                    padding: "11px 18px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    cursor: "pointer",
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Big Orange Checkout Bar */}
            <button
              ref={checkoutRef}
              onClick={checkout}
              style={{
                width: "100%",
                maxWidth: 680,
                background: count === 6 ? "#ff7a45" : "rgba(255,255,255,0.12)",
                color: "#fff",
                border: "none",
                borderRadius: 20,
                padding: "18px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                cursor: "pointer",
                transition: "background 0.25s ease",
              }}
            >
              <span className="font-display" style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.85rem)" }}>
                {count === 0
                  ? "PICK 6 CANS"
                  : count < 6
                  ? `PICK ${6 - count} MORE`
                  : "ADD THE SIX-PACK →"}
              </span>
              {count > 0 && (
                <span className="font-display" style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.85rem)" }}>
                  {count === 6 && (
                    <s style={{ opacity: 0.55, marginRight: 10, fontSize: "0.75em" }}>
                      {formatINR(rawSum)}
                    </s>
                  )}
                  {formatINR(count === 6 ? deal : rawSum)}
                </span>
              )}
            </button>

            <p
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                opacity: 0.5,
                textAlign: "center",
                marginTop: 12,
              }}
            >
              TAP A CAN IN THE CARRIER TO PUT IT BACK
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
