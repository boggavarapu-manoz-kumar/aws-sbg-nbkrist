"use client";

import React, { useState } from "react";

const PALETTE = ["#F04491", "#FF7900", "#B64DFF", "#168BFF", "#69E83F"];

const INITIAL_TILES = [
  { x: "32%", y: "2%", colorIdx: 0, shape: "bow" },
  { x: "72%", y: "4%", colorIdx: 1, shape: "half" },
  { x: "16%", y: "28%", colorIdx: 2, shape: "curve" },
  { x: "52%", y: "28%", colorIdx: 3, shape: "dots" },
  { x: "72%", y: "28%", colorIdx: 4, shape: "arc" },
  { x: "72%", y: "53%", colorIdx: 1, shape: "curve" },
  { x: "52%", y: "75%", colorIdx: 0, shape: "blob" },
];

const GUIDE_BOXES = [
  { posClass: "left-0 top-0", colorIdx: 3, shape: "arc" },
  { posClass: "left-0 top-[35%]", colorIdx: 4, shape: "bow" },
  { posClass: "left-[20%] top-[55%]", colorIdx: 1, shape: "dots" },
];

function Shape({ type, active }) {
  if (type === "dots") {
    return (
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 5 }, (_, i) => (
          <i
            key={i}
            style={{ transitionDelay: `${i * 35}ms` }}
            className={`h-3 w-3 rounded-full bg-[#080808] transition-transform duration-300 ease-out ${i === 1 || i === 3
              ? active
                ? "-translate-y-1 scale-110"
                : "translate-y-1.5"
              : active
                ? "translate-y-1 scale-90"
                : ""
              }`}
          />
        ))}
      </div>
    );
  }

  if (type === "bow") {
    return (
      <div
        className={`flex h-[42%] w-[76%] transition-all duration-300 ease-out ${active ? "gap-[9px] scale-95" : "gap-[3px]"
          }`}
      >
        <i
          className={`flex-1 rounded-l-full bg-[#080808] transition-transform duration-300 ease-out ${active ? "-rotate-6" : ""
            }`}
        />
        <i
          className={`flex-1 rounded-r-full bg-[#080808] transition-transform duration-300 ease-out ${active ? "rotate-6" : ""
            }`}
        />
      </div>
    );
  }

  if (type === "half") {
    return (
      <div
        className={`h-[58%] w-[48%] rounded-l-full bg-[#080808] transition-transform duration-300 ease-out ${active ? "translate-x-[15%] scale-105" : "translate-x-[45%]"
          }`}
      />
    );
  }

  if (type === "curve") {
    return (
      <div
        className={`h-[52%] w-[52%] rounded-full border-[8px] border-[#080808] border-b-transparent border-r-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "rotate-[135deg] scale-105" : "-rotate-45"
          }`}
      />
    );
  }

  if (type === "arc") {
    return (
      <div
        className={`h-[55%] w-[55%] rounded-full border-[8px] border-b-[#080808] border-l-[#080808] border-r-transparent border-t-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "rotate-[145deg] scale-105" : "-rotate-[35deg]"
          }`}
      />
    );
  }

  return (
    <div
      className={`relative h-[25%] w-[60%] rounded-full bg-[#080808] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "rotate-[135deg] scale-110" : "rotate-45"
        }`}
    >
      <i className="absolute -right-[15%] -top-full aspect-square w-[65%] rounded-full bg-[#080808]" />
    </div>
  );
}

export default function TileArtwork() {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [hoveredGuideIdx, setHoveredGuideIdx] = useState(null);
  const [colorOffsets, setColorOffsets] = useState(() =>
    INITIAL_TILES.map(() => 0)
  );

  const cycleTileColor = (index) => {
    setColorOffsets((prev) =>
      prev.map((offset, i) => (i === index ? (offset + 1) % PALETTE.length : offset))
    );
  };

  const anyHovered = hoveredIdx !== null || hoveredGuideIdx !== null;

  return (
    <div className="relative mx-auto aspect-[1.35] w-full max-w-[560px] overflow-hidden bg-[#080808]">
      {/* Architectural Wireframe Guide Squares (expand art from left on hover) */}
      <div
        className={`pointer-events-none absolute inset-x-[6%] inset-y-[10%] transition-opacity duration-300 ${
          anyHovered ? "opacity-95" : "opacity-40"
        }`}
      >
        {GUIDE_BOXES.map((box, i) => {
          const isGuideHovered = hoveredGuideIdx === i;
          const bgColor = PALETTE[box.colorIdx];

          return (
            <button
              key={i}
              type="button"
              data-cursor="pointer"
              aria-label={`Reveal geometric tile ${i + 1}`}
              onMouseEnter={() => setHoveredGuideIdx(i)}
              onMouseLeave={() =>
                setHoveredGuideIdx((prev) => (prev === i ? null : prev))
              }
              onFocus={() => setHoveredGuideIdx(i)}
              onBlur={() =>
                setHoveredGuideIdx((prev) => (prev === i ? null : prev))
              }
              className={`pointer-events-auto absolute aspect-square w-[22%] cursor-pointer overflow-hidden border outline-none transition-colors duration-300 ${
                box.posClass
              } ${
                isGuideHovered
                  ? "border-white/40"
                  : anyHovered
                    ? "border-[#383838]"
                    : "border-[#202020]"
              }`}
              style={{
                boxShadow: isGuideHovered
                  ? `0 14px 32px -10px ${bgColor}80`
                  : "none",
              }}
            >
              <span
                aria-hidden="true"
                className="grid h-full w-full place-items-center transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  backgroundColor: bgColor,
                  clipPath: isGuideHovered
                    ? "inset(0 0% 0 0)"
                    : "inset(0 100% 0 0)",
                }}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/15 transition-opacity duration-300 ${
                    isGuideHovered ? "opacity-100" : "opacity-0"
                  }`}
                />
                <Shape type={box.shape} active={isGuideHovered} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Bauhaus Tiles */}
      {INITIAL_TILES.map((tile, i) => {
        const isHovered = hoveredIdx === i;
        // Smooth color shift on hover + persistent click-to-cycle
        const activeColorIdx =
          (tile.colorIdx + colorOffsets[i] + (isHovered ? 1 : 0)) %
          PALETTE.length;
        const bgColor = PALETTE[activeColorIdx];

        return (
          <button
            key={i}
            type="button"
            data-cursor="pointer"
            aria-label={`Interactive geometric tile ${i + 1}`}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx((prev) => (prev === i ? null : prev))}
            onFocus={() => setHoveredIdx(i)}
            onBlur={() => setHoveredIdx((prev) => (prev === i ? null : prev))}
            onClick={() => cycleTileColor(i)}
            className={`group absolute grid aspect-square w-[18%] cursor-pointer place-items-center overflow-hidden outline-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHovered
              ? "z-20 -translate-y-1 scale-[1.07] ring-1 ring-white/40"
              : anyHovered
                ? "z-10 opacity-85"
                : "z-10"
              }`}
            style={{
              left: tile.x,
              top: tile.y,
              backgroundColor: bgColor,
              boxShadow: isHovered
                ? `0 14px 32px -10px ${bgColor}80`
                : "none",
            }}
          >
            {/* Subtle top-left corner gleam on hover */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/15 transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"
                }`}
            />
            <Shape type={tile.shape} active={isHovered} />
          </button>
        );
      })}
    </div>
  );
}
