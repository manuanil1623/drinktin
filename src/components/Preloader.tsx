"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { getLenis } from "@/lib/director";
import { damp, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";

export function CanLogoSvg({
  sloshKick = 0,
  idPrefix = "nav",
  size = 38,
}: {
  sloshKick?: number;
  idPrefix?: string;
  size?: number;
}) {
  const pathARef = useRef<SVGPathElement>(null);
  const pathBRef = useRef<SVGPathElement>(null);
  const bubblesRef = useRef<Array<SVGCircleElement | null>>([]);
  const kickRef = useRef(0);

  useEffect(() => {
    if (sloshKick > 0) kickRef.current = Math.min(12, kickRef.current + sloshKick);
  }, [sloshKick]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let slope = 0;
    let slopeVel = 0;
    let phase = 0;
    const bubY = Array.from({ length: 9 }, (_, i) => 30 + ((i * 11) % 72));
    const bubX = [16, 23, 30, 38, 45, 52, 58, 63, 20];
    const bubSpd = [18, 26, 22, 31, 19, 28, 24, 34, 21];

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      phase += dt;

      const targetSlope = Math.max(-0.22, Math.min(0.22, RIG.vel * -0.00006));
      slopeVel += (targetSlope - slope) * 70 * dt - slopeVel * 6 * dt;
      slope += slopeVel * dt;
      kickRef.current *= Math.exp(-2.2 * dt);

      const amp = 2.6 + kickRef.current + Math.min(7, Math.abs(slopeVel) * 12);
      const level = 52;

      const buildWave = (f: number, mult: number, sgn: number) => {
        let d = `M 0 112 L 0 ${level + slope * -40}`;
        for (let x = 0; x <= 80; x += 5) {
          const cx = x - 40;
          const y =
            level +
            slope * cx +
            amp * mult * Math.sin(cx * f + phase * 2.3 * sgn);
          d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        d += " L 80 112 Z";
        return d;
      };

      if (pathARef.current) pathARef.current.setAttribute("d", buildWave(0.14, 1, 1));
      if (pathBRef.current) pathBRef.current.setAttribute("d", buildWave(0.19, 0.6, -1));

      for (let i = 0; i < 9; i++) {
        bubY[i] -= bubSpd[i] * dt;
        if (bubY[i] < level + 4) bubY[i] = 106;
        const el = bubblesRef.current[i];
        if (el) {
          el.setAttribute("cy", bubY[i].toFixed(1));
          el.setAttribute(
            "cx",
            (bubX[i] + Math.sin(phase * 3 + i) * 1.6).toFixed(1)
          );
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const clipId = `${idPrefix}-can-clip`;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.4)}
      viewBox="0 0 80 112"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M16 14H64L74 26V98L66 108H14L6 98V26Z" />
        </clipPath>
      </defs>

      {/* Body base */}
      <g clipPath={`url(#${clipId})`}>
        <rect width="80" height="112" fill="#fbf7ee" />
        <rect width="80" height="34" fill="var(--deep)" opacity="0.92" />
        <path ref={pathBRef} fill="#f7e2ae" opacity="0.85" />
        <path ref={pathARef} fill="#e9c47a" />
        {Array.from({ length: 9 }).map((_, i) => (
          <circle
            key={i}
            ref={(el) => {
              bubblesRef.current[i] = el;
            }}
            cx={18 + i * 5}
            cy={80}
            r={i % 2 === 0 ? 2.4 : 1.8}
            fill="#ffffff"
            opacity="0.72"
          />
        ))}
        {/* Shine bar */}
        <rect x="14" y="24" width="7" height="72" rx="3" fill="#ffffff" opacity="0.45" />
      </g>

      {/* Outline, bands & gold pull-tab */}
      <path d="M16 14H64L74 26V98L66 108H14L6 98V26Z" fill="none" stroke="var(--deep)" strokeWidth="4" />
      <path d="M18 8H62V14H18ZM14 100H66V106H14Z" fill="var(--deep)" />
      <ellipse cx="42" cy="7" rx="9" ry="4" fill="none" stroke="#c9962f" strokeWidth="3" />

      {/* Sticker wordmark */}
      <g
        fontFamily="var(--font-fredoka), sans-serif"
        fontWeight="700"
        textAnchor="middle"
        stroke="#fbf7ee"
        strokeWidth="6"
        paintOrder="stroke"
      >
        <text x="40" y="54" fontSize="29" fill="var(--deep)">
          Drink
        </text>
        <text x="40" y="78" fontSize="24" fill="#c9962f">
          tin
        </text>
      </g>
    </svg>
  );
}

export function Preloader() {
  const ready = useStore((s) => s.ready);
  const entered = useStore((s) => s.entered);
  const setEntered = useStore((s) => s.setEntered);
  const setLogoDone = useStore((s) => s.setLogoDone);

  const [hidden, setHidden] = useState(false);
  const [status, setStatus] = useState("Chilling the cans");
  const [slosh, setSlosh] = useState(0);

  const gateRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const mainCanRef = useRef<HTMLDivElement>(null);
  const twinCanRef = useRef<HTMLDivElement>(null);
  const clinkBurstRef = useRef<HTMLDivElement>(null);

  const finishedRef = useRef(false);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      RIG.intro = 1;
      setLogoDone(true);
      setEntered(true);
      setHidden(true);
      getLenis()?.start();
      return;
    }

    const counter = { val: 0 };
    const counterTween = gsap.to(counter, {
      val: 86,
      duration: 2.0,
      ease: "power2.out",
      onUpdate: () => {
        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(counter.val)}%`;
        }
      },
    });

    return () => {
      counterTween.kill();
    };
  }, [setEntered, setLogoDone]);

  useEffect(() => {
    if (!ready || finishedRef.current) return;
    finishedRef.current = true;

    const seen =
      typeof sessionStorage !== "undefined" &&
      sessionStorage.getItem("kh_seen") === "1";
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem("kh_seen", "1");
    }

    const speed = seen ? 1.8 : 1.15;
    const counter = { val: parseInt(pctRef.current?.textContent || "86", 10) || 86 };

    gsap.to(counter, {
      val: 100,
      duration: 0.35,
      ease: "power2.out",
      onUpdate: () => {
        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(counter.val)}%`;
        }
      },
      onComplete: () => {
        if (pctRef.current) {
          gsap.fromTo(
            pctRef.current,
            { scale: 1 },
            { scale: 1.24, duration: 0.16, yoyo: true, repeat: 1, ease: "back.out(2)" }
          );
        }
      },
    });

    const tl = gsap.timeline({ timeScale: speed });

    tl.call(() => {
      setStatus("Cracking one open");
      setSlosh((s) => s + 5);
    }, [], 0.15);

    if (twinCanRef.current && mainCanRef.current) {
      tl.fromTo(
        twinCanRef.current,
        { opacity: 0, x: 48, rotate: 16, scale: 0.85 },
        { opacity: 1, x: 34, rotate: 12, scale: 0.96, duration: 0.4, ease: "back.out(1.7)" },
        0.2
      )
        .to(mainCanRef.current, { x: -34, rotate: -14, duration: 0.35, ease: "power2.out" }, 0.2)
        // Clink!
        .to(mainCanRef.current, { x: -6, rotate: 4, duration: 0.18, ease: "power3.in" }, 0.6)
        .to(twinCanRef.current, { x: 6, rotate: -4, duration: 0.18, ease: "power3.in" }, 0.6)
        .call(() => {
          setStatus("Cheers!");
          setSlosh((s) => s + 9);
          if (clinkBurstRef.current) {
            gsap.fromTo(
              clinkBurstRef.current,
              { scale: 0.2, opacity: 1 },
              { scale: 1.5, opacity: 0, duration: 0.48, ease: "power2.out" }
            );
          }
        }, [], 0.78)
        // Merge
        .to(twinCanRef.current, { x: 0, opacity: 0, scale: 0.8, duration: 0.32, ease: "power2.inOut" }, 0.95)
        .to(mainCanRef.current, { x: 0, rotate: 0, scale: 1.08, duration: 0.32, ease: "back.out(2)" }, 0.95);
    }

    tl.call(() => {
      setLogoDone(true);
      setEntered(true);
      getLenis()?.start();
      gsap.to(RIG, { intro: 1, duration: 1.8, ease: "power3.out" });
    }, [], 1.28);

    if (gateRef.current) {
      tl.to(
        gateRef.current,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.9,
          ease: "expo.inOut",
          onComplete: () => setHidden(true),
        },
        1.32
      );
    }
  }, [ready, setEntered, setLogoDone]);

  if (hidden && entered) return null;

  return (
    <div
      ref={gateRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "var(--paper)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        clipPath: "inset(0% 0% 0% 0%)",
      }}
    >
      <div style={{ position: "relative", width: 160, height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          ref={clinkBurstRef}
          style={{
            position: "absolute",
            width: 96,
            height: 96,
            borderRadius: "50%",
            border: "3px dashed var(--accent)",
            opacity: 0,
            pointerEvents: "none",
          }}
        />
        <div ref={mainCanRef} style={{ position: "relative", zIndex: 2 }}>
          <CanLogoSvg sloshKick={slosh} idPrefix="gate-main" size={68} />
        </div>
        <div
          ref={twinCanRef}
          style={{
            position: "absolute",
            zIndex: 1,
            opacity: 0,
            filter: "hue-rotate(195deg) saturate(1.2)",
          }}
        >
          <CanLogoSvg sloshKick={slosh} idPrefix="gate-twin" size={64} />
        </div>
      </div>

      <div style={{ marginTop: 18, textAlign: "center" }}>
        <span
          ref={pctRef}
          className="font-logo"
          style={{
            display: "inline-block",
            fontSize: "2.25rem",
            fontWeight: 700,
            color: "var(--ink)",
            letterSpacing: "-0.02em",
          }}
        >
          0%
        </span>
        <p
          style={{
            margin: "4px 0 0",
            fontSize: "0.78rem",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            color: "rgba(22,18,14,0.58)",
            fontWeight: 600,
          }}
        >
          {status}
        </p>
      </div>
    </div>
  );
}
