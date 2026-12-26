"use client";

import React, { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="menuitem"], label, select, summary, [data-cursor="pointer"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/**
 * Pixel-accurate Architectural Diamond + 4-Corner Reticle cursor:
 * - Outer wrappers ONLY translate3d(x, y, 0) so rotation never skews pointer coordinates
 * - Core diamond updates synchronously on pointermove (0ms lag, exact click hotspot)
 * - Outer 4-corner reticle tracks with ultra-tight 0.58 damping (zero gap/clumsiness)
 * - Automatically yields to native I-beam inside text inputs/editors
 */
export default function PrecisionCursor() {
  const dotPosRef = useRef(null);
  const ringPosRef = useRef(null);
  const dotVisualRef = useRef(null);
  const ringVisualRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) return;

    const dotPos = dotPosRef.current;
    const ringPos = ringPosRef.current;
    const dotVisual = dotVisualRef.current;
    const ringVisual = ringVisualRef.current;
    if (!dotPos || !ringPos || !dotVisual || !ringVisual) return;

    document.documentElement.classList.add("has-precision-cursor");

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let selecting = false;
    let inTextInput = false;
    let rafId = 0;

    const applyStates = () => {
      const showCustom = visible && !inTextInput;
      dotPos.style.opacity = showCustom ? "1" : "0";
      ringPos.style.opacity = showCustom && !selecting ? "1" : "0";

      const h = hovered ? "true" : "false";
      const p = pressed ? "true" : "false";
      const s = selecting ? "true" : "false";
      dotVisual.dataset.hover = h;
      dotVisual.dataset.pressed = p;
      dotVisual.dataset.selecting = s;
      ringVisual.dataset.hover = h;
      ringVisual.dataset.pressed = p;
    };

    const tick = () => {
      const dx = targetX - ringX;
      const dy = targetY - ringY;
      if (Math.abs(dx) < 0.35 && Math.abs(dy) < 0.35) {
        ringX = targetX;
        ringY = targetY;
      } else {
        ringX += dx * 0.58;
        ringY += dy * 0.58;
      }

      ringPos.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      // Instant 0ms tracking for the exact click hotspot
      dotPos.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        ringPos.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        visible = true;
      }

      const el = e.target instanceof Element ? e.target : null;
      const nextText = Boolean(el?.closest(TEXT_INPUT_SELECTOR));
      const nextHover = !nextText && Boolean(el?.closest(INTERACTIVE_SELECTOR));
      const hasSelection =
        pressed &&
        !nextText &&
        (window.getSelection()?.toString().length || 0) > 0;

      if (
        nextText !== inTextInput ||
        nextHover !== hovered ||
        hasSelection !== selecting
      ) {
        inTextInput = nextText;
        hovered = nextHover;
        selecting = hasSelection;
        applyStates();
      } else if (dotPos.style.opacity !== "1" && !inTextInput) {
        applyStates();
      }
    };

    const onPointerDown = () => {
      pressed = true;
      applyStates();
    };

    const onPointerUp = () => {
      pressed = false;
      selecting = false;
      applyStates();
    };

    const onPointerLeave = () => {
      visible = false;
      pressed = false;
      selecting = false;
      applyStates();
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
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
      {/* Outer position wrappers: ONLY translate3d(x, y, 0), zero rotation */}
      <div ref={ringPosRef} className="precision-cursor-anchor">
        <div ref={ringVisualRef} className="precision-cursor-reticle">
          <span className="reticle-corner reticle-tl" />
          <span className="reticle-corner reticle-tr" />
          <span className="reticle-corner reticle-bl" />
          <span className="reticle-corner reticle-br" />
        </div>
      </div>

      <div ref={dotPosRef} className="precision-cursor-anchor">
        <div ref={dotVisualRef} className="precision-cursor-diamond" />
      </div>
    </div>
  );
}
