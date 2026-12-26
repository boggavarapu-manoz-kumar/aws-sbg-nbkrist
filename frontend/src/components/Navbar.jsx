"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { CATEGORY_META, MODE_LABELS } from "@/lib/eventMeta";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Team", href: "#team" },
  { label: "Contact", href: "#contact" },
];

const STATIC_SEARCH_ITEMS = [
  {
    id: "sec-home",
    group: "Sections",
    title: "Home — AWS Student Builder Group",
    subtitle: "NBKRIST campus chapter overview",
    keywords: "home hero aws student builder group nbkrist",
    href: "#home",
    kind: "hash",
  },
  {
    id: "sec-about",
    group: "Sections",
    title: "About Us",
    subtitle: "Hands-on workshops, real-world projects, peer mentorship",
    keywords: "about mission pillars workshops mentorship cloud",
    href: "#about",
    kind: "hash",
  },
  {
    id: "sec-events",
    group: "Sections",
    title: "Community Schedule & Events",
    subtitle: "Browse ongoing, upcoming, and past AWS sessions",
    keywords: "events schedule workshops hackathons meetup rsvp",
    href: "#events",
    kind: "hash",
  },
  {
    id: "sec-team",
    group: "Sections",
    title: "Meet the Core Team",
    subtitle: "The 5 student leads behind AWS SBG NBKRIST",
    keywords: "team members leads organizers",
    href: "#team",
    kind: "hash",
  },
  {
    id: "sec-join",
    group: "Sections",
    title: "Apply to Join Our Core Team",
    subtitle: "Submit your NBKRIST student application",
    keywords: "join team apply membership core team form nbkrist",
    href: "/join-team",
    kind: "route",
  },
  {
    id: "sec-contact",
    group: "Sections",
    title: "Get in Touch",
    subtitle: "aws.studentbuildergroup.nbkrist@gmail.com · LinkedIn · WhatsApp",
    keywords: "contact email gmail linkedin whatsapp meetup support",
    href: "#contact",
    kind: "hash",
  },
  {
    id: "team-manoj",
    group: "Team",
    title: "B.Manoj Kumar",
    subtitle: "AWS SDG LEAD",
    keywords: "manoj kumar lead aws sbg",
    href: "#team",
    kind: "hash",
  },
  {
    id: "team-eswar",
    group: "Team",
    title: "G.Venkata Eswar Kumar",
    subtitle: "Technical Events & Programs Lead",
    keywords: "eswar kumar technical events programs lead",
    href: "#team",
    kind: "hash",
  },
  {
    id: "team-balaji",
    group: "Team",
    title: "K.Balaji Sudarshan Reddy",
    subtitle: "Software Development Lead",
    keywords: "balaji sudarshan reddy software development lead",
    href: "#team",
    kind: "hash",
  },
  {
    id: "team-mohan",
    group: "Team",
    title: "P.Mohan Krishna",
    subtitle: "Technical Lead",
    keywords: "mohan krishna technical lead",
    href: "#team",
    kind: "hash",
  },
  {
    id: "team-praveen",
    group: "Team",
    title: "N.Praveen Kumar",
    subtitle: "Community & Outreach Lead",
    keywords: "praveen kumar community outreach lead",
    href: "#team",
    kind: "hash",
  },
];

const Navbar = () => {
  const router = useRouter();
  const [activeLink, setActiveLink] = useState("Home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [eventsCatalog, setEventsCatalog] = useState([]);
  const [eventsLoaded, setEventsLoaded] = useState(false);

  const searchInputRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  // Lazy-fetch live events catalog once when search is opened
  useEffect(() => {
    if (!searchOpen || eventsLoaded) return;
    let cancelled = false;
    api
      .listEvents({ limit: 50 })
      .then((data) => {
        if (cancelled) return;
        setEventsCatalog(data?.items || []);
        setEventsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setEventsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [searchOpen, eventsLoaded]);

  // Global keyboard shortcuts: Ctrl/Cmd+K to toggle search, Escape to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        setMobileOpen(false);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close search when clicking outside header
  useEffect(() => {
    if (!searchOpen) return;
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [searchOpen]);

  useEffect(() => {
    const sections = LINKS.map((link) => ({
      label: link.label,
      el: document.getElementById(link.href.slice(1)),
    })).filter((item) => item.el);

    if (sections.length === 0) return;

    const updateActiveOnScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;

      if (atBottom) {
        setActiveLink(sections[sections.length - 1].label);
        return;
      }

      const offset = 140;
      let current = sections[0].label;
      for (const section of sections) {
        if (section.el.getBoundingClientRect().top <= offset) {
          current = section.label;
        }
      }
      setActiveLink(current);
    };

    updateActiveOnScroll();
    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveOnScroll);
  }, []);

  const searchResults = useMemo(() => {
    const eventItems = eventsCatalog.map((ev) => ({
      id: `ev-${ev.id}`,
      group: "Events",
      title: ev.title,
      subtitle: `${CATEGORY_META[ev.category]?.label || ev.category} · ${
        MODE_LABELS[ev.mode] || ev.mode
      } · ${ev.venue}`,
      badge:
        ev.status === "ongoing"
          ? "LIVE"
          : ev.status === "upcoming"
            ? "UPCOMING"
            : "PAST",
      keywords: [
        ev.title,
        ev.shortDescription,
        ev.category,
        ev.mode,
        ev.venue,
        ev.speaker,
        ev.status,
        ...(ev.tags || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      href: `/events/${encodeURIComponent(ev.slug)}`,
      kind: "route",
    }));

    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return [
        ...eventItems.slice(0, 4),
        ...STATIC_SEARCH_ITEMS.filter((item) => item.group === "Sections").slice(
          0,
          4
        ),
      ];
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const allItems = [...eventItems, ...STATIC_SEARCH_ITEMS];

    return allItems
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 10);
  }, [eventsCatalog, searchQuery]);

  const safeHighlightIdx =
    searchResults.length > 0
      ? Math.min(highlightedIdx, searchResults.length - 1)
      : 0;

  const navigateToResult = (item) => {
    if (!item) return;
    setSearchOpen(false);
    setMobileOpen(false);
    setSearchQuery("");

    if (item.kind === "route") {
      router.push(item.href);
      return;
    }

    if (item.kind === "hash") {
      const targetId = item.href.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push(`/${item.href}`);
      }
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        searchResults.length > 0 ? (prev + 1) % searchResults.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        searchResults.length > 0
          ? (prev - 1 + searchResults.length) % searchResults.length
          : 0
      );
    } else if (e.key === "Enter" && searchResults[safeHighlightIdx]) {
      e.preventDefault();
      navigateToResult(searchResults[safeHighlightIdx]);
    }
  };

  const handleLinkClick = (label) => {
    setActiveLink(label);
    setMobileOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full bg-[#080808]/90 backdrop-blur-md"
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        {/* Brand Lockup */}
        <a
          href="#home"
          onClick={() => handleLinkClick("Home")}
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src="/images/aws logo.png"
            alt="AWS"
            className="h-9 w-auto object-contain"
          />
          <img
            src="/images/aws_sbg_mark_dark.png"
            alt="NBKRIST mark"
            className="h-12 w-auto object-contain"
          />
          <span className="font-mono text-lg font-medium leading-none tracking-wider text-white">
            NBKRIST
          </span>
        </a>

        {/* Desktop Links + Search */}
        <div className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {LINKS.map((link) => {
              const isActive = activeLink === link.label;
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => handleLinkClick(link.label)}
                    className={`group relative inline-block py-1.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? "text-white"
                        : "text-[#b6b6b6] hover:text-white"
                    }`}
                  >
                    {link.label}
                    <span
                      className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-center bg-white transition-transform duration-300 ease-out ${
                        isActive
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            aria-label="Toggle search (Ctrl+K)"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[#b6b6b6] transition-colors duration-200 hover:border-[#454545] hover:bg-[#141414] hover:text-white ${
              searchOpen
                ? "border-white bg-[#141414] text-white"
                : "border-transparent"
            }`}
          >
            <svg
              className="h-[17px] w-[17px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <kbd className="hidden rounded border border-[#2a2a2a] bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-[#737373] lg:inline">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            className="cursor-pointer rounded-xl border border-[#353535] bg-[#141414] p-2.5 text-[#b6b6b6] transition-colors hover:text-white"
          >
            <svg
              className="h-[18px] w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            className="relative flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-[#353535] bg-[#141414] transition-colors hover:border-white"
          >
            <span
              className={`h-[1.5px] w-5 bg-white transition-all duration-200 ${
                mobileOpen ? "translate-y-[3.75px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[1.5px] bg-white transition-all duration-200 ${
                mobileOpen
                  ? "w-5 -translate-y-[3.75px] -rotate-45"
                  : "w-3.5 self-end mr-2.5"
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Live Global Command Search */}
      {searchOpen && (
        <div className="border-b border-[#222222] bg-[#080808]/95 pb-5 shadow-2xl backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex items-center gap-3 rounded-lg border border-[#353535] bg-[#121212] px-4 py-2.5 focus-within:border-white">
              <svg
                className="h-4 w-4 shrink-0 text-[#9a9a9a]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightedIdx(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search events, speakers, team members, or sections..."
                aria-label="Global site search"
                className="w-full bg-transparent font-mono text-sm text-white placeholder-[#737373] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setHighlightedIdx(0);
                    searchInputRef.current?.focus();
                  }}
                  className="cursor-pointer font-mono text-[11px] text-[#9a9a9a] hover:text-white"
                >
                  CLEAR
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="cursor-pointer rounded border border-[#2a2a2a] px-2 py-0.5 font-mono text-[10px] text-[#737373] hover:border-white hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Instant Results Dropdown */}
            <div className="mt-2.5 overflow-hidden rounded-lg border border-[#242424] bg-[#0c0c0c]">
              {searchResults.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-xs text-[#737373]">
                  No results matching &ldquo;{searchQuery}&rdquo;. Try searching
                  an event topic, team member name, or section.
                </div>
              ) : (
                <ul role="listbox" className="max-h-80 divide-y divide-[#181818] overflow-y-auto">
                  {searchResults.map((item, idx) => {
                    const isHighlighted = idx === safeHighlightIdx;
                    return (
                      <li key={item.id} role="option" aria-selected={isHighlighted}>
                        <button
                          type="button"
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => navigateToResult(item)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                            isHighlighted ? "bg-[#161616]" : "hover:bg-[#131313]"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ff7900]">
                                {item.group}
                              </span>
                              {item.badge && (
                                <span
                                  className={`font-mono text-[10px] ${
                                    item.badge === "LIVE"
                                      ? "text-[#69E83F]"
                                      : item.badge === "UPCOMING"
                                        ? "text-white"
                                        : "text-[#666666]"
                                  }`}
                                >
                                  · {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate font-mono text-sm text-white">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-[#8c8c8c]">
                              {item.subtitle}
                            </p>
                          </div>

                          <span
                            aria-hidden="true"
                            className={`shrink-0 font-mono text-xs transition-transform ${
                              isHighlighted
                                ? "translate-x-0.5 text-white"
                                : "text-[#525252]"
                            }`}
                          >
                            -&gt;
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="flex items-center justify-between border-t border-[#1a1a1a] bg-[#0a0a0a] px-4 py-2 font-mono text-[10px] text-[#666666]">
                <span>↑↓ Navigate · Enter Open · Esc Close</span>
                <span>
                  {searchQuery.trim()
                    ? `${searchResults.length} match${searchResults.length === 1 ? "" : "es"}`
                    : "Quick Jump"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Grid Menu */}
      <div
        className={`overflow-hidden px-5 transition-all duration-300 ease-out md:hidden ${
          mobileOpen
            ? "max-h-[420px] pb-5 opacity-100"
            : "pointer-events-none max-h-0 pb-0 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-xl border border-[#353535] bg-[#0d0d0d]">
          <ul className="grid grid-cols-2 divide-x divide-y divide-[#222222]">
            {LINKS.map((link, idx) => {
              const isActive = activeLink === link.label;
              const isLastOdd =
                LINKS.length % 2 === 1 && idx === LINKS.length - 1;
              return (
                <li
                  key={link.label}
                  className={isLastOdd ? "col-span-2" : ""}
                >
                  <a
                    href={link.href}
                    onClick={() => handleLinkClick(link.label)}
                    className={`group flex items-center justify-between px-4 py-4 transition-colors duration-200 ${
                      isActive
                        ? "bg-white text-[#080808]"
                        : "text-[#b6b6b6] hover:bg-[#141414] hover:text-white"
                    }`}
                  >
                    <span className="relative py-0.5 text-sm font-medium">
                      {link.label}
                      {!isActive && (
                        <span className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-center scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100" />
                      )}
                    </span>
                    <span
                      className={`font-mono text-xs ${
                        isActive ? "text-[#080808]/70" : "text-[#555555]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
