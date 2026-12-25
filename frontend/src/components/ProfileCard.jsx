import React from "react";

const ProfileCard = ({ name, role, image, github, linkedin, email }) => {
  return (
    <div className="mx-auto flex h-full w-full max-w-[260px] flex-col items-center rounded-2xl border border-[#262626] bg-[#0f0f0f] p-4 text-center transition-colors duration-200 hover:border-[#3a3a3a] lg:max-w-none">
      <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#181818]">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-2xl text-[#525252]">
            {name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
        )}
      </div>

      <h3
        title={name}
        className="mt-4 flex min-h-[3.25rem] w-full items-center justify-center text-base font-semibold leading-snug text-white line-clamp-2 sm:text-lg"
      >
        {name}
      </h3>

      <div className="mt-1.5 inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-3.5 w-[2.5px] rounded-full bg-[#ff7900]"
        />
        <span className="text-xs text-[#9a9a9a] sm:text-sm">{role}</span>
      </div>

      <div className="mt-auto mb-1 flex items-center justify-center gap-3 pt-5">
        <a
          href={github || "https://github.com/"}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} GitHub`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#d4d4d4] transition-colors duration-200 hover:border-[#454545] hover:text-white"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
          </svg>
        </a>

        <a
          href={linkedin || "https://linkedin.com/"}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} LinkedIn`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#d4d4d4] transition-colors duration-200 hover:border-[#454545] hover:text-white"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
          </svg>
        </a>

        <a
          href={email ? `mailto:${email}` : "mailto:example@example.com"}
          aria-label={`${name} Email`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#d4d4d4] transition-colors duration-200 hover:border-[#454545] hover:text-white"
        >
          <svg
            className="h-4 w-4"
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
        </a>
      </div>
    </div>
  );
};

export default ProfileCard;
