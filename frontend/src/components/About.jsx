import React from "react";
import Reveal from "./Reveal";
import PageContainer from "./PageContainer";
import InteractivePixel from "./InteractivePixel";

const PILLARS = [
  {
    index: "01",
    title: "Hands-On Workshops",
    description:
      "Weekly technical sessions covering core AWS services, serverless architecture, and cloud deployments.",
  },
  {
    index: "02",
    title: "Real-World Projects",
    description:
      "Team-based builds where members design, ship, and document production-style cloud applications.",
  },
  {
    index: "03",
    title: "Peer Mentorship",
    description:
      "Study groups and architecture reviews to prepare for AWS certifications and technical interviews.",
  },
];

const About = () => {
  return (
    <PageContainer
      id="about"
      className="flex flex-col justify-center gap-14"
    >
      <div className="flex flex-col items-center justify-between gap-12 lg:flex-row">
        {/* Left: Copy & CTA */}
        <Reveal className="flex w-full max-w-xl flex-1 flex-col items-start gap-5">
          <span className="font-mono text-xs uppercase tracking-widest text-[#b6b6b6]">
            Who we are
          </span>
          <h2 className="font-mono text-3xl tracking-wide text-white sm:text-4xl lg:text-5xl">
            About Us
          </h2>

          <p className="text-base leading-relaxed text-[#d4d4d4] sm:text-lg">
            We are the AWS Student Builder Group at NBKRIST — a community of
            dreamers, learners and builders. Our mission is to learn AWS, work on
            real-world projects, and grow together through technology.
          </p>

          <p className="text-base leading-relaxed text-[#d4d4d4] sm:text-lg">
            From cloud computing to innovative solutions, we&apos;re here to
            build, experiment and make an impact across campus and beyond.
          </p>

          <div className="mt-1 flex flex-wrap gap-6 border-y border-[#262626] py-4 font-mono text-xs tracking-wider text-[#b6b6b6]">
            <div>
              <span className="block text-sm font-medium text-white">NBKRIST</span>
              CAMPUS CHAPTER
            </div>
            <div>
              <span className="block text-sm font-medium text-white">100%</span>
              STUDENT-LED
            </div>
            <div>
              <span className="block text-sm font-medium text-white">OPEN</span>
              ALL BRANCHES
            </div>
          </div>

          <a
            href="#events"
            className="mt-2 inline-flex items-center gap-2 rounded border border-white bg-white px-5 py-2.5 text-sm font-medium text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white"
          >
            <span>Explore Events</span>
            <span aria-hidden="true">-&gt;</span>
          </a>
        </Reveal>

        {/* Right: Cloud Outline + AWS Logo + Pixel Grid */}
        <Reveal delay={120} className="flex w-full flex-1 items-center justify-center lg:justify-end">
          <div className="relative flex w-full max-w-[460px] items-center justify-center py-6">
            {/* Faint background wireframe squares on the right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-2 grid grid-cols-2 gap-1 opacity-50"
            >
              <span className="h-10 w-10 border border-[#1f1f1f]" />
              <span className="h-10 w-10 border border-[#1f1f1f]" />
              <span className="h-10 w-10 border border-[#1f1f1f]" />
              <span className="h-10 w-10 border border-[#1f1f1f]" />
              <span className="h-10 w-10 border border-[#1f1f1f]" />
              <span className="h-10 w-10 border border-[#1f1f1f]" />
            </div>

            {/* Cloud Outline with AWS Logo */}
            <div className="relative z-10 w-[85%] max-w-[360px]">
              <svg
                viewBox="0 0 360 230"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-auto w-full"
                aria-hidden="true"
              >
                <path
                  d="M92 204H276C312.451 204 342 174.451 342 138C342 104.353 316.819 76.597 284.244 72.523C275.479 34.432 241.391 6 200.5 6C158.027 6 122.927 36.683 115.656 77.087C110.228 75.095 104.367 74 98.25 74C67.736 74 43 98.736 43 129.25C43 130.659 43.053 132.055 43.157 133.437C24.854 140.489 12 158.234 12 179C12 192.807 23.193 204 37 204H92Z"
                  fill="#080808"
                  stroke="#6b6b6b"
                  strokeWidth="1.25"
                />
              </svg>

              <div className="absolute inset-0 flex items-center justify-center pt-5">
                <img
                  src="/images/aws logo.png"
                  alt="AWS"
                  className="h-16 w-auto object-contain sm:h-20"
                />
              </div>
            </div>

            {/* 3 Interactive Colored Pixel Squares */}
            <div className="relative z-20 -ml-5 flex flex-col gap-3 self-center pt-4">
              <InteractivePixel
                initialColor="#FF7900"
                className="h-7 w-7 -translate-x-2"
              />
              <InteractivePixel
                initialColor="#B64DFF"
                className="h-7 w-7 translate-x-3"
              />
              <InteractivePixel
                initialColor="#168BFF"
                className="h-7 w-7 -translate-x-4"
              />
            </div>
          </div>
        </Reveal>
      </div>

      {/* Bottom: 3 Pillars */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PILLARS.map((item, idx) => (
          <Reveal key={item.index} delay={idx * 90}>
            <div className="h-full rounded border border-[#262626] bg-[#111111] p-6 transition-colors duration-200 hover:border-[#454545]">
              <span className="font-mono text-xs text-[#737373]">
                {item.index}
              </span>
              <h3 className="mt-2 font-mono text-lg text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#b6b6b6]">
                {item.description}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </PageContainer>
  );
};

export default About;
