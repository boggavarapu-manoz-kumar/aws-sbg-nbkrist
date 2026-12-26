"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import PageContainer from "./PageContainer";
import Reveal from "./Reveal";
import { api } from "@/lib/api";
import { getOptimizedEventThumbnail } from "@/lib/cloudinary";
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  MODE_LABELS,
  MODE_OPTIONS,
  STATUS_TABS,
  formatRelativeSchedule,
} from "@/lib/eventMeta";

function parseDateParts(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return { month: "TBA", day: "--", weekday: "---", time: "TBA" };
  }
  return {
    month: new Intl.DateTimeFormat("en-US", { month: "short" })
      .format(d)
      .toUpperCase(),
    day: String(d.getDate()).padStart(2, "0"),
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short" })
      .format(d)
      .toUpperCase(),
    time: new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d),
  };
}

function EventThumbnailFrame({
  bannerUrl,
  title,
  categoryLabel,
  indexLabel,
  dateParts,
  status,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src =
    !imgFailed && bannerUrl
      ? getOptimizedEventThumbnail(bannerUrl, { width: 1280, height: 720 })
      : "";

  const isOngoing = status === "ongoing";
  const isPast = status === "past";

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#222222] bg-[#0a0a0a]">
      {src ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="relative flex h-full w-full flex-col justify-between bg-[#0a0a0a] p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, #1b1b1b 1px, transparent 1px), linear-gradient(to bottom, #1b1b1b 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#5c5c5c]">
            <span>AWS SBG · NBKRIST</span>
            <span>{indexLabel}</span>
          </div>
          <div className="relative z-10 flex items-end justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#8c8c8c]">
              {categoryLabel}
            </span>
            <span className="h-2.5 w-2.5 bg-[#ff7900]" />
          </div>
        </div>
      )}

      {/* Floating Date Stamp (top-left) */}
      {dateParts && (
        <div className="absolute left-3 top-3 flex items-center gap-2 rounded border border-[#2c2c2c] bg-[#080808]/90 px-2.5 py-1.5 backdrop-blur-sm">
          <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#ff7900]">
            {dateParts.month}
          </span>
          <span className="font-mono text-sm font-semibold leading-none text-white">
            {dateParts.day}
          </span>
          <span className="hidden font-mono text-[10px] text-[#9a9a9a] sm:inline">
            · {dateParts.time}
          </span>
        </div>
      )}

      {/* Floating Status Marker (top-right) */}
      {status && (
        <div className="absolute right-3 top-3 rounded border border-[#2c2c2c] bg-[#080808]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] backdrop-blur-sm">
          {isOngoing ? (
            <span className="inline-flex items-center gap-1.5 text-[#69E83F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#69E83F] animate-pulse" />
              LIVE NOW
            </span>
          ) : isPast ? (
            <span className="text-[#8c8c8c]">COMPLETED</span>
          ) : (
            <span className="text-white">UPCOMING</span>
          )}
        </div>
      )}

      {/* Subtle Hover Cue Chip (bottom-right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 translate-y-1 rounded border border-[#3a3a3a] bg-[#080808]/90 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
      >
        OPEN EVENT -&gt;
      </div>
    </div>
  );
}

function EventPassSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#222222] bg-[#0c0c0c]">
      <div className="aspect-[16/9] w-full animate-pulse bg-[#141414]" />
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="h-3 w-36 animate-pulse rounded bg-[#1a1a1a]" />
        <div className="h-6 w-4/5 animate-pulse rounded bg-[#1a1a1a]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#151515]" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#151515]" />
        <div className="mt-4 h-9 w-40 animate-pulse rounded bg-[#1a1a1a]" />
      </div>
    </div>
  );
}

export default function Events() {
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [mode, setMode] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [events, setEvents] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    ongoing: 0,
    upcoming: 0,
    past: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    api
      .listEvents(
        { status, category, mode, q: debouncedQuery },
        controller.signal
      )
      .then((data) => {
        if (cancelled) return;
        setEvents(data.items || []);
        if (data.counts) {
          setCounts(data.counts);
        }
        setError("");
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        setError(
          err?.message || "Could not load events right now. Please retry."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [status, category, mode, debouncedQuery, reloadTick]);

  const hasActiveFilters =
    status !== "all" ||
    category !== "all" ||
    mode !== "all" ||
    debouncedQuery !== "";

  const resetFilters = () => {
    setStatus("all");
    setCategory("all");
    setMode("all");
    setSearchInput("");
    setDebouncedQuery("");
  };

  return (
    <PageContainer id="events" className="flex flex-col justify-center gap-10">
      {/* Clean Editorial Header */}
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#ff7900]" />
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff7900]">
              Events &amp; Sessions
            </span>
          </div>
          <h2 className="mt-3 font-mono text-3xl tracking-wide text-white sm:text-4xl lg:text-5xl">
            Community Schedule
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#b6b6b6] sm:text-lg">
            Hands-on AWS workshops, builder jams, and campus sessions at
            NBKRIST. Click any event for the full agenda and Meetup RSVP.
          </p>
        </div>

        <a
          href="https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex w-fit items-center gap-2 border-b border-[#353535] pb-1.5 font-mono text-xs tracking-wider text-[#b6b6b6] transition-colors hover:border-white hover:text-white"
        >
          <span>MEETUP CHAPTER</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            -&gt;
          </span>
        </a>
      </Reveal>

      {/* Quiet Editorial Filter Bar */}
      <div className="flex flex-col gap-5 border-y border-[#222222] py-4">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter events by status"
            className="flex flex-wrap items-center gap-6"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = status === tab.id;
              const tabCount = counts[tab.id] ?? 0;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setStatus(tab.id)}
                  className={`group relative inline-flex cursor-pointer items-baseline gap-1.5 py-1.5 font-mono text-sm transition-colors duration-200 ${
                    isActive ? "text-white" : "text-[#8c8c8c] hover:text-white"
                  }`}
                >
                  {tab.id === "ongoing" && tabCount > 0 && (
                    <span className="mr-0.5 inline-block h-1.5 w-1.5 self-center rounded-full bg-[#69E83F] animate-pulse" />
                  )}
                  <span>{tab.label}</span>
                  <sup className="font-mono text-[10px] text-[#666666]">
                    {String(tabCount).padStart(2, "0")}
                  </sup>
                  <span
                    className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#ff7900] transition-transform duration-300 ease-out ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100 group-hover:bg-white/50"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 border-b border-[#2e2e2e] pb-1.5 focus-within:border-white sm:w-56">
              <svg
                className="h-3.5 w-3.5 shrink-0 text-[#6e6e6e]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search events..."
                aria-label="Search events"
                className="w-full bg-transparent font-mono text-xs text-white placeholder-[#666666] outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  className="cursor-pointer font-mono text-[10px] text-[#8c8c8c] hover:text-white"
                >
                  CLR
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by topic"
                className="cursor-pointer rounded border border-[#262626] bg-[#0e0e0e] px-2.5 py-1.5 font-mono text-xs text-[#cfcfcf] outline-none transition-colors hover:border-[#454545] focus:border-white"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#0e0e0e]">
                    {cat.label}
                  </option>
                ))}
              </select>

              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                aria-label="Filter by format"
                className="cursor-pointer rounded border border-[#262626] bg-[#0e0e0e] px-2.5 py-1.5 font-mono text-xs text-[#cfcfcf] outline-none transition-colors hover:border-[#454545] focus:border-white"
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#0e0e0e]">
                    {opt.label}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer px-2 py-1 font-mono text-[11px] text-[#ff7900] transition-colors hover:text-white"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col items-start justify-between gap-4 rounded border border-[#3a202c] bg-[#120b0e] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-sm text-white">
              Unable to reach the Events service
            </p>
            <p className="mt-1 text-xs text-[#b6b6b6]">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadTick((n) => n + 1);
            }}
            className="cursor-pointer rounded border border-white px-4 py-2 font-mono text-xs text-white transition-colors hover:bg-white hover:text-[#080808]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Full-Card Clickable Event Passes (navigate to /events/[slug]) */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <EventPassSkeleton />
          <EventPassSkeleton />
        </div>
      ) : events.length === 0 && !error ? (
        <div className="flex flex-col items-center justify-center rounded border border-dashed border-[#262626] bg-[#0b0b0b] px-6 py-16 text-center">
          <p className="font-mono text-base text-white">
            No matching events found
          </p>
          <p className="mt-2 max-w-md text-sm text-[#8c8c8c]">
            {hasActiveFilters
              ? "Try switching tabs or clearing your active search and filters."
              : "Upcoming AWS Student Builder Group sessions will be posted here soon."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded border border-white bg-white px-4 py-2 font-mono text-xs font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white"
            >
              Show All Events
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {events.map((ev, idx) => {
            const categoryLabel =
              CATEGORY_META[ev.category]?.label || ev.category;
            const dateParts = parseDateParts(ev.startTime);
            const relative = formatRelativeSchedule(
              ev.startTime,
              ev.endTime,
              ev.status
            );
            const isPast = ev.status === "past";
            const indexLabel = `EV-${String(idx + 1).padStart(2, "0")}`;
            const eventHref = `/events/${encodeURIComponent(ev.slug)}`;

            return (
              <article
                key={ev.id}
                style={{ animationDelay: `${idx * 65}ms` }}
                className="event-pass event-pass-enter group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border border-[#242424] bg-[#0c0c0c] hover:border-[#3f3f3f] hover:bg-[#101010]"
              >
                {/* Stretched Primary Link: clicking anywhere on the card opens /events/[slug] */}
                <Link
                  href={eventHref}
                  aria-label={`Open event page for ${ev.title}`}
                  className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7900]"
                />

                {/* Precision Corner Reticles */}
                <span
                  aria-hidden="true"
                  className="event-pass-bracket z-20 -left-px -top-px -translate-x-1 -translate-y-1 border-l-2 border-t-2 border-[#ff7900]"
                />
                <span
                  aria-hidden="true"
                  className="event-pass-bracket z-20 -right-px -top-px translate-x-1 -translate-y-1 border-r-2 border-t-2 border-[#ff7900]"
                />
                <span
                  aria-hidden="true"
                  className="event-pass-bracket z-20 -bottom-px -left-px -translate-x-1 translate-y-1 border-b-2 border-l-2 border-[#ff7900]"
                />
                <span
                  aria-hidden="true"
                  className="event-pass-bracket z-20 -bottom-px -right-px translate-x-1 translate-y-1 border-b-2 border-r-2 border-[#ff7900]"
                />

                {/* High-Clarity 16:9 Cloudinary Thumbnail Frame */}
                <EventThumbnailFrame
                  bannerUrl={ev.bannerUrl}
                  title={ev.title}
                  categoryLabel={categoryLabel}
                  indexLabel={indexLabel}
                  dateParts={dateParts}
                  status={ev.status}
                />

                {/* Editorial Content Body */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <div className="flex items-center gap-2 text-[#8c8c8c]">
                      <span className="uppercase tracking-wider text-[#d4d4d4]">
                        {categoryLabel}
                      </span>
                      <span className="text-[#353535]">/</span>
                      <span>{MODE_LABELS[ev.mode] || ev.mode}</span>
                    </div>

                    <span
                      className={`tracking-wider ${
                        ev.status === "ongoing"
                          ? "font-semibold text-[#69E83F]"
                          : isPast
                            ? "text-[#666666]"
                            : "text-[#ff7900]"
                      }`}
                    >
                      {relative.toUpperCase()}
                    </span>
                  </div>

                  <h3 className="mt-3 font-mono text-lg font-medium leading-snug text-white transition-colors group-hover:text-[#ff9900] sm:text-xl">
                    {ev.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#a3a3a3]">
                    {ev.shortDescription}
                  </p>

                  {/* Venue & Speaker */}
                  <div className="mt-4 space-y-1 font-mono text-xs text-[#8c8c8c]">
                    <div className="flex items-center gap-2">
                      <svg
                        className="h-3.5 w-3.5 shrink-0 text-[#666666]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span className="truncate text-[#cccccc]">
                        {ev.venue}
                      </span>
                    </div>

                    {ev.speaker && (
                      <div className="flex items-center gap-2">
                        <svg
                          className="h-3.5 w-3.5 shrink-0 text-[#666666]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="8" r="4" />
                          <path d="M20 21a8 8 0 1 0-16 0" />
                        </svg>
                        <span className="truncate">{ev.speaker}</span>
                      </div>
                    )}
                  </div>

                  {/* Slash-separated Topics */}
                  {ev.tags?.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#6e6e6e]">
                      {ev.tags.slice(0, 4).map((tag, tagIdx) => (
                        <React.Fragment key={tag}>
                          {tagIdx > 0 && (
                            <span className="text-[#303030]">/</span>
                          )}
                          <span>{tag}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {/* Footer Action Rail */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#1d1d1d] pt-4">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#9a9a9a] transition-colors group-hover:text-white">
                      <span>Read Event</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                      >
                        -&gt;
                      </span>
                    </span>

                    <a
                      href={ev.meetupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`relative z-20 inline-flex items-center gap-2 rounded border px-4 py-2 font-mono text-xs font-medium transition-all duration-200 ${
                        isPast
                          ? "border-[#303030] bg-transparent text-[#b6b6b6] hover:border-white hover:text-white"
                          : "border-white bg-white text-[#080808] hover:bg-transparent hover:text-white"
                      }`}
                    >
                      <span>
                        {isPast ? "Meetup Page" : "Register on Meetup"}
                      </span>
                      <span aria-hidden="true">-&gt;</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
