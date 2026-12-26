"use client";

import React from "react";

function isSafeHref(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

/**
 * Pure React inline tokenizer: supports ***bold italic***, **bold**, *italic*,
 * ~~strike~~, `code`, and [label](https://url) without dangerouslySetInnerHTML.
 */
function renderInline(text, keyPrefix = "in") {
  if (!text) return null;

  const pattern =
    /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\n]+\*|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

  const nodes = [];
  let lastIndex = 0;
  let match;
  let tokenIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith("***") && token.endsWith("***")) {
      nodes.push(
        <strong key={key} className="font-semibold italic text-white">
          {token.slice(3, -3)}
        </strong>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key} className="italic text-[#e8e8e8]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(
        <del key={key} className="text-[#737373] line-through">
          {token.slice(2, -2)}
        </del>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-[#2a2a2a] bg-[#161616] px-1.5 py-0.5 font-mono text-[0.85em] text-[#ffb84d]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && isSafeHref(linkMatch[2].trim())) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2].trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#ff7900] underline decoration-[#ff7900]/50 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Editorial article renderer for event descriptions.
 * Supports headings (## / ###), bullet & numbered lists, blockquotes, dividers, and inline styles.
 */
export default function RichArticleRenderer({ content = "", className = "" }) {
  if (!content || !content.trim()) {
    return (
      <p className="font-mono text-xs text-[#666666]">
        No article content yet.
      </p>
    );
  }

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal divider
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-5 border-t border-[#242424]" />
      );
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h5
          key={`h3-${i}`}
          className="mt-5 font-mono text-sm font-semibold tracking-wide text-white"
        >
          {renderInline(trimmed.slice(4), `h3-${i}`)}
        </h5>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      const text = trimmed.startsWith("## ")
        ? trimmed.slice(3)
        : trimmed.slice(2);
      blocks.push(
        <h4
          key={`h2-${i}`}
          className="mt-6 border-b border-[#1f1f1f] pb-1.5 font-mono text-base font-semibold tracking-wide text-white"
        >
          {renderInline(text, `h2-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines = [];
      const startIdx = i;
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${startIdx}`}
          className="my-4 border-l-2 border-[#ff7900] bg-[#121212] py-2.5 pl-4 pr-3 text-sm italic leading-relaxed text-[#cfcfcf]"
        >
          {quoteLines.map((qLine, qIdx) => (
            <p key={qIdx} className={qIdx > 0 ? "mt-1.5" : ""}>
              {renderInline(qLine, `bq-${startIdx}-${qIdx}`)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      const startIdx = i;
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${startIdx}`}
          className="my-3 space-y-1.5 pl-5 text-sm leading-relaxed text-[#d4d4d4] list-disc marker:text-[#ff7900]"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item, `ul-${startIdx}-${itemIdx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      const startIdx = i;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${startIdx}`}
          className="my-3 space-y-1.5 pl-5 text-sm leading-relaxed text-[#d4d4d4] list-decimal marker:font-mono marker:text-xs marker:text-[#ff7900]"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item, `ol-${startIdx}-${itemIdx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (group consecutive plain lines)
    const paraLines = [];
    const startIdx = i;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3}\s+|>\s+|[-*•]\s+|\d+\.\s+|-{3,}|\*{3,}|_{3,})/.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${startIdx}`}
        className="my-3 text-sm leading-relaxed text-[#d4d4d4]"
      >
        {paraLines.map((line, lIdx) => (
          <React.Fragment key={lIdx}>
            {lIdx > 0 && <br />}
            {renderInline(line, `p-${startIdx}-${lIdx}`)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-1 ${className}`}>{blocks}</div>;
}
