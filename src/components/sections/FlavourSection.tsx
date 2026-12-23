"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { clamp01, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { Stage } from "@/components/Stage";

function getLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function SplatCard({
  title,
  text,
  color,
  visible,
  style,
}: {
  title: string;
  text: string;
  color: string;
  visible: boolean;
  style?: React.CSSProperties;
}) {
  const darkText = getLuminance(color) > 0.55;
  return (
    <div
      style={{
        position: "relative",
        width: "clamp(165px, 16vw, 220px)",
        height: "clamp(165px, 16vw, 220px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 24,
        transform: `scale(${visible ? 1 : 0.3})`,
        opacity: visible ? 1 : 0,
        transition: "transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease",
        ...style,
      }}
    >
      <svg
        viewBox="0 0 200 200"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          overflow: "visible",
        }}
      >
        <path
          d="M100,18 C122,14 134,36 154,28 C172,21 174,52 186,70 C197,87 176,105 184,126 C192,148 164,158 152,176 C139,195 118,175 100,186 C82,197 65,176 44,174 C22,172 28,144 16,125 C4,106 24,88 18,65 C12,42 42,40 54,24 C66,8 78,22 100,18 Z"
          fill={color}
        />
        <circle cx="18" cy="36" r="6" fill={color} />
        <circle cx="188" cy="158" r="7" fill={color} />
        <circle cx="164" cy="12" r="4" fill={color} />
      </svg>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          color: darkText ? "#16120e" : "#ffffff",
        }}
      >
        <div
          className="font-display"
          style={{ fontSize: "0.95rem", marginBottom: 4, letterSpacing: "0.02em" }}
        >
          {title}
        </div>
        <div style={{ fontSize: "0.74rem", lineHeight: 1.35, opacity: 0.9 }}>
          {text}
        </div>
      </div>
    </div>
  );
}

export function FlavourSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];
  const [orbit, setOrbit] = useState(0);
  const [burst, setBurst] = useState(0);
  const [windSpeed, setWindSpeed] = useState("24.4");

  useEffect(() => {
    let raf = 0;
    let frame = 0;
    const tick = () => {
      setOrbit(RIG.orbit);
      setBurst(RIG.burst);
      frame++;
      if (frame % 4 === 0) {
        const w = 1 + Math.min(2.6, Math.abs(RIG.vel) / 650);
        const val = w * 24.4 + (Math.sin(frame * 0.4) * 0.3);
        setWindSpeed(val.toFixed(1));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <Stage
      id="tasting"
      heightVh={240}
      sectionRef={sectionRef}
      back={
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background:
              "radial-gradient(60% 60% at 50% 55%, #fbf4ea, color-mix(in srgb, var(--accent) 16%, #f2ece1))",
          }}
        >
          <div
            className="font-display vel-type ink-textured"
            style={{
              fontSize: "clamp(4.6rem, 20vw, 18rem)",
              color: "var(--accent)",
              transform: `translateX(${-orbit * 4}%) scaleX(${1 + orbit * 0.08})`,
              whiteSpace: "nowrap",
            }}
          >
            FLAVOUR
          </div>
        </div>
      }
      front={
        <div
          style={{
            height: "100%",
            padding: "88px clamp(18px, 4vw, 56px) 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "rgba(22,18,14,0.7)",
              }}
            >
              (03) ON THE PALATE
            </span>

            <div
              className="hidden md:block"
              style={{
                maxWidth: 300,
                textAlign: "left",
                background: "rgba(242, 236, 225, 0.88)",
                borderRadius: 14,
                padding: "12px 16px",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 4 }}>
                <span className="font-display" style={{ fontSize: "1.4rem" }}>
                  TASTES
                </span>
                <span className="font-serif-italic" style={{ fontSize: "1.35rem" }}>
                  like
                </span>
              </div>
              <p style={{ margin: "0 0 8px", fontSize: "0.84rem", lineHeight: 1.45, color: "rgba(22,18,14,0.78)" }}>
                {beer.tastingNotes.map((n) => n.title.toLowerCase()).join(", ")}. Built to
                be crushed cold, but rewards a slow sip too.
              </p>
              <span
                className="font-serif-italic"
                style={{ fontSize: "0.95rem", color: "var(--accent)", fontWeight: 600 }}
              >
                pour at {beer.serveTemp}°C →
              </span>
            </div>
          </div>

          {/* Three splats */}
          <div
            style={{
              position: "relative",
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              pointerEvents: "none",
            }}
          >
            <SplatCard
              title={beer.tastingNotes[0].title}
              text={beer.tastingNotes[0].text}
              color={beer.tastingNotes[0].splatColor}
              visible={burst > 0.2}
              style={{ alignSelf: "flex-start", marginTop: 12 }}
            />
            <SplatCard
              title={beer.tastingNotes[1].title}
              text={beer.tastingNotes[1].text}
              color={beer.tastingNotes[1].splatColor}
              visible={orbit > 0.25}
              style={{ alignSelf: "flex-end", marginBottom: 18 }}
            />
            <SplatCard
              title={beer.tastingNotes[2].title}
              text={beer.tastingNotes[2].text}
              color={beer.tastingNotes[2].splatColor}
              visible={orbit > 0.55}
              style={{ alignSelf: "flex-end", marginBottom: 10 }}
            />
          </div>

          {/* Bottom-center Wind Speed Gauge */}
          <div
            className="hidden md:flex"
            style={{
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.12em" }}>
                WIND SPEED
              </span>
              <span
                className="font-display"
                style={{ fontSize: "2.3rem", color: "var(--accent)" }}
              >
                {windSpeed}
              </span>
              <span style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.12em" }}>
                {beer.leadUnit}
              </span>
            </div>
            <div
              style={{
                width: 240,
                height: 3,
                background: "rgba(22,18,14,0.14)",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${clamp01((parseFloat(windSpeed) - 20) / 60) * 100}%`,
                  height: "100%",
                  background: "var(--accent)",
                  transition: "width 0.1s linear",
                }}
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
