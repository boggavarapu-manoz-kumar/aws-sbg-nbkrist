"use client";

import React, { useEffect, useRef, useState } from "react";
import TileArtwork from "./TileArtWork";
import Reveal from "./Reveal";
import PageContainer from "./PageContainer";

const JOIN_OPTIONS = [
  {
    label: "WhatsApp Community",
    sub: "Chat & updates",
    href: "https://chat.whatsapp.com/GCuPpX6QhcW5sa7kFZjsFl",
    icon: (
      <svg
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.75 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.4-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.14.15-.29.31-.13.6.17.29.75 1.23 1.61 1.99 1.1.98 2.03 1.28 2.32 1.43.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
      </svg>
    ),
  },
  {
    label: "Meetup Group",
    sub: "Events & RSVPs",
    href: "https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology",
    icon: (
      <svg
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
];

const Home = () => {
  const [joinOpen, setJoinOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setJoinOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setJoinOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <PageContainer
      as="main"
      id="home"
      hero
      className="flex flex-col items-center gap-10 py-10 md:py-16 lg:flex-row lg:justify-between lg:gap-12"
    >
      <Reveal className="relative z-20 flex w-full flex-1 flex-col gap-4">
        <h1 className="font-mono text-3xl leading-tight tracking-wider sm:text-5xl lg:text-6xl">
          AWS Student Builder Group
        </h1>
        <h2 className="mt-2 font-mono text-lg tracking-wider text-white/90 sm:mt-4 sm:text-xl lg:text-2xl">
          Learn. Build. Connect.
        </h2>
        <p className="mt-2 max-w-xl text-base font-medium text-[#b6b6b6] sm:mt-3 sm:text-lg lg:text-xl">
          A community of passionate students at NBKRIST, building with AWS and
          exploring the cloud together
        </p>

        <div className="mt-4 flex flex-wrap gap-3 sm:mt-5 sm:gap-4">
          {/* Join Dropdown */}
          <div ref={dropdownRef} className="relative w-full sm:w-auto">
            <button
              type="button"
              aria-expanded={joinOpen}
              aria-haspopup="menu"
              onClick={() => setJoinOpen((prev) => !prev)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-white bg-white px-5 py-2.5 text-sm font-medium text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white sm:w-auto"
            >
              <span>Join our group</span>
              <svg
                className={`h-4 w-4 transition-transform duration-200 ${
                  joinOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              role="menu"
              className={`absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-lg border border-[#262626] bg-[#111111] shadow-xl transition-all duration-200 ease-out sm:w-64 ${
                joinOpen
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1 opacity-0"
              }`}
            >
              <div className="divide-y divide-[#1f1f1f]">
                {JOIN_OPTIONS.map((opt) => (
                  <a
                    key={opt.label}
                    role="menuitem"
                    href={opt.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setJoinOpen(false)}
                    className="group flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-[#1a1a1a]"
                  >
                    <span className="text-[#9a9a9a] transition-colors group-hover:text-white">
                      {opt.icon}
                    </span>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-white">
                        {opt.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#737373]">
                        {opt.sub}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <a
            href="#events"
            className="inline-flex w-full cursor-pointer items-center justify-center rounded border border-[#353535] bg-transparent px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:border-white hover:bg-white/5 sm:w-auto"
          >
            Explore Events
          </a>
        </div>
      </Reveal>

      <Reveal
        delay={120}
        className="relative z-10 flex w-full flex-1 justify-center lg:justify-end"
      >
        <TileArtwork />
      </Reveal>
    </PageContainer>
  );
};

export default Home;
