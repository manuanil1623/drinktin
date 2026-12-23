"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BEERS } from "@/data/beers";
import { clamp01, RIG } from "@/lib/rig";
import { useStore } from "@/store/useStore";
import { Stage } from "@/components/Stage";

export function ReadSection({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const active = useStore((s) => s.active);
  const beer = BEERS[active] ?? BEERS[0];
  const [readProg, setReadProg] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setReadProg(RIG.read);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Split description into words and tag which mark each word belongs to
  const words = useMemo(() => {
    const raw = beer.description.split(" ");
    const markRanges: Array<{ start: number; end: number; markIdx: number }> = [];
    beer.marks.forEach((m, markIdx) => {
      const idx = beer.description.indexOf(m.phrase);
      if (idx >= 0) {
        const beforeWords = beer.description.slice(0, idx).trim();
        const start = beforeWords ? beforeWords.split(" ").length : 0;
        const len = m.phrase.split(" ").length;
        markRanges.push({ start, end: start + len - 1, markIdx });
      }
    });

    return raw.map((text, i) => {
      const found = markRanges.find((r) => i >= r.start && i <= r.end);
      return {
        text,
        markIdx: found ? found.markIdx : -1,
        isMarkEnd: found ? i === found.end : false,
      };
    });
  }, [beer]);

  const r = Math.min(1, readProg / 0.9);
  const d = clamp01((r - 0.1) / 0.76) * words.length;
  const wordsRead = Math.min(words.length, Math.floor(d));

  // Determine active brewer's note
  let activeNoteIdx = 0;
  beer.marks.forEach((_, mIdx) => {
    const firstWordIdx = words.findIndex((w) => w.markIdx === mIdx);
    if (firstWordIdx >= 0 && d >= firstWordIdx + 0.35) {
      activeNoteIdx = mIdx;
    }
  });
  const activeMark = beer.marks[activeNoteIdx] ?? beer.marks[0];

  return (
    <Stage
      id="read"
      heightVh={320}
      sectionRef={sectionRef}
      front={
        <div
          style={{
            height: "100%",
            padding: "88px clamp(18px, 4vw, 56px) 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            color: "#f2ece1",
          }}
        >
          {/* Top label */}
          <div style={{ fontSize: "0.75rem", letterSpacing: "0.14em", opacity: 0.72, fontWeight: 600 }}>
            (02) READ THE CAN
          </div>

          {/* Left-side reading block */}
          <div style={{ maxWidth: 590 }}>
            <div
              className="font-serif-italic"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "#ff8c42",
                fontSize: "1.15rem",
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  transform: `rotate(${r * 180}deg)`,
                  transition: "transform 0.1s linear",
                }}
              >
                ↻
              </span>
              <span>turn it around —</span>
            </div>

            <div
              style={{
                fontSize: "0.7rem",
                letterSpacing: "0.14em",
                opacity: 0.6,
                textTransform: "uppercase",
                marginBottom: 18,
              }}
            >
              BACK OF THE {beer.canWord} CAN &nbsp;—&nbsp; {beer.style.toUpperCase()} &nbsp;—&nbsp; {beer.abv} ABV
            </div>

            {/* Word-by-word lit description */}
            <p
              className="font-serif-italic"
              style={{
                fontSize: "clamp(1.35rem, 2.7vw, 2.25rem)",
                lineHeight: 1.38,
                margin: "0 0 26px",
              }}
            >
              {words.map((w, i) => {
                const lit = clamp01(d - i);
                const cur = Math.max(0, 1 - Math.abs(d - i - 0.5) * 0.9);
                const isMark0 = w.markIdx === 0;
                const isMark1 = w.markIdx === 1;
                const isMark2 = w.markIdx === 2;

                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      marginRight: "0.28em",
                      position: "relative",
                      color:
                        isMark0 && lit > 0.4
                          ? "#16120e"
                          : cur > 0.55
                          ? "#ff8c42"
                          : lit > 0.35
                          ? "#ffffff"
                          : "rgba(242,236,225,0.22)",
                      background:
                        isMark0 && lit > 0.4 ? "#ff8c42" : "transparent",
                      padding: isMark0 ? "0 5px" : undefined,
                      borderRadius: isMark0 ? 3 : undefined,
                      fontFamily: isMark0
                        ? "var(--font-big-shoulders), sans-serif"
                        : undefined,
                      fontStyle: isMark0 ? "normal" : undefined,
                      fontWeight: isMark0 ? 900 : undefined,
                      textTransform: isMark0 ? "uppercase" : undefined,
                      borderBottom:
                        isMark1 && lit > 0.4
                          ? "2.5px solid #ff8c42"
                          : isMark2 && lit > 0.4
                          ? "1.5px dashed #ff8c42"
                          : undefined,
                      transition: "color 0.12s linear",
                    }}
                  >
                    {w.text}
                    {w.isMarkEnd && lit > 0.8 && (
                      <sup
                        style={{
                          fontSize: "0.45em",
                          color: "#ff8c42",
                          marginLeft: 2,
                          fontFamily: "var(--font-inter-tight), sans-serif",
                        }}
                      >
                        0{w.markIdx + 1}
                      </sup>
                    )}
                  </span>
                );
              })}
            </p>

            {/* Fuse progress bar */}
            <div
              style={{
                width: "100%",
                height: 2,
                background: "rgba(255,255,255,0.16)",
                position: "relative",
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  width: `${r * 100}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #ff6d1f, #ffc14d)",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    right: -4,
                    top: -3,
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#fff",
                    boxShadow: "0 0 12px #ff8c42",
                  }}
                />
              </div>
            </div>

            {/* Odometer + Brewer's note */}
            <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span className="font-display" style={{ fontSize: "2.4rem", color: "#fff" }}>
                  {String(wordsRead).padStart(2, "0")}
                </span>
                <span style={{ fontSize: "0.68rem", letterSpacing: "0.1em", opacity: 0.65 }}>
                  / {words.length}
                  <br />
                  WORDS READ
                </span>
              </div>

              <div
                style={{
                  borderLeft: "1px solid rgba(255,255,255,0.2)",
                  paddingLeft: 18,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  maxWidth: 320,
                }}
              >
                <span
                  style={{
                    background: "#ff8c42",
                    color: "#16120e",
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    padding: "3px 7px",
                    borderRadius: 999,
                    marginTop: 2,
                  }}
                >
                  0{activeNoteIdx + 1}
                </span>
                <div>
                  <div
                    className="font-serif-italic"
                    style={{ fontSize: "0.95rem", color: "#ffb26b", fontWeight: 600 }}
                  >
                    {activeMark.noteTitle}
                  </div>
                  <div style={{ fontSize: "0.82rem", opacity: 0.82, lineHeight: 1.4 }}>
                    {activeMark.note}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div />
        </div>
      }
    />
  );
}
