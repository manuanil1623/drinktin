"use client";

import React, { useEffect, useState } from "react";

interface RefPic {
  num: string;
  file: string;
  title: string;
  group: "Hero" | "Story" | "Shop";
}

const REFERENCE_PICS: RefPic[] = [
  { num: "01", file: "01-hero-ember.png", title: "Hero — Ember", group: "Hero" },
  { num: "02", file: "02-hero-tide.png", title: "Hero — Tide", group: "Hero" },
  { num: "03", file: "03-hero-nightjar.png", title: "Hero — Nightjar", group: "Hero" },
  { num: "04", file: "04-hero-golden-hour.png", title: "Hero — Golden Hour", group: "Hero" },
  { num: "05", file: "05-hero-haze.png", title: "Hero — Haze", group: "Hero" },
  { num: "06", file: "06-hero-kokum.png", title: "Hero — Kokum", group: "Hero" },
  { num: "07", file: "07-hero-ember-garnish.png", title: "Hero — Ember with Garnish Characters", group: "Hero" },
  { num: "08", file: "08-dive-in.png", title: "01 — Dive in", group: "Story" },
  { num: "09", file: "09-read-the-can.png", title: "02 — Read the can", group: "Story" },
  { num: "10", file: "10-flavour.png", title: "03 — Flavour", group: "Story" },
  { num: "11", file: "11-ice-cold.png", title: "04 — Served ice cold", group: "Story" },
  { num: "12", file: "12-the-pour.png", title: "05 — The perfect pour", group: "Story" },
  { num: "13", file: "13-the-line-up.png", title: "06 — The line-up", group: "Story" },
  { num: "14", file: "14-six-pack-builder.png", title: "Six-pack builder", group: "Shop" },
  { num: "15", file: "15-footer.png", title: "Footer", group: "Shop" },
];

export function ReferenceGallerySection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % REFERENCE_PICS.length));
      else if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + REFERENCE_PICS.length) % REFERENCE_PICS.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  const activePic = lightboxIdx !== null ? REFERENCE_PICS[lightboxIdx] : null;

  return (
    <section
      id="gallery"
      style={{
        position: "relative",
        zIndex: 25,
        padding: "56px clamp(16px, 3.5vw, 48px) 72px",
        background: "var(--paper)",
      }}
    >
      <div style={{ maxWidth: 1360, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(22,18,14,0.6)",
              marginBottom: 8,
            }}
          >
            (07) REFERENCE ARCHIVE
          </div>
          <h2
            className="font-display vel-type"
            style={{
              margin: "0 0 8px",
              fontSize: "clamp(2.2rem, 5vw, 4rem)",
              lineHeight: 0.92,
            }}
          >
            THE{" "}
            <span
              className="font-serif-italic"
              style={{ textTransform: "none", fontWeight: 400 }}
            >
              reference
            </span>{" "}
            FRAMES
          </h2>
          <p
            className="font-serif-italic"
            style={{
              margin: 0,
              fontSize: "1.02rem",
              color: "rgba(22,18,14,0.7)",
            }}
          >
            All 15 original reference pictures, uncropped and unaltered. Click any frame to inspect full-size.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))",
            gap: 20,
          }}
        >
          {REFERENCE_PICS.map((pic, idx) => (
            <figure
              key={pic.file}
              onClick={() => setLightboxIdx(idx)}
              style={{
                margin: 0,
                borderRadius: 16,
                overflow: "hidden",
                background: "#fff",
                border: "1px solid rgba(22,18,14,0.12)",
                boxShadow: "0 10px 28px rgba(22,18,14,0.08)",
                cursor: "zoom-in",
                transition: "transform 0.25s ease, box-shadow 0.25s ease",
              }}
            >
              <img
                src={`/references/${pic.file}`}
                alt={pic.title}
                loading="lazy"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
              <figcaption
                style={{
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  borderTop: "1px solid rgba(22,18,14,0.08)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#16120e",
                }}
              >
                <span>
                  <span style={{ color: "var(--accent)", marginRight: 8 }}>{pic.num}</span>
                  {pic.title}
                </span>
                <span style={{ opacity: 0.45, fontSize: "0.72rem" }}>{pic.file}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Full-size Lightbox */}
      {activePic && lightboxIdx !== null && (
        <div
          onClick={() => setLightboxIdx(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: "rgba(16, 13, 10, 0.92)",
            backdropFilter: "blur(8px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "94vw",
              maxHeight: "86vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <img
              src={`/references/${activePic.file}`}
              alt={activePic.title}
              style={{
                maxWidth: "100%",
                maxHeight: "78vh",
                width: "auto",
                height: "auto",
                borderRadius: 10,
                boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                color: "#f2ece1",
                fontSize: "0.9rem",
              }}
            >
              <button
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + REFERENCE_PICS.length) % REFERENCE_PICS.length
                  )
                }
                style={{
                  background: "rgba(255,255,255,0.12)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 999,
                  padding: "6px 14px",
                  cursor: "pointer",
                }}
              >
                ← Prev
              </button>
              <span>
                <strong>{activePic.num}</strong> · {activePic.title}
              </span>
              <button
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % REFERENCE_PICS.length)
                }
                style={{
                  background: "rgba(255,255,255,0.12)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 999,
                  padding: "6px 14px",
                  cursor: "pointer",
                }}
              >
                Next →
              </button>
              <button
                onClick={() => setLightboxIdx(null)}
                style={{
                  background: "var(--accent)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 999,
                  padding: "6px 14px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Close ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
