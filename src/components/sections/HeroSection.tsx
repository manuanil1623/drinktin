"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BEERS, Beer } from "@/data/beers";
import { flyToCart } from "@/lib/flyToCart";
import { clamp01, formatINR, lerp, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";

function mixHex(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], t))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

function paintHeroNameToCanvas(
  canvas: HTMLCanvasElement,
  beer: Beer,
  beerIndex: number
) {
  canvas.width = 1600;
  canvas.height = 760;
  const g = canvas.getContext("2d");
  if (!g) return;

  let seed = 31 + beerIndex * 13;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  g.clearRect(0, 0, 1600, 760);
  g.save();
  g.translate(800, 390);
  g.rotate(-0.12);

  const swipe = (
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    a: number
  ) => {
    g.globalAlpha = a;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 0; i <= 40; i++) {
      g.lineTo(
        x + (w * i) / 40,
        y + (rnd() - 0.5) * 26 - Math.sin((i / 40) * 3.1) * 14
      );
    }
    for (let i = 40; i >= 0; i--) {
      g.lineTo(x + (w * i) / 40 + (rnd() - 0.5) * 30, y + h + (rnd() - 0.5) * 30);
    }
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  };

  swipe(-620, -110, 1240, 105, beer.colors.accent, 1);
  swipe(-700, -10, 1260, 120, mixHex(beer.colors.accent, "#000000", 0.18), 1);
  swipe(-540, 110, 1050, 85, beer.colors.accent, 0.65);
  swipe(-420, -180, 900, 60, mixHex(beer.colors.accent, "#000000", 0.1), 0.9);

  // 64 spatter droplets
  g.fillStyle = beer.colors.accent;
  for (let i = 0; i < 64; i++) {
    const x = (rnd() - 0.5) * 1480;
    const y = (rnd() - 0.5) * 470;
    const r = rnd() * rnd() * 17 + 2;
    g.beginPath();
    g.ellipse(
      x,
      y,
      r * (rnd() < 0.25 ? 3 : 1),
      r * (rnd() < 0.25 ? 0.5 : 1),
      -0.15,
      0,
      Math.PI * 2
    );
    g.fill();
  }

  // Sedgwick Ave Display near-black name
  const text = beer.name.toUpperCase();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#16110d";
  let size = 470;
  g.font = `${size}px "Sedgwick Ave Display", Impact, cursive`;
  const m = g.measureText(text).width;
  if (m > 1220) {
    size = Math.floor((size * 1220) / m);
    g.font = `${size}px "Sedgwick Ave Display", Impact, cursive`;
  }
  g.strokeStyle = "#16110d";
  g.lineWidth = 16;
  g.lineJoin = "round";
  g.strokeText(text, 0, 14);
  g.fillText(text, 0, 14);
  g.restore();

  // Dry-brush streaks across both swipes and letters
  g.globalCompositeOperation = "destination-out";
  g.strokeStyle = "#000";
  for (let i = 0; i < 34; i++) {
    const y = 170 + rnd() * 430;
    const x = 150 + rnd() * 1100;
    g.lineWidth = 1 + rnd() * 7;
    g.globalAlpha = 0.5 + rnd() * 0.4;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 1; k <= 8; k++) {
      g.lineTo(x + k * (14 + rnd() * 22), y - k * 4 + (rnd() - 0.5) * 9);
    }
    g.stroke();
  }
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
}

export function HeroSection() {
  const active = useStore((s) => s.active);
  const next = useStore((s) => s.next);
  const setActive = useStore((s) => s.setActive);
  const entered = useStore((s) => s.entered);

  const beer = BEERS[active] ?? BEERS[0];
  const [scrollFade, setScrollFade] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const paint = () => {
      if (canvasRef.current) {
        paintHeroNameToCanvas(canvasRef.current, beer, active);
        gsap.fromTo(
          canvasRef.current,
          { clipPath: "inset(0 100% 0 0)", scaleX: 1.12 },
          {
            clipPath: "inset(0 0% 0 0)",
            scaleX: 1,
            duration: 0.85,
            ease: "power3.out",
          }
        );
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(paint);
    } else {
      paint();
    }

    if (copyRef.current) {
      gsap.fromTo(
        copyRef.current,
        { opacity: 0, x: 24 },
        { opacity: 1, x: 0, duration: 0.55, delay: 0.15, ease: "power3.out" }
      );
    }
  }, [active, beer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (RIG.story > 0.12 || !entered) return;
      if (e.key === "ArrowRight") next(1);
      else if (e.key === "ArrowLeft") next(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, entered]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setScrollFade(clamp01(RIG.story * 2.2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      next(dx < 0 ? 1 : -1);
    }
  };

  const controlsOpacity = Math.max(0, 1 - scrollFade * 1.4);

  return (
    <section
      id="hero"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      style={{
        position: "relative",
        height: "100svh",
        width: "100%",
        overflow: "hidden",
        userSelect: "none",
        touchAction: "pan-y",
      }}
    >
      {/* Multi-layer studio radial backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(40% 55% at 50% 45%, #fff 0%, transparent 100%), radial-gradient(60% 60% at 0% 0%, color-mix(in srgb, ${beer.colors.accent} 65%, #fff), transparent), radial-gradient(60% 50% at 100% 100%, color-mix(in srgb, ${beer.colors.accent} 48%, #776), transparent), linear-gradient(color-mix(in srgb, ${beer.colors.accent} 24%, #fff), #fafafa 52%, color-mix(in srgb, ${beer.colors.accent} 32%, #fff))`,
          transition: "background 0.7s ease",
          zIndex: 0,
        }}
      />

      {/* Canvas-painted Dry-Brush Name + Swipes + Spatter behind the 3D can */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
          pointerEvents: "none",
          opacity: Math.max(0, 1 - scrollFade * 1.2),
          transform: `translateY(${scrollFade * 40}px) scale(${1 + scrollFade * 0.14})`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-[96vw] md:w-[86vw] max-w-[1320px] -mt-[14vh] md:mt-0"
          style={{
            height: "auto",
            display: "block",
          }}
        />
      </div>

      {/* Left / Right Arrows & Bottom Controls */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 25,
          pointerEvents: "none",
          opacity: controlsOpacity,
          transform: `translateY(${-scrollFade * 24}px)`,
        }}
      >
        <button
          onClick={() => next(-1)}
          aria-label="Previous beer"
          style={{
            position: "absolute",
            left: "clamp(12px, 3vw, 40px)",
            top: "50%",
            transform: "translateY(-50%)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: `1.5px solid color-mix(in srgb, ${beer.colors.accent} 50%, transparent)`,
            background: "rgba(255,252,247,0.55)",
            backdropFilter: "blur(10px)",
            color: beer.colors.accent,
            fontSize: "1.3rem",
            cursor: "pointer",
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ←
        </button>

        <button
          onClick={() => next(1)}
          aria-label="Next beer"
          style={{
            position: "absolute",
            right: "clamp(12px, 3vw, 40px)",
            top: "50%",
            transform: "translateY(-50%)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: `1.5px solid color-mix(in srgb, ${beer.colors.accent} 50%, transparent)`,
            background: "rgba(255,252,247,0.55)",
            backdropFilter: "blur(10px)",
            color: beer.colors.accent,
            fontSize: "1.3rem",
            cursor: "pointer",
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          →
        </button>

        {/* Bottom bar */}
        <div
          style={{
            position: "absolute",
            left: "clamp(16px, 3vw, 42px)",
            right: "clamp(16px, 3vw, 42px)",
            bottom: "clamp(18px, 3.2vh, 36px)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div ref={copyRef} style={{ maxWidth: 370, pointerEvents: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span
                style={{
                  background: beer.colors.accent,
                  color: "#fff",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 999,
                }}
              >
                {beer.num}
              </span>
              <span
                className="font-serif-italic"
                style={{
                  fontSize: "1.28rem",
                  color: beer.colors.accent,
                  fontWeight: 600,
                }}
              >
                {beer.style}
              </span>
            </div>
            <p
              className="hidden md:block"
              style={{
                margin: "0 0 8px",
                fontSize: "0.88rem",
                lineHeight: 1.45,
                color: "rgba(22,18,14,0.82)",
              }}
            >
              {beer.blurb}
            </p>
            <div
              style={{
                fontSize: "0.76rem",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "rgba(22,18,14,0.68)",
              }}
            >
              {beer.abv} ABV · {beer.ibu} IBU · {beer.volume.toUpperCase()}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              pointerEvents: "auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {BEERS.map((b, idx) => (
                <button
                  key={b.id}
                  onClick={() => setActive(idx)}
                  aria-label={`Select ${b.name}`}
                  style={{
                    width: active === idx ? 26 : 8,
                    height: 8,
                    borderRadius: 999,
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    background:
                      active === idx
                        ? beer.colors.accent
                        : "rgba(22,18,14,0.22)",
                    transition: "width 0.35s var(--ease-out), background 0.3s ease",
                  }}
                />
              ))}
            </div>
            <span
              style={{
                fontSize: "0.72rem",
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "rgba(22,18,14,0.58)",
              }}
            >
              {beer.num} / 06
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              pointerEvents: "auto",
            }}
          >
            <span
              className="font-display"
              style={{
                fontSize: "clamp(1.5rem, 2.4vw, 2.1rem)",
                color: beer.colors.accent,
              }}
            >
              {formatINR(beer.price)}
            </span>
            <button
              ref={addBtnRef}
              onClick={() =>
                flyToCart(addBtnRef.current?.getBoundingClientRect() ?? null, beer)
              }
              style={{
                background: "linear-gradient(110deg, var(--accent), var(--deep))",
                color: "#fff",
                border: "none",
                borderRadius: 999,
                padding: "16px 26px",
                fontWeight: 700,
                fontSize: "0.86rem",
                letterSpacing: "0.04em",
                cursor: "pointer",
                boxShadow: "0 12px 26px color-mix(in srgb, var(--deep) 35%, transparent)",
              }}
            >
              ADD TO CART +
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
