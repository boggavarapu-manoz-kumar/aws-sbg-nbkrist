"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const BRANCHES = [
  "Mechanical",
  "Civil",
  "CSE",
  "EEE",
  "ECE",
  "AI&DS",
  "AI&ML",
];

const QUICK_SKILLS = [
  "AWS",
  "React / Next.js",
  "Node.js",
  "Python",
  "Cloud / DevOps",
  "Docker",
  "AI / ML",
  "UI / UX",
  "Public Speaking",
  "Event Ops",
];

const INITIAL_FORM = {
  rollNumber: "",
  fullName: "",
  email: "",
  phone: "",
  section: "",
  year: "2nd Year",
  branch: "CSE",
  skills: "",
  githubUrl: "",
  linkedinUrl: "",
  note: "",
};

export default function JoinTeamPage() {
  const [allowedDomain, setAllowedDomain] = useState("nbkrist.org");
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedApp, setSubmittedApp] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getTeamApplicationConfig()
      .then((data) => {
        if (active && data?.allowedEmailDomain) {
          setAllowedDomain(data.allowedEmailDomain);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const toggleQuickSkill = (skill) => {
    const current = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some(
      (s) => s.toLowerCase() === skill.toLowerCase()
    );
    const next = exists
      ? current.filter((s) => s.toLowerCase() !== skill.toLowerCase())
      : [...current, skill];
    updateField("skills", next.join(", "));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      const created = await api.submitTeamApplication({
        rollNumber: form.rollNumber.trim().toUpperCase(),
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        section: form.section.trim().toUpperCase(),
        year: form.year,
        branch: form.branch,
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        githubUrl: form.githubUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        note: form.note.trim(),
      });
      setSubmittedApp(created);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err?.details && typeof err.details === "object") {
        setFieldErrors(err.details);
      }
      setSubmitError(err?.message || "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeSkillsSet = new Set(
    form.skills
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  return (
    <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-[#1f1f1f] bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/#team"
            className="group inline-flex items-center gap-2 font-mono text-xs text-[#b6b6b6] transition-colors hover:text-white"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              &lt;-
            </span>
            <span>Back to Team</span>
          </Link>

          <span className="font-mono text-xs tracking-wider text-[#737373]">
            AWS SBG · NBKRIST
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8 md:py-16">
        {submittedApp ? (
          /* Clean Confirmation Screen */
          <div className="rounded-lg border border-[#262626] bg-[#0d0d0d] p-8 sm:p-10">
            <div className="flex items-center gap-2.5 font-mono text-xs text-[#69E83F]">
              <span className="h-2 w-2 rounded-full bg-[#69E83F]" />
              APPLICATION SUBMITTED
            </div>

            <h1 className="mt-4 font-mono text-2xl text-white sm:text-3xl">
              Thank you, {submittedApp.fullName}.
            </h1>

            <p className="mt-3 max-w-2xl rounded border border-[#ff7900]/30 bg-[#14100b] px-4 py-3.5 text-sm leading-relaxed text-white sm:text-base">
              You will receive a call or email, or any communication from the{" "}
              <strong className="text-[#ff7900]">
                AWS Student Builder Group Lead
              </strong>
              . Please wait for our update — the remaining steps will be guided
              directly by the lead.
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-[#1f1f1f] py-5 font-mono text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  Roll No
                </dt>
                <dd className="mt-1 text-white">{submittedApp.rollNumber}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  College Email
                </dt>
                <dd className="mt-1 truncate text-white">
                  {submittedApp.email}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  Phone
                </dt>
                <dd className="mt-1 text-white">{submittedApp.phone}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  Year
                </dt>
                <dd className="mt-1 text-white">{submittedApp.year}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  Branch
                </dt>
                <dd className="mt-1 text-white">{submittedApp.branch}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-widest text-[#6e6e6e]">
                  Section
                </dt>
                <dd className="mt-1 text-white">{submittedApp.section}</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center rounded border border-white bg-white px-5 py-2.5 font-mono text-xs font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white"
              >
                &lt;- Return Home
              </Link>
              <Link
                href="/#events"
                className="inline-flex items-center rounded border border-[#303030] px-5 py-2.5 font-mono text-xs text-[#cfcfcf] transition-colors hover:border-white hover:text-white"
              >
                Explore Events -&gt;
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Editorial Header */}
            <div className="border-b border-[#1f1f1f] pb-8">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#ff7900]" />
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#ff7900]">
                  Core Team Membership
                </span>
              </div>
              <h1 className="mt-3 font-mono text-3xl tracking-wide text-white sm:text-4xl">
                Become Part of Our Team
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#a3a3a3] sm:text-base">
                Passionate about AWS, cloud engineering, workshops, or student
                community leadership at NBKRIST? Submit your details below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-8">
              {submitError && (
                <div
                  role="alert"
                  className="rounded border border-[#4c1d2e] bg-[#160b0f] px-4 py-3 font-mono text-xs text-[#ff93bc]"
                >
                  {submitError}
                </div>
              )}

              {/* 01 · Student Details */}
              <section className="space-y-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#737373]">
                  01 · Student Details
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Roll Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.rollNumber}
                      onChange={(e) =>
                        updateField("rollNumber", e.target.value.toUpperCase())
                      }
                      placeholder="25KB5A0528"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.rollNumber && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.rollNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Section *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.section}
                      onChange={(e) =>
                        updateField("section", e.target.value.toUpperCase())
                      }
                      placeholder="A, B, C..."
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.section && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.section}
                      </p>
                    )}
                  </div>
                </div>

                {/* College Email (@nbkrist.org only) & Phone */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      College Email (@{allowedDomain} only) *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder={`25kb5a0528@${allowedDomain}`}
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Phone Number (Mobile) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Year Selector */}
                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Year of Study *
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {YEARS.map((yr) => {
                      const active = form.year === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => updateField("year", yr)}
                          className={`cursor-pointer rounded border px-3 py-2.5 font-mono text-xs transition-colors ${
                            active
                              ? "border-white bg-white font-semibold text-[#080808]"
                              : "border-[#262626] bg-[#101010] text-[#a3a3a3] hover:border-[#4a4a4a] hover:text-white"
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.year && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.year}
                    </p>
                  )}
                </div>

                {/* Branch Selector */}
                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Branch *
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BRANCHES.map((br) => {
                      const active = form.branch === br;
                      return (
                        <button
                          key={br}
                          type="button"
                          onClick={() => updateField("branch", br)}
                          className={`cursor-pointer rounded border px-3.5 py-2 font-mono text-xs transition-colors ${
                            active
                              ? "border-[#ff7900] bg-[#ff7900] font-semibold text-[#080808]"
                              : "border-[#262626] bg-[#101010] text-[#a3a3a3] hover:border-[#4a4a4a] hover:text-white"
                          }`}
                        >
                          {br}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.branch && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.branch}
                    </p>
                  )}
                </div>
              </section>

              {/* 02 · Skills & Profiles */}
              <section className="space-y-5 border-t border-[#1c1c1c] pt-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#737373]">
                  02 · Skills &amp; Profiles
                </p>

                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Skills *
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_SKILLS.map((sk) => {
                      const selected = activeSkillsSet.has(sk.toLowerCase());
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleQuickSkill(sk)}
                          className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            selected
                              ? "border-white bg-[#1a1a1a] text-white"
                              : "border-[#242424] bg-[#0e0e0e] text-[#8c8c8c] hover:border-[#454545] hover:text-white"
                          }`}
                        >
                          {selected ? "✓ " : "+ "}
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    required
                    value={form.skills}
                    onChange={(e) => updateField("skills", e.target.value)}
                    placeholder="AWS, React, Node.js, Python, Docker..."
                    className="mt-2.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                  />
                  {fieldErrors.skills && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.skills}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      GitHub Profile{" "}
                      <span className="text-[#666666]">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      value={form.githubUrl}
                      onChange={(e) => updateField("githubUrl", e.target.value)}
                      placeholder="https://github.com/yourusername"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.githubUrl && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.githubUrl}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      LinkedIn Profile{" "}
                      <span className="text-[#666666]">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      value={form.linkedinUrl}
                      onChange={(e) =>
                        updateField("linkedinUrl", e.target.value)
                      }
                      placeholder="https://www.linkedin.com/in/yourusername"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.linkedinUrl && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.linkedinUrl}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Short Note{" "}
                    <span className="text-[#666666]">(Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={form.note}
                    onChange={(e) => updateField("note", e.target.value)}
                    placeholder="What would you love to build or contribute at AWS SBG NBKRIST?"
                    className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#111111] px-3.5 py-2.5 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                  />
                </div>
              </section>

              {/* Submit Bar */}
              <div className="flex flex-col items-start justify-between gap-4 border-t border-[#1f1f1f] pt-6 sm:flex-row sm:items-center">
                <span className="font-mono text-[11px] text-[#737373]">
                  One application per NBKRIST roll number
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded border border-white bg-white px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Application ->"}
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
