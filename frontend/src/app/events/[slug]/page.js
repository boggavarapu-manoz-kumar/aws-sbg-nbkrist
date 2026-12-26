"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import RichArticleRenderer from "@/components/RichArticleRenderer";
import { api } from "@/lib/api";
import { getOptimizedEventThumbnail } from "@/lib/cloudinary";
import {
  CATEGORY_META,
  MODE_LABELS,
  formatEventDateRange,
  formatRelativeSchedule,
} from "@/lib/eventMeta";

function EventDetailContent() {
  const params = useParams();
  const rawSlug = typeof params?.slug === "string" ? params.slug : "";
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    slug = rawSlug;
  }

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    let cancelled = false;

    api
      .getEvent(slug, controller.signal)
      .then((data) => {
        if (cancelled) return;
        setEvent(data);
        setNotFound(false);
        setError("");
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        if (err?.status === 404) {
          setNotFound(true);
        } else {
          setError(err?.message || "Could not load this event right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [slug]);

  const handleCopyLink = async () => {
    const canonicalSlug = event?.slug || slug;
    const shareUrl = `${window.location.origin}/events/${encodeURIComponent(canonicalSlug)}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">
        <header className="sticky top-0 z-40 border-b border-[#1f1f1f] bg-[#080808]/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link
              href="/#events"
              className="font-mono text-xs text-[#9a9a9a] transition-colors hover:text-white"
            >
              &lt;- Back to Events
            </Link>
            <span className="font-mono text-xs tracking-wider text-[#666666]">
              AWS SBG · NBKRIST
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="h-4 w-48 animate-pulse rounded bg-[#161616]" />
          <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-[#181818]" />
          <div className="mt-8 aspect-[16/9] w-full animate-pulse rounded-lg bg-[#141414]" />
        </main>
      </div>
    );
  }

  if (notFound || error || !event) {
    return (
      <div className="flex min-h-screen flex-col bg-[#080808] text-[#f5f5f5]">
        <header className="border-b border-[#1f1f1f]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link
              href="/#events"
              className="font-mono text-xs text-[#9a9a9a] transition-colors hover:text-white"
            >
              &lt;- Back to Events
            </Link>
            <span className="font-mono text-xs tracking-wider text-[#666666]">
              AWS SBG · NBKRIST
            </span>
          </div>
        </header>

        <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#ff7900]">
            {notFound ? "404 · Event Not Found" : "Service Unavailable"}
          </span>
          <h1 className="mt-3 font-mono text-2xl text-white sm:text-3xl">
            {notFound
              ? "This event page does not exist"
              : "Unable to load event"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#9a9a9a]">
            {notFound
              ? "The event may have been removed or is not published yet."
              : error}
          </p>
          <Link
            href="/#events"
            className="mt-7 inline-flex items-center gap-2 rounded border border-white bg-white px-5 py-2.5 font-mono text-xs font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white"
          >
            <span>&lt;- Browse All Events</span>
          </Link>
        </main>
      </div>
    );
  }

  const categoryLabel = CATEGORY_META[event.category]?.label || event.category;
  const { dateLabel, timeLabel } = formatEventDateRange(
    event.startTime,
    event.endTime
  );
  const relative = formatRelativeSchedule(
    event.startTime,
    event.endTime,
    event.status
  );
  const isOngoing = event.status === "ongoing";
  const isPast = event.status === "past";
  const bannerSrc =
    !imgFailed && event.bannerUrl
      ? getOptimizedEventThumbnail(event.bannerUrl, {
        width: 1600,
        height: 900,
      })
      : "";

  return (
    <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">
      {/* Clean Sticky Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[#1f1f1f] bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/#events"
            className="group inline-flex items-center gap-2 font-mono text-xs text-[#b6b6b6] transition-colors hover:text-white"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              &lt;-
            </span>
            <span>All Events</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="cursor-pointer rounded border border-[#2a2a2a] bg-[#111111] px-3 py-1.5 font-mono text-[11px] text-[#b6b6b6] transition-colors hover:border-white hover:text-white"
            >
              {copied ? "Link Copied" : "Share Link"}
            </button>

            <a
              href={event.meetupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded border border-white bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white sm:inline-flex"
            >
              <span>{isPast ? "Meetup Page" : "Register on Meetup"}</span>
              <span aria-hidden="true">-&gt;</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-14">
        {/* Editorial Hero Header */}
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            {isOngoing ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#69E83F]">
                <span className="h-2 w-2 rounded-full bg-[#69E83F] animate-pulse" />
                LIVE NOW
              </span>
            ) : isPast ? (
              <span className="text-[#737373]">COMPLETED</span>
            ) : (
              <span className="text-[#ff7900]">UPCOMING</span>
            )}
            <span className="text-[#353535]">/</span>
            <span className="uppercase tracking-wider text-[#d4d4d4]">
              {categoryLabel}
            </span>
            <span className="text-[#353535]">/</span>
            <span className="text-[#8c8c8c]">
              {MODE_LABELS[event.mode] || event.mode}
            </span>
            <span className="text-[#353535]">/</span>
            <span className="text-[#8c8c8c]">{relative}</span>
          </div>

          <h1 className="mt-4 font-mono text-3xl font-medium leading-tight tracking-wide text-white sm:text-4xl lg:text-5xl">
            {event.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#b6b6b6] sm:text-lg">
            {event.shortDescription}
          </p>
        </div>

        {/* High-Clarity 16:9 Banner */}
        {bannerSrc && (
          <div className="mt-8 overflow-hidden rounded-lg border border-[#242424] bg-[#0c0c0c]">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <img
                src={bannerSrc}
                alt={event.title}
                decoding="async"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* 2-Column Article + Sticky Details Sidebar */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Full Formatted Article */}
          <article className="lg:col-span-8">
            <div className="border-b border-[#1f1f1f] pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8c8c8c]">
                About This Event
              </span>
            </div>

            <div className="mt-5">
              <RichArticleRenderer content={event.description} />
            </div>

            {/* Topics */}
            {event.tags?.length > 0 && (
              <div className="mt-10 border-t border-[#1f1f1f] pt-6">
                <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6e6e6e]">
                  Topics Covered
                </span>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-[#b6b6b6]">
                  {event.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && <span className="text-[#353535]">/</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Right: Sticky Event Pass & Meetup Registration Card */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-lg border border-[#262626] bg-[#0d0d0d] p-6">
              <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff7900]">
                  Session Pass
                </span>
                <span className="font-mono text-[11px] text-[#737373]">
                  AWS SBG · NBKRIST
                </span>
              </div>

              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                    Date &amp; Time
                  </dt>
                  <dd className="mt-1 font-mono text-sm text-white">
                    {dateLabel}
                  </dd>
                  {timeLabel && (
                    <dd className="mt-0.5 font-mono text-xs text-[#9a9a9a]">
                      {timeLabel}
                    </dd>
                  )}
                </div>

                <div className="border-t border-[#1a1a1a] pt-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                    Location
                  </dt>
                  <dd className="mt-1 text-sm text-white">{event.venue}</dd>
                  <dd className="mt-0.5 font-mono text-xs text-[#8c8c8c]">
                    Format: {MODE_LABELS[event.mode] || event.mode}
                  </dd>
                </div>

                {event.speaker && (
                  <div className="border-t border-[#1a1a1a] pt-4">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                      Speaker / Host
                    </dt>
                    <dd className="mt-1 text-sm text-white">{event.speaker}</dd>
                  </div>
                )}

                {event.capacity && (
                  <div className="border-t border-[#1a1a1a] pt-4">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                      Capacity
                    </dt>
                    <dd className="mt-1 font-mono text-sm text-white">
                      {event.capacity} seats
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-6 space-y-2.5 border-t border-[#1f1f1f] pt-5">
                <a
                  href={event.meetupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded border border-white bg-white px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white"
                >
                  <span>
                    {isPast ? "View on Meetup.com" : "Register on Meetup.com"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    -&gt;
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded border border-[#2b2b2b] bg-[#121212] px-4 py-2.5 font-mono text-xs text-[#b6b6b6] transition-colors hover:border-white hover:text-white"
                >
                  {copied ? "Copied Event URL" : "Copy Shareable Event Link"}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080808] font-mono text-xs tracking-widest text-[#8c8c8c]">
          LOADING EVENT...
        </div>
      }
    >
      <EventDetailContent />
    </Suspense>
  );
}
