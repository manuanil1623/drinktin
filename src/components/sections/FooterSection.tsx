"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { scrollToTop } from "@/lib/director";
import { useStore } from "@/store/useStore";

function getTaproomStatus(): string {
  try {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Wed";
    const hour = parseInt(parts.find((p) => p.type === "hour")?.value ?? "16", 10);

    const openDays = ["Wed", "Thu", "Fri", "Sat", "Sun"];
    const tomorrowMap: Record<string, string> = {
      Tue: "Wed",
      Wed: "Thu",
      Thu: "Fri",
      Fri: "Sat",
      Sat: "Sun",
    };

    const isOpenDay = openDays.includes(weekday);
    if (isOpenDay && hour >= 16 && hour < 23) {
      return "Open now · till 11 pm";
    }
    if (isOpenDay && hour < 16) {
      return "Opens today at 4 pm";
    }
    if (tomorrowMap[weekday]) {
      return "Closed · opens tomorrow, 4 pm";
    }
    return "Closed · back Wednesday, 4 pm";
  } catch {
    return "Wed – Sun · 4 pm – 11 pm";
  }
}

export function FooterSection() {
  const showToast = useStore((s) => s.showToast);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [status, setStatus] = useState("Wed – Sun · 4 pm – 11 pm");
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);

  useEffect(() => {
    setStatus(getTaproomStatus());
    const id = setInterval(() => setStatus(getTaproomStatus()), 60000);
    return () => clearInterval(id);
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      showToast("Drop a valid email address first");
      return;
    }
    setJoined(true);
    setEmail("");
    showToast("You're on the Drinktin can list!");
  };

  const wordmark = "DRINKTIN".split("");

  return (
    <footer
      style={{
        position: "relative",
        background: "#16120e",
        color: "#f2ece1",
        paddingTop: 3,
        zIndex: 30,
      }}
    >
      {/* 3px Rainbow Stripe of the 6 Beer Colours */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${BEERS.map((b) => b.colors.can).join(", ")})`,
        }}
      />

      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "54px clamp(18px, 4vw, 48px) 28px" }}>
        {/* Top Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-14">
          {/* Newsletter */}
          <div className="md:col-span-6">
            <div className="font-serif-italic" style={{ color: "var(--accent)", fontSize: "1.05rem", marginBottom: 4 }}>
              fresh drops, first
            </div>
            <h3
              className="font-display"
              style={{
                margin: "0 0 18px",
                fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)",
                lineHeight: 0.95,
              }}
            >
              GET ON THE{" "}
              <span
                style={{
                  border: "1.5px solid rgba(242,236,225,0.45)",
                  padding: "1px 8px",
                  borderRadius: 6,
                }}
              >
                CAN LIST
              </span>
            </h3>

            <form
              onSubmit={handleJoin}
              style={{
                display: "flex",
                alignItems: "center",
                maxWidth: 420,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 999,
                padding: 4,
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#f2ece1",
                  padding: "10px 16px",
                  fontSize: "0.9rem",
                }}
              />
              <button
                type="submit"
                style={{
                  background: "var(--accent)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 999,
                  padding: "10px 18px",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  cursor: "pointer",
                }}
              >
                {joined ? "JOINED ✓" : "JOIN →"}
              </button>
            </form>
          </div>

          {/* Info columns */}
          <div className="md:col-span-6 grid grid-cols-3 gap-6 text-sm">
            <div>
              <div style={{ fontSize: "0.68rem", letterSpacing: "0.14em", opacity: 0.55, marginBottom: 8 }}>
                TAPROOM
              </div>
              <div style={{ lineHeight: 1.5, opacity: 0.9 }}>
                Old Airport Road
                <br />
                Bengaluru
              </div>
              <a
                href="#hero"
                onClick={(e) => {
                  e.preventDefault();
                  showToast("Old Airport Road Taproom — Bengaluru 560008");
                }}
                style={{
                  display: "inline-block",
                  marginTop: 8,
                  color: "#f2ece1",
                  opacity: 0.72,
                  textDecoration: "none",
                  fontSize: "0.8rem",
                }}
              >
                Get directions ↗
              </a>
            </div>

            <div>
              <div style={{ fontSize: "0.68rem", letterSpacing: "0.14em", opacity: 0.55, marginBottom: 8 }}>
                HOURS
              </div>
              <div style={{ lineHeight: 1.5, opacity: 0.9 }}>
                Wed – Sun
                <br />4 pm – 11 pm
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: "0.76rem",
                  color: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--accent)",
                    flexShrink: 0,
                  }}
                />
                <span>{status}</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: "0.68rem", letterSpacing: "0.14em", opacity: 0.55, marginBottom: 8 }}>
                  FOLLOW
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, opacity: 0.85 }}>
                  <span>Instagram ↗</span>
                  <span>YouTube ↗</span>
                  <span>X / Twitter ↗</span>
                </div>
              </div>

              <button
                onClick={() => scrollToTop()}
                title="Back to top"
                style={{
                  marginTop: 14,
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  border: "1px dashed rgba(242,236,225,0.4)",
                  background: "rgba(255,255,255,0.05)",
                  color: "#f2ece1",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ↑
              </button>
            </div>
          </div>
        </div>

        {/* Giant Interactive Wordmark */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            userSelect: "none",
            marginBottom: 22,
          }}
        >
          {wordmark.map((ch, idx) => {
            const dist =
              hoveredLetter === null ? 99 : Math.abs(hoveredLetter - idx);
            const near = dist <= 1;
            const beerCol = BEERS[idx % BEERS.length].colors.canSecondary;
            return (
              <span
                key={idx}
                onMouseEnter={() => setHoveredLetter(idx)}
                onMouseLeave={() => setHoveredLetter(null)}
                className="font-display ink-textured"
                style={{
                  fontSize: "clamp(3.2rem, 13.5vw, 12.2rem)",
                  lineHeight: 0.85,
                  color: near ? beerCol : "var(--accent)",
                  transform: near ? "translateY(-10px)" : "translateY(0)",
                  fontVariationSettings: `"wdth" ${near ? 132 : 100}`,
                  transition:
                    "transform 0.35s var(--ease-out), color 0.25s ease, font-variation-settings 0.35s ease",
                  cursor: "default",
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        {/* Collapsible Credits */}
        {creditsOpen && (
          <div
            style={{
              marginBottom: 16,
              padding: "14px 18px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.05)",
              fontSize: "0.78rem",
              lineHeight: 1.6,
              opacity: 0.82,
            }}
          >
            <strong>Credits:</strong> Inspired by the Drinktin tin-can scroll playbook.
            Procedural 500 ml aluminium can geometry, procedural 3D ingredients, and
            custom GLSL shaders built with Three.js, React Three Fiber, GSAP, Lenis, and
            Zustand. Drinktin is a fictional Bengaluru craft brewery.
          </div>
        )}

        {/* Legal Row */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 16,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            fontSize: "0.74rem",
            opacity: 0.72,
          }}
        >
          <span>
            © 2026 Drinktin · Brewed loud in Bengaluru.{" "}
            <em className="font-serif-italic" style={{ color: "var(--accent)" }}>
              Drink it cold, drink it fresh.
            </em>
          </span>

          <button
            onClick={() => setCreditsOpen((v) => !v)}
            style={{
              background: "transparent",
              border: "none",
              color: "#f2ece1",
              textDecoration: "underline",
              cursor: "pointer",
              fontSize: "0.74rem",
            }}
          >
            {creditsOpen ? "Hide Credits" : "Credits"}
          </button>

          <span>Please drink responsibly. For adults of legal drinking age only.</span>
        </div>
      </div>
    </footer>
  );
}
