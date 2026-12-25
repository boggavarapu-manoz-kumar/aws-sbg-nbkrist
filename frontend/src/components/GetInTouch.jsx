import React from "react";
import PageContainer from "./PageContainer";
import TileArtwork from "./TileArtWork";
import Reveal from "./Reveal";

const CONTACTS = [
    {
        label: "aws.nbkrist@college.edu",
        href: "mailto:aws.nbkrist@college.edu",
        external: false,
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
        ),
    },
    {
        label: "github.com/aws-nbkrist",
        href: "https://github.com/aws-nbkrist",
        external: true,
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
        ),
    },
    {
        label: "https://www.linkedin.com/company/aws-student-builder-group-nbkrist/",
        href: "https://www.linkedin.com/company/aws-student-builder-group-nbkrist/",
        external: true,
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
            </svg>
        ),
    },
    {
        label: "WhatsApp Community",
        href: "https://chat.whatsapp.com/GCuPpX6QhcW5sa7kFZjsFl",
        external: true,
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.75 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.4-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.14.15-.29.31-.13.6.17.29.75 1.23 1.61 1.99 1.1.98 2.03 1.28 2.32 1.43.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
            </svg>
        ),
    },
    {
        label: "Meetup · AWS SBG NBKRIST",
        href: "https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology",
        external: true,
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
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

const GetInTouch = () => {
    return (
        <PageContainer
            id="contact"
            className="flex flex-col justify-between gap-12"
        >
            <div className="my-auto flex flex-col items-center justify-between gap-12 lg:flex-row">
                {/* Left: Heading & Contact Links */}
                <Reveal className="flex w-full max-w-lg flex-1 flex-col items-start gap-5">
                    <h2 className="font-mono text-3xl tracking-wide text-white sm:text-4xl lg:text-5xl">
                        Get in Touch
                    </h2>

                    <p className="text-base leading-relaxed text-[#b6b6b6] sm:text-lg">
                        Have a question, collaboration idea, or just want to say hi? Reach
                        out to us!
                    </p>

                    <ul className="mt-4 flex flex-col gap-4">
                        {CONTACTS.map((item) => (
                            <li key={item.label}>
                                <a
                                    href={item.href}
                                    target={item.external ? "_blank" : undefined}
                                    rel={item.external ? "noopener noreferrer" : undefined}
                                    className="group inline-flex items-center gap-3.5 font-mono text-sm text-[#d4d4d4] transition-colors duration-200 hover:text-white sm:text-base"
                                >
                                    <span className="text-[#9a9a9a] transition-colors duration-200 group-hover:text-white">
                                        {item.icon}
                                    </span>
                                    <span className="border-b border-transparent transition-colors duration-200 group-hover:border-white">
                                        {item.label}
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                {/* Right: Tile Artwork */}
                <Reveal
                    delay={120}
                    className="relative flex w-full flex-1 justify-center lg:justify-end"
                >
                    <span
                        aria-hidden="true"
                        className="absolute left-6 top-0 z-10 hidden h-5 w-5 bg-[#ff7900] sm:block"
                    />
                    <TileArtwork />
                </Reveal>
            </div>

            {/* Bottom Rule */}
            <div className="border-t border-[#262626] pt-6 text-center font-mono text-xs tracking-wider text-[#737373] sm:text-left">
                AWS Student Builder Group · NBKRIST
            </div>
        </PageContainer>
    );
};

export default GetInTouch;
