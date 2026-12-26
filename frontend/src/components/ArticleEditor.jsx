"use client";

import React, { useRef, useState } from "react";
import RichArticleRenderer from "./RichArticleRenderer";

const MAX_LENGTH = 12000;

const TOOLBAR_GROUPS = [
  [
    { id: "bold", label: "B", title: "Bold (Ctrl+B)", className: "font-bold" },
    {
      id: "italic",
      label: "I",
      title: "Italic (Ctrl+I)",
      className: "italic font-serif",
    },
    {
      id: "bold-italic",
      label: "BI",
      title: "Bold Italic",
      className: "font-bold italic",
    },
    {
      id: "strike",
      label: "S",
      title: "Strikethrough",
      className: "line-through",
    },
  ],
  [
    { id: "h2", label: "H2", title: "Section Heading" },
    { id: "h3", label: "H3", title: "Subheading" },
  ],
  [
    { id: "ul", label: "• List", title: "Bullet List" },
    { id: "ol", label: "1. List", title: "Numbered List" },
    { id: "quote", label: "Quote", title: "Callout Quote" },
  ],
  [
    { id: "code", label: "</>", title: "Inline Code" },
    { id: "link", label: "Link", title: "Insert Link (Ctrl+K)" },
    { id: "divider", label: "—", title: "Horizontal Divider" },
  ],
];

export default function ArticleEditor({
  value = "",
  onChange,
  placeholder = "Write your full event article, agenda, prerequisites, and takeaways...",
  error = "",
}) {
  const textareaRef = useRef(null);
  const [tab, setTab] = useState("write"); // "write" | "preview"

  const applyEdit = (nextValue, selStart, selEnd) => {
    onChange?.(nextValue);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(selStart, selEnd);
    });
  };

  const wrapSelection = (before, after = before, fallbackText = "text") => {
    const el = textareaRef.current;
    if (!el) return;
    if (tab !== "write") setTab("write");

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const inner = selected || fallbackText;

    // Toggle off if already wrapped
    if (
      selected &&
      value.slice(Math.max(0, start - before.length), start) === before &&
      value.slice(end, end + after.length) === after
    ) {
      const unwrapped =
        value.slice(0, start - before.length) +
        selected +
        value.slice(end + after.length);
      applyEdit(
        unwrapped,
        start - before.length,
        end - before.length
      );
      return;
    }

    const next =
      value.slice(0, start) + before + inner + after + value.slice(end);
    const nextStart = start + before.length;
    const nextEnd = nextStart + inner.length;
    applyEdit(next, nextStart, nextEnd);
  };

  const prefixLines = (prefix, fallbackText = "List item") => {
    const el = textareaRef.current;
    if (!el) return;
    if (tab !== "write") setTab("write");

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);

    if (!selected) {
      const needsNewline = start > 0 && value[start - 1] !== "\n";
      const insert = `${needsNewline ? "\n" : ""}${prefix}${fallbackText}`;
      const next = value.slice(0, start) + insert + value.slice(end);
      const cursorStart =
        start + (needsNewline ? 1 : 0) + prefix.length;
      applyEdit(next, cursorStart, cursorStart + fallbackText.length);
      return;
    }

    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const block = value.slice(lineStart, end);
    const transformed = block
      .split("\n")
      .map((line, idx) => {
        if (prefix === "1. ") {
          return `${idx + 1}. ${line.replace(/^\d+\.\s+/, "")}`;
        }
        return line.startsWith(prefix) ? line.slice(prefix.length) : `${prefix}${line}`;
      })
      .join("\n");

    const next = value.slice(0, lineStart) + transformed + value.slice(end);
    applyEdit(next, lineStart, lineStart + transformed.length);
  };

  const insertLink = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || "Resource title";
    const snippet = `[${selected}](https://)`;
    const next = value.slice(0, start) + snippet + value.slice(end);
    const urlStart = start + selected.length + 3;
    const urlEnd = urlStart + "https://".length;
    applyEdit(next, urlStart, urlEnd);
  };

  const insertDivider = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const insert = `${start > 0 && value[start - 1] !== "\n" ? "\n" : ""}\n---\n\n`;
    const next = value.slice(0, start) + insert + value.slice(end);
    const pos = start + insert.length;
    applyEdit(next, pos, pos);
  };

  const handleKeyDown = (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;

    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      wrapSelection("**", "**", "bold text");
    } else if (key === "i") {
      e.preventDefault();
      wrapSelection("*", "*", "italic text");
    } else if (key === "k") {
      e.preventDefault();
      insertLink();
    }
  };

  const handleToolbarAction = (actionId) => {
    switch (actionId) {
      case "bold":
        wrapSelection("**", "**", "bold text");
        break;
      case "italic":
        wrapSelection("*", "*", "italic text");
        break;
      case "bold-italic":
        wrapSelection("***", "***", "emphasized text");
        break;
      case "strike":
        wrapSelection("~~", "~~", "strikethrough");
        break;
      case "h2":
        prefixLines("## ", "Section Heading");
        break;
      case "h3":
        prefixLines("### ", "Subheading");
        break;
      case "ul":
        prefixLines("- ", "Key point");
        break;
      case "ol":
        prefixLines("1. ", "Step");
        break;
      case "quote":
        prefixLines("> ", "Important note or highlight");
        break;
      case "code":
        wrapSelection("`", "`", "aws s3 ls");
        break;
      case "link":
        insertLink();
        break;
      case "divider":
        insertDivider();
        break;
      default:
        break;
    }
  };

  return (
    <div
      className={`overflow-hidden rounded border bg-[#121212] transition-colors ${
        error
          ? "border-[#F04491]/60"
          : "border-[#2a2a2a] focus-within:border-white"
      }`}
    >
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222222] bg-[#0e0e0e] px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {TOOLBAR_GROUPS.map((group, gIdx) => (
            <React.Fragment key={gIdx}>
              {gIdx > 0 && (
                <span
                  aria-hidden="true"
                  className="mx-1 h-4 w-px bg-[#262626]"
                />
              )}
              {group.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  title={btn.title}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToolbarAction(btn.id)}
                  disabled={tab === "preview"}
                  className={`cursor-pointer rounded px-2 py-1 font-mono text-[11px] text-[#b6b6b6] transition-colors hover:bg-[#1c1c1c] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 ${
                    btn.className || ""
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>

        {/* Write / Preview Switcher */}
        <div className="flex items-center rounded border border-[#262626] bg-[#141414] p-0.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`cursor-pointer rounded-xs px-2 py-0.5 transition-colors ${
              tab === "write"
                ? "bg-white font-semibold text-[#080808]"
                : "text-[#8c8c8c] hover:text-white"
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`cursor-pointer rounded-xs px-2 py-0.5 transition-colors ${
              tab === "preview"
                ? "bg-white font-semibold text-[#080808]"
                : "text-[#8c8c8c] hover:text-white"
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* Editor or Live Article Preview */}
      {tab === "write" ? (
        <textarea
          ref={textareaRef}
          rows={8}
          required
          maxLength={MAX_LENGTH}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block w-full resize-y bg-transparent px-3.5 py-3 font-sans text-sm leading-relaxed text-white placeholder-[#525252] outline-none"
        />
      ) : (
        <div className="min-h-[196px] bg-[#0c0c0c] px-4 py-3.5">
          <RichArticleRenderer content={value} />
        </div>
      )}

      {/* Subtle Footer Hint & Counter */}
      <div className="flex items-center justify-between border-t border-[#1c1c1c] bg-[#0d0d0d] px-3 py-1.5 font-mono text-[10px] text-[#666666]">
        <span>Shortcuts: Ctrl+B bold · Ctrl+I italic · Ctrl+K link</span>
        <span>
          {value.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
