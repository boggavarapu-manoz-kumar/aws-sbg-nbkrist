"use client";

import React, { useState } from "react";

const PIXEL_PALETTE = ["#FF7900", "#F04491", "#B64DFF", "#168BFF", "#69E83F"];

/**
 * Interactive Bauhaus pixel square used across About, Team, and GetInTouch.
 * Shifts smoothly through the brand palette with subtle kinetic rotation on hover or click.
 */
export default function InteractivePixel({
  initialColor = "#FF7900",
  className = "",
}) {
  const startIdx = Math.max(
    0,
    PIXEL_PALETTE.findIndex(
      (c) => c.toLowerCase() === initialColor.toLowerCase()
    )
  );
  const [hovered, setHovered] = useState(false);
  const [clicks, setClicks] = useState(0);

  const colorIdx = (startIdx + clicks + (hovered ? 1 : 0)) % PIXEL_PALETTE.length;
  const activeColor = PIXEL_PALETTE[colorIdx];

  return (
    <span
      role="presentation"
      data-cursor="pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setClicks((c) => (c + 1) % PIXEL_PALETTE.length)}
      style={{
        backgroundColor: activeColor,
        boxShadow: hovered ? `0 8px 20px -4px ${activeColor}88` : "none",
      }}
      className={`inline-block cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        hovered ? "rotate-90 scale-110" : "rotate-0 scale-100"
      } ${className}`}
    />
  );
}
