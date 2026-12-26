"use client";

import React, { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="menuitem"], label, select, summary, [data-cursor="pointer"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';
const TEXT_CONTENT_SELECTOR =
  'p, h1, h2, h3, h4, h5, h6, li, blockquote, code, pre, td, th, dt, dd, [data-cursor="text"]';

/**
 * Clean, zero-lag custom pointer icon:
 * - Outer wrapper only translates to (x, y) on pointermove (0ms lag, exact tip hotspot)
 * - Crisp SVG arrow icon with dark outline for contrast on both dark and bright tiles
 * - Subtle AWS-orange accent on interactive hover and slight press feedback
 * - Automatically yields to native I-beam inside text inputs/editors
 */
export default function PrecisionCursor() {
  const posRef = useRef(null);
  const iconRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!finePointer) return;

    const pos = posRef.current;
    const icon = iconRef.current;
    if (!pos || !icon) return;

    document.documentElement.classList.add("has-precision-cursor");

    let visible = false;
    let hovered = false;
    let textHovered = false;
    let pressed = false;
    let inTextInput = false;

    const applyStates = () => {
      pos.style.opacity = visible && !inTextInput ? "1" : "0";
      icon.dataset.hover = hovered ? "true" : "false";
      icon.dataset.text = textHovered ? "true" : "false";
      icon.dataset.pressed = pressed ? "true" : "false";
    };

    const onPointerMove = (e) => {
      pos.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      if (!visible) {
        visible = true;
      }

      const el = e.target instanceof Element ? e.target : null;
      const nextTextInput = Boolean(el?.closest(TEXT_INPUT_SELECTOR));
      const nextHover =
        !nextTextInput && Boolean(el?.closest(INTERACTIVE_SELECTOR));
      const nextTextHover =
        !nextTextInput &&
        !nextHover &&
        Boolean(el?.closest(TEXT_CONTENT_SELECTOR));

      if (
        nextTextInput !== inTextInput ||
        nextHover !== hovered ||
        nextTextHover !== textHovered
      ) {
        inTextInput = nextTextInput;
        hovered = nextHover;
        textHovered = nextTextHover;
        applyStates();
      } else if (pos.style.opacity !== "1" && !inTextInput) {
        applyStates();
      }
    };

    const onPointerDown = () => {
      pressed = true;
      applyStates();
    };

    const onPointerUp = () => {
      pressed = false;
      applyStates();
    };

    const onPointerLeave = () => {
      visible = false;
      pressed = false;
      applyStates();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      document.documentElement.classList.remove("has-precision-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <div ref={posRef} className="precision-cursor-anchor">
        <div ref={iconRef} className="precision-cursor-icon">
          {/* Default arrow pointer */}
          <svg
            className="cursor-svg cursor-svg-arrow"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M4 3L19 11.5L12 13.2L8.8 20L4 3Z"
              fill="#ffffff"
              stroke="#080808"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>

          {/* Clean pointing hand on interactive elements */}
          <svg
            className="cursor-svg cursor-svg-hand"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M9 11.5V4.5C9 3.67 9.67 3 10.5 3C11.33 3 12 3.67 12 4.5V10.5M12 9.5C12 8.67 12.67 8 13.5 8C14.33 8 15 8.67 15 9.5V11M15 10.2C15 9.37 15.67 8.7 16.5 8.7C17.33 8.7 18 9.37 18 10.2V11.5M18 11.2C18 10.54 18.54 10 19.2 10C19.86 10 20.4 10.54 20.4 11.2V15.5C20.4 18.81 17.71 21.5 14.4 21.5H12.2C10.43 21.5 8.77 20.66 7.72 19.23L5.15 15.72C4.66 15.05 4.81 14.11 5.48 13.62C6.09 13.17 6.94 13.26 7.45 13.82L9 15.5V11.5Z"
              fill="#ffffff"
              stroke="#080808"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Clean I-beam on selectable text */}
          <svg
            className="cursor-svg cursor-svg-text"
            width="18"
            height="22"
            viewBox="0 0 18 22"
            fill="none"
          >
            <path
              d="M6 3H12M6 19H12M9 3V19"
              stroke="#080808"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M6 3H12M6 19H12M9 3V19"
              stroke="#ffffff"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
