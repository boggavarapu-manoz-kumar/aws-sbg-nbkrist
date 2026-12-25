"use client";

import React, { useEffect, useRef, useState } from "react";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Team", href: "#team" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [activeLink, setActiveLink] = useState("Home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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

  const handleLinkClick = (label) => {
    setActiveLink(label);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#080808]/90 backdrop-blur-md">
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
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
            className="cursor-pointer rounded-lg p-2 text-[#b6b6b6] transition-colors duration-200 hover:bg-[#141414] hover:text-white"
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

      {/* Expandable Search Bar */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          searchOpen ? "max-h-20 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 pb-4 sm:px-8">
          <div className="flex items-center gap-3 rounded-lg border border-[#353535] bg-[#141414] px-4 py-2.5 focus-within:border-white">
            <svg
              className="h-4 w-4 shrink-0 text-[#b6b6b6]"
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, events, team..."
              className="w-full bg-transparent font-mono text-sm text-white placeholder-[#b6b6b6]/60 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="cursor-pointer font-mono text-xs text-[#b6b6b6] hover:text-white"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>
      </div>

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
