"use client";

import React from "react";
import { useStore } from "@/store/useStore";

export function Toast() {
  const toast = useStore((s) => s.toast);

  return (
    <div
      style={{
        position: "fixed",
        top: 82,
        left: "50%",
        transform: `translate(-50%, ${toast ? "0px" : "-16px"})`,
        opacity: toast ? 1 : 0,
        pointerEvents: "none",
        zIndex: 85,
        background: "#16120e",
        color: "#f2ece1",
        padding: "10px 18px",
        borderRadius: 999,
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: "0.85rem",
        fontWeight: 500,
        boxShadow: "0 12px 28px rgba(22,18,14,0.22)",
        transition: "transform 0.35s var(--ease-out), opacity 0.25s ease",
        maxWidth: "calc(100vw - 32px)",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "var(--accent)",
          flexShrink: 0,
        }}
      />
      <span>{toast?.message}</span>
    </div>
  );
}
