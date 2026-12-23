"use client";

import React from "react";

export default function HomePage() {
  return (
    <iframe
      src="/drinktin.html"
      title="Drinktin"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: "none",
        display: "block",
      }}
    />
  );
}
