"use client";

import React, { useEffect, useState } from "react";
import { BEERS } from "@/data/beers";
import { getLenis } from "@/lib/director";
import { formatINR, packPrice } from "@/lib/rig";
import { getTotalCartCount, useStore } from "@/store/useStore";

export function CartDrawer() {
  const cart = useStore((s) => s.cart);
  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const addToCart = useStore((s) => s.addToCart);
  const updateCartQty = useStore((s) => s.updateCartQty);
  const clearCart = useStore((s) => s.clearCart);
  const showToast = useStore((s) => s.showToast);

  const [selectedBeerId, setSelectedBeerId] = useState(BEERS[0].id);

  useEffect(() => {
    if (cartOpen) getLenis()?.stop();
    else getLenis()?.start();
  }, [cartOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && cartOpen) setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const entries = BEERS.filter((b) => (cart[b.id] || 0) > 0).map((b) => ({
    beer: b,
    qty: cart[b.id],
  }));
  const totalCount = getTotalCartCount(cart);
  const subtotal = entries.reduce((sum, e) => sum + e.beer.price * e.qty, 0);
  const hasSixPackDiscount = totalCount >= 6;
  const finalTotal = hasSixPackDiscount ? packPrice(subtotal) : subtotal;

  return (
    <div
      onClick={() => setCartOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 110,
        background: "rgba(22, 18, 14, 0.55)",
        backdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(440px, 100vw)",
          height: "100%",
          background: "var(--paper)",
          color: "var(--ink)",
          padding: "24px 22px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "-16px 0 48px rgba(22,18,14,0.22)",
          overflowY: "auto",
        }}
      >
        <div>
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 16,
              borderBottom: "1px solid rgba(22,18,14,0.12)",
            }}
          >
            <div>
              <span
                className="font-serif-italic"
                style={{ fontSize: "0.9rem", color: "var(--accent)" }}
              >
                your chilled stash
              </span>
              <h2 className="font-display" style={{ margin: 0, fontSize: "1.9rem" }}>
                CART ({totalCount})
              </h2>
            </div>
            <button
              onClick={() => setCartOpen(false)}
              aria-label="Close cart"
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                border: "1px solid rgba(22,18,14,0.16)",
                background: "transparent",
                fontSize: "1rem",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          {/* Quick Select & Add Beer Option */}
          <div
            style={{
              marginTop: 16,
              padding: 12,
              borderRadius: 14,
              background: "rgba(22,18,14,0.05)",
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <select
              value={selectedBeerId}
              onChange={(e) => setSelectedBeerId(e.target.value)}
              aria-label="Select a beer to add"
              style={{
                flex: 1,
                padding: "9px 10px",
                borderRadius: 10,
                border: "1px solid rgba(22,18,14,0.16)",
                background: "#fff",
                color: "#16120e",
                fontSize: "0.86rem",
                fontWeight: 600,
              }}
            >
              {BEERS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.style} ({formatINR(b.price)})
                </option>
              ))}
            </select>
            <button
              onClick={() => addToCart(selectedBeerId, 1)}
              style={{
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "9px 14px",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              + Add
            </button>
          </div>

          {/* Cart Items */}
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            {entries.length === 0 ? (
              <div
                style={{
                  padding: "40px 16px",
                  textAlign: "center",
                  opacity: 0.65,
                }}
              >
                <p className="font-serif-italic" style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>
                  No cans in the cooler yet.
                </p>
                <p style={{ fontSize: "0.84rem", margin: 0 }}>
                  Pick a beer above or add from the page!
                </p>
              </div>
            ) : (
              entries.map(({ beer, qty }) => (
                <div
                  key={beer.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: 12,
                    borderRadius: 14,
                    background: "#fff",
                    border: "1px solid rgba(22,18,14,0.08)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 32,
                        height: 48,
                        borderRadius: 6,
                        background: `linear-gradient(120deg, ${beer.colors.can} 0%, ${beer.colors.canSecondary} 100%)`,
                        borderTop: "3px solid #d7d9dc",
                        borderBottom: "3px solid #b8bcc2",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: beer.colors.labelInk,
                        fontSize: "0.62rem",
                        fontWeight: 800,
                      }}
                    >
                      {beer.num}
                    </div>
                    <div>
                      <div className="font-display" style={{ fontSize: "1.05rem" }}>
                        {beer.name}
                      </div>
                      <div style={{ fontSize: "0.75rem", opacity: 0.65 }}>
                        {beer.style} · {formatINR(beer.price)}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      aria-label={`Decrease ${beer.name}`}
                      onClick={() => updateCartQty(beer.id, -1)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        border: "1px solid rgba(22,18,14,0.2)",
                        background: "transparent",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      −
                    </button>
                    <span style={{ minWidth: 18, textAlign: "center", fontWeight: 700 }}>
                      {qty}
                    </span>
                    <button
                      aria-label={`Increase ${beer.name}`}
                      onClick={() => updateCartQty(beer.id, 1)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        border: "1px solid rgba(22,18,14,0.2)",
                        background: "transparent",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Totals */}
        <div
          style={{
            borderTop: "1px solid rgba(22,18,14,0.12)",
            paddingTop: 16,
            marginTop: 20,
          }}
        >
          {hasSixPackDiscount && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.82rem",
                color: "var(--accent)",
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              <span>6+ Can Bundle (12% off)</span>
              <span>−{formatINR(subtotal - finalTotal)}</span>
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 14,
            }}
          >
            <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>Total</span>
            <span className="font-display" style={{ fontSize: "1.7rem" }}>
              {formatINR(finalTotal)}
            </span>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {entries.length > 0 && (
              <button
                onClick={() => clearCart()}
                style={{
                  padding: "13px 16px",
                  borderRadius: 999,
                  border: "1px solid rgba(22,18,14,0.2)",
                  background: "transparent",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Clear
              </button>
            )}
            <button
              onClick={() => {
                if (totalCount === 0) {
                  showToast("Add a beer first!");
                  return;
                }
                showToast(`Order placed for ${totalCount} cans (${formatINR(finalTotal)})! Cheers!`);
                clearCart();
                setCartOpen(false);
              }}
              style={{
                flex: 1,
                padding: "13px 18px",
                borderRadius: 999,
                border: "none",
                background: "var(--accent)",
                color: "#fff",
                fontSize: "0.86rem",
                fontWeight: 700,
                letterSpacing: "0.04em",
                cursor: "pointer",
              }}
            >
              CHECKOUT →
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
