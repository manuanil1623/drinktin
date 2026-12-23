"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { RIG, smoothstep } from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { Stage } from "@/components/Stage";

const STEPS = [
  "Tilt the glass to 45°",
  "Pour hard down the side",
  "Straighten up for the head",
];

export function PourSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];
  const [pour, setPour] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setPour(RIG.pour);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fill = smoothstep(0.12, 0.82, pour);
  const head = smoothstep(0.32, 0.96, pour) * 1.5;
  const fillPct = Math.round(fill * 100);

  const activeStep = pour < 0.35 ? 0 : pour < 0.72 ? 1 : 2;

  return (
    <Stage
      id="pour"
      heightVh={320}
      sectionRef={sectionRef}
      back={
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            className="font-display"
            style={{
              fontSize: "clamp(6rem, 26vw, 24rem)",
              color: "transparent",
              WebkitTextStroke: "2px rgba(255,255,255,0.18)",
              fontVariationSettings: `"wdth" ${100 + Math.round(fill * 45)}`,
              userSelect: "none",
            }}
          >
            POUR
          </div>
        </div>
      }
      front={
        <div
          style={{
            height: "100%",
            padding: "88px clamp(18px, 4vw, 56px) 36px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            color: "#f2ece1",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em", opacity: 0.78 }}>
            (05) THE PERFECT POUR
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            {/* Left: Steps */}
            <div style={{ maxWidth: 420, textShadow: "0 2px 14px rgba(0,0,0,0.4)" }}>
              <h2
                className="font-display"
                style={{
                  margin: "0 0 24px",
                  fontSize: "clamp(2rem, 4vw, 3.3rem)",
                  lineHeight: 0.92,
                }}
              >
                POUR IT LIKE
                <br />
                <span className="font-serif-italic" style={{ textTransform: "none", fontWeight: 400 }}>
                  you mean it
                </span>
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {STEPS.map((step, i) => {
                  const lit = i <= activeStep && pour > 0.05;
                  return (
                    <div
                      key={step}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        paddingBottom: 10,
                        borderBottom: "1px solid rgba(255,255,255,0.16)",
                        opacity: lit ? 1 : 0.36,
                        transition: "opacity 0.25s ease",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: lit ? "var(--accent)" : "inherit",
                        }}
                      >
                        0{i + 1}
                      </span>
                      <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Fill & Head meter */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
              <div
                style={{
                  width: 8,
                  height: 150,
                  borderRadius: 99,
                  background: "rgba(255,255,255,0.14)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: `${fillPct}%`,
                    background: "var(--accent)",
                    borderRadius: 99,
                    boxShadow: "0 0 14px var(--accent)",
                  }}
                />
              </div>

              <div>
                <div style={{ fontSize: "0.68rem", letterSpacing: "0.14em", opacity: 0.65 }}>
                  FILL
                </div>
                <div className="font-display" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", lineHeight: 0.9 }}>
                  {fillPct}
                  <span style={{ fontSize: "1.1rem", marginLeft: 2 }}>%</span>
                </div>

                <div style={{ fontSize: "0.68rem", letterSpacing: "0.14em", opacity: 0.65, marginTop: 12 }}>
                  HEAD
                </div>
                <div className="font-display" style={{ fontSize: "clamp(1.6rem, 3vw, 2.3rem)", lineHeight: 0.95 }}>
                  {head.toFixed(1)}
                  <span style={{ fontSize: "0.95rem", marginLeft: 4 }}>cm</span>
                </div>

                <div
                  className="font-serif-italic"
                  style={{
                    marginTop: 12,
                    fontSize: "0.92rem",
                    color: "#ffb470",
                  }}
                >
                  {beer.pourNote}
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}
