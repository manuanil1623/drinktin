"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { lerp, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { Stage } from "@/components/Stage";

export function ChillSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];
  const [prog, setProg] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setProg(Math.max(RIG.frost * 0.4, RIG.bubbles));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const temp = Math.round(lerp(24, beer.serveTemp, Math.min(1, prog * 1.4)));

  return (
    <Stage
      id="chill"
      heightVh={230}
      sectionRef={sectionRef}
      back={
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 12,
            overflow: "hidden",
            color: "#ffffff",
          }}
        >
          {/* Row 1 */}
          <div
            className="font-display"
            style={{
              fontSize: "clamp(3.6rem, 11vw, 9.5rem)",
              whiteSpace: "nowrap",
              color: "var(--accent)",
              transform: `translateX(${-12 + prog * 18}%)`,
            }}
          >
            CRACK ✦ POUR ✦{" "}
            <span className="font-serif-italic" style={{ textTransform: "lowercase", fontWeight: 400 }}>
              repeat
            </span>{" "}
            ✦ CRACK ✦ POUR ✦
          </div>

          {/* Row 2 */}
          <div
            className="font-display"
            style={{
              fontSize: "clamp(3.6rem, 11vw, 9.5rem)",
              whiteSpace: "nowrap",
              color: "rgba(255,255,255,0.88)",
              transform: `translateX(${10 - prog * 22}%)`,
            }}
          >
            {beer.canWord} ✦ ICE{" "}
            <span className="font-serif-italic" style={{ textTransform: "lowercase", fontWeight: 400 }}>
              cold
            </span>{" "}
            ✦ {beer.canWord} ✦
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
            color: "#ffffff",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em", opacity: 0.85 }}>
            (04) SERVED ICE COLD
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
            {/* Temperature countdown */}
            <div style={{ display: "flex", alignItems: "flex-start" }}>
              <span
                className="font-display"
                style={{
                  fontSize: "clamp(4.5rem, 11vw, 8.5rem)",
                  lineHeight: 0.85,
                  color: "#ffffff",
                }}
              >
                {temp}
              </span>
              <span
                className="font-display"
                style={{
                  fontSize: "clamp(1.6rem, 3vw, 2.6rem)",
                  color: "var(--accent)",
                  marginLeft: 4,
                }}
              >
                °C
              </span>
            </div>

            {/* Bottom-right copy */}
            <div
              style={{
                maxWidth: 380,
                background: "rgba(56, 80, 107, 0.86)",
                padding: "16px 18px",
                borderRadius: 16,
              }}
            >
              <h2
                className="font-display"
                style={{
                  margin: "0 0 8px",
                  fontSize: "clamp(1.5rem, 2.8vw, 2.2rem)",
                  lineHeight: 0.95,
                }}
              >
                COLD-CONDITIONED.
                <br />
                <span className="font-serif-italic" style={{ textTransform: "none", fontWeight: 400 }}>
                  Never rushed.
                </span>
              </h2>
              <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.5, opacity: 0.88 }}>
                Every batch rests at near-freezing for three weeks before it is canned,
                so it stays bright, crisp and fizzy from the first sip to the last.
              </p>
            </div>
          </div>
        </div>
      }
    />
  );
}
