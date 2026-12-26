"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .getAdminSession()
      .then(() => {
        if (active) router.replace("/login/admin/dashboard");
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Enter both admin username and password.");
      return;
    }

    setSubmitting(true);
    try {
      await api.loginAdmin({ username: username.trim(), password });
      router.replace("/login/admin/dashboard");
    } catch (err) {
      setError(err?.message || "Invalid credentials. Please try again.");
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="flex items-center gap-3 font-mono text-xs tracking-widest text-[#9a9a9a]">
          <span className="h-3 w-3 rounded-full border-2 border-[#ff7900] border-t-transparent animate-spin" />
          VERIFYING SESSION
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      {/* Subtle architectural corner markers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-6 top-6 hidden grid-cols-2 gap-1.5 opacity-70 sm:grid"
      >
        <span className="h-4 w-4 bg-[#ff7900]" />
        <span className="h-4 w-4 border border-[#262626]" />
        <span className="h-4 w-4 border border-[#262626]" />
        <span className="h-4 w-4 bg-[#168bff]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-6 right-6 hidden grid-cols-2 gap-1.5 opacity-70 sm:grid"
      >
        <span className="h-4 w-4 border border-[#262626]" />
        <span className="h-4 w-4 bg-[#69E83F]" />
        <span className="h-4 w-4 bg-[#B64DFF]" />
        <span className="h-4 w-4 border border-[#262626]" />
      </div>

      <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#0e0e0e] p-7 shadow-2xl sm:p-9">
        {/* Header Emblem */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative grid h-11 w-11 place-items-center rounded-lg bg-[#ff7900]">
              <span className="h-5 w-5 rounded-full border-[3px] border-[#080808] border-t-transparent animate-orbit-slow" />
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#ff7900]">
                Restricted Console
              </span>
              <h1 className="font-mono text-lg font-medium tracking-wide text-white">
                AWS SBG Admin
              </h1>
            </div>
          </div>

          <span className="rounded border border-[#262626] bg-[#141414] px-2 py-1 font-mono text-[10px] text-[#737373]">
            NBKRIST
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#9a9a9a]">
          Sign in with your administrator credentials to publish, schedule, and
          manage AWS Student Builder Group events.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[#F04491]/40 bg-[#F04491]/10 px-4 py-3 font-mono text-xs text-[#ff8ab8]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block font-mono text-xs uppercase tracking-wider text-[#b6b6b6]"
            >
              Admin Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="mt-2 w-full rounded-lg border border-[#2d2d2d] bg-[#141414] px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#595959] outline-none transition-colors focus:border-white"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-xs uppercase tracking-wider text-[#b6b6b6]"
            >
              Password
            </label>
            <div className="mt-2 flex items-center rounded-lg border border-[#2d2d2d] bg-[#141414] focus-within:border-white">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm text-white placeholder-[#595959] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="cursor-pointer px-3 font-mono text-[11px] text-[#9a9a9a] hover:text-white"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white bg-white px-5 py-3 font-mono text-sm font-semibold text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "AUTHENTICATING..." : "SIGN IN TO CONSOLE ->"}
          </button>
        </form>

        <div className="mt-7 flex items-center justify-between border-t border-[#1e1e1e] pt-4 font-mono text-[11px] text-[#666666]">
          <span>HttpOnly Session · Rate-Limited</span>
          <Link href="/" className="text-[#9a9a9a] transition-colors hover:text-white">
            &lt;- Public Site
          </Link>
        </div>
      </div>
    </main>
  );
}
