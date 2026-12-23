"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { clamp01, RIG, smoothstep } from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { Stage } from "@/components/Stage";

export function DiveSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];
  const [diveProg, setDiveProg] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setDiveProg(RIG.dive);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const copyOpacity = smoothstep(0.45, 0.85, diveProg) * (1 - clamp01(RIG.spot * 2));

  return (
    <Stage
      id="dive"
      heightVh={300}
      sectionRef={sectionRef}
      back={
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <div
            className="font-display vel-type ink-textured"
            style={{
              fontSize: "clamp(6rem, 24vw, 21rem)",
              color: "var(--accent)",
              lineHeight: 0.82,
            }}
          >
            DIVE
          </div>
          <div
            className="font-serif-italic"
            style={{
              fontSize: "clamp(3.2rem, 11vw, 9.5rem)",
              color: "var(--ink)",
              marginTop: "-0.08em",
              opacity: 0.85,
            }}
          >
            in.
          </div>
        </div>
      }
      front={
        <div
          style={{
            height: "100%",
            padding: "96px clamp(18px, 4vw, 56px) 36px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Top tag */}
          <div>
            <span
              style={{
                display: "inline-block",
                background: "rgba(255,252,247,0.88)",
                color: "#16120e",
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                padding: "7px 14px",
                borderRadius: 999,
                boxShadow: "0 4px 14px rgba(22,18,14,0.08)",
              }}
            >
              (01) DIVE IN
            </span>
          </div>

          {/* Middle-left underwater copy */}
          <div
            style={{
              maxWidth: 420,
              color: "#fff8f0",
              opacity: copyOpacity,
              transform: `translateY(${(1 - copyOpacity) * 24}px)`,
              transition: "opacity 0.15s linear",
            }}
          >
            <p
              className="font-serif-italic"
              style={{
                margin: "0 0 8px",
                fontSize: "clamp(0.95rem, 1.5vw, 1.18rem)",
                opacity: 0.9,
              }}
            >
              unfiltered · unpasteurised · alive —
            </p>
            <h2
              className="font-display vel-type"
              style={{
                margin: "0 0 14px",
                fontSize: "clamp(2rem, 3.8vw, 3.2rem)",
                lineHeight: 0.94,
              }}
            >
              TANK TO FRIDGE
              <br />
              <span className="font-serif-italic" style={{ textTransform: "none", fontWeight: 400 }}>
                in days, not months
              </span>
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: "0.94rem",
                lineHeight: 1.55,
                opacity: 0.9,
              }}
            >
              We brew small, can it the day it&apos;s ready and send it out within the
              week. Nothing filtered out, nothing cooked off. Open a can of{" "}
              {beer.name} and it tastes the way it did in our tanks.
            </p>
          </div>

          {/* Bottom hint */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              opacity: Math.max(0, 1 - diveProg * 3),
            }}
          >
            <span
              className="font-serif-italic"
              style={{ fontSize: "0.86rem", color: "rgba(22,18,14,0.65)" }}
            >
              keep going, it&apos;s rising
            </span>
            <div
              style={{
                width: 2,
                height: 26,
                background: "var(--accent)",
                borderRadius: 2,
              }}
            />
          </div>
        </div>
      }
    />
  );
}
