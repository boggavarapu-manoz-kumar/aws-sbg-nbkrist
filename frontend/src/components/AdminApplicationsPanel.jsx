"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

const APP_STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Rejected" },
];

const BRANCHES = [
  "all",
  "Mechanical",
  "Civil",
  "CSE",
  "EEE",
  "ECE",
  "AI&DS",
  "AI&ML",
];

const YEARS = ["all", "1st Year", "2nd Year", "3rd Year", "4th Year"];

export default function AdminApplicationsPanel({ onUnauthorized }) {
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    shortlisted: 0,
    accepted: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [branch, setBranch] = useState("all");
  const [year, setYear] = useState("all");
  const [q, setQ] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [notice, setNotice] = useState({ type: "", message: "" });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const triggerReload = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!selectedApp) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedApp(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedApp]);

  useEffect(() => {
    let active = true;
    api
      .listAdminApplications({ status, branch, year, q: q.trim() })
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        if (data.counts) setCounts(data.counts);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          onUnauthorized?.();
          return;
        }
        setNotice({
          type: "error",
          message: err?.message || "Could not load team applications.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [status, branch, year, q, reloadTick, onUnauthorized]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const updated = await api.updateApplicationStatus(id, nextStatus);
      setNotice({
        type: "success",
        message: `Application marked as ${nextStatus}.`,
      });
      if (selectedApp?.id === id && updated) {
        setSelectedApp(updated);
      }
      triggerReload();
    } catch (err) {
      setNotice({
        type: "error",
        message: err?.message || "Failed to update status.",
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteApplication(id);
      setConfirmDeleteId(null);
      if (selectedApp?.id === id) setSelectedApp(null);
      setNotice({ type: "success", message: "Application removed." });
      triggerReload();
    } catch (err) {
      setNotice({
        type: "error",
        message: err?.message || "Failed to delete application.",
      });
    }
  };

  return (
    <div>
      {/* Heading + Inline Summary */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-mono text-2xl font-medium tracking-wide text-white sm:text-3xl">
            Team Applications
          </h1>
          <p className="mt-1 text-sm text-[#8c8c8c]">
            Review verified NBKRIST student applications and export to CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[#8c8c8c]">
          <span>
            Total <strong className="text-white">{counts.all}</strong>
          </span>
          <span>
            Pending <strong className="text-[#ff7900]">{counts.pending}</strong>
          </span>
          <span>
            Shortlisted{" "}
            <strong className="text-white">{counts.shortlisted}</strong>
          </span>
          <span>
            Accepted{" "}
            <strong className="text-[#69E83F]">{counts.accepted}</strong>
          </span>
          <a
            href={`/api/v1/admin/applications/export.csv?status=${encodeURIComponent(status)}&branch=${encodeURIComponent(branch)}&year=${encodeURIComponent(year)}&q=${encodeURIComponent(q.trim())}`}
            className="rounded border border-white bg-white px-3 py-1.5 text-[11px] font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white"
          >
            Export CSV
          </a>
        </div>
      </div>

      {/* Notice */}
      {notice.message && (
        <div
          role="status"
          className={`mt-5 flex items-center justify-between rounded border px-4 py-2.5 font-mono text-xs ${notice.type === "error"
            ? "border-[#4c1d2e] bg-[#160b0f] text-[#ff93bc]"
            : "border-[#1f3d1a] bg-[#0b140a] text-[#8ef270]"
            }`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice({ type: "", message: "" })}
            className="cursor-pointer pl-4 text-[#8c8c8c] hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mt-7 flex flex-col justify-between gap-4 border-b border-[#222222] pb-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-6">
          {APP_STATUS_TABS.map((tab) => {
            const active = status === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatus(tab.id)}
                className={`relative -mb-[13px] cursor-pointer pb-3 font-mono text-xs transition-colors ${active ? "text-white" : "text-[#7a7a7a] hover:text-white"
                  }`}
              >
                {tab.label}
                <span className="ml-1.5 text-[10px] text-[#595959]">
                  {counts[tab.id] ?? 0}
                </span>
                {active && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#ff7900]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search roll no, name, skills..."
            className="border-b border-[#2b2b2b] bg-transparent pb-1 font-mono text-xs text-white placeholder-[#595959] outline-none focus:border-white sm:w-52"
          />

          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="cursor-pointer rounded border border-[#262626] bg-[#0e0e0e] px-2.5 py-1.5 font-mono text-xs text-[#cfcfcf] outline-none focus:border-white"
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b} className="bg-[#0e0e0e]">
                {b === "all" ? "All Branches" : b}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="cursor-pointer rounded border border-[#262626] bg-[#0e0e0e] px-2.5 py-1.5 font-mono text-xs text-[#cfcfcf] outline-none focus:border-white"
          >
            {YEARS.map((y) => (
              <option key={y} value={y} className="bg-[#0e0e0e]">
                {y === "all" ? "All Years" : y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications Ledger */}
      <div className="mt-4">
        {loading ? (
          <div className="py-16 text-center font-mono text-xs text-[#6e6e6e]">
            Loading applications...
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded border border-dashed border-[#262626] py-16 text-center font-mono text-xs text-[#7a7a7a]">
            No team applications match the current filters.
          </div>
        ) : (
          <div className="divide-y divide-[#1c1c1c] border-b border-[#1c1c1c]">
            {items.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className="group flex cursor-pointer flex-col justify-between gap-4 py-5 transition-colors hover:bg-[#0f0f0f] sm:px-3 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-white">
                      {app.rollNumber}
                    </span>
                    <span className="text-[#333333]">/</span>
                    <span className="text-[#ff7900]">{app.branch}</span>
                    <span className="text-[#333333]">/</span>
                    <span className="text-[#b6b6b6]">
                      {app.year} · Sec {app.section}
                    </span>
                    <span className="text-[#333333]">/</span>
                    <span
                      className={`uppercase ${app.status === "accepted"
                        ? "text-[#69E83F]"
                        : app.status === "shortlisted"
                          ? "text-[#ff7900]"
                          : app.status === "rejected"
                            ? "text-[#737373]"
                            : "text-white"
                        }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-mono text-base font-medium text-white transition-colors group-hover:text-[#ff9900]">
                    {app.fullName}
                  </h3>

                  {(app.email || app.phone) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#9a9a9a]">
                      {app.email && (
                        <a
                          href={`mailto:${app.email}`}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-white"
                        >
                          {app.email}
                        </a>
                      )}
                      {app.phone && (
                        <a
                          href={`tel:${app.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-white"
                        >
                          {app.phone}
                        </a>
                      )}
                    </div>
                  )}

                  {app.skills?.length > 0 && (
                    <p className="mt-1 font-mono text-xs text-[#8c8c8c]">
                      {app.skills.join(" / ")}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-xs">
                    {app.githubUrl ? (
                      <a
                        href={app.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#d4d4d4] underline-offset-4 hover:text-white hover:underline"
                      >
                        GitHub -&gt;
                      </a>
                    ) : (
                      <span className="text-[#5c5c5c]">
                        GitHub: Not provided
                      </span>
                    )}

                    {app.linkedinUrl ? (
                      <a
                        href={app.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#d4d4d4] underline-offset-4 hover:text-white hover:underline"
                      >
                        LinkedIn -&gt;
                      </a>
                    ) : (
                      <span className="text-[#5c5c5c]">
                        LinkedIn: Not provided
                      </span>
                    )}
                  </div>
                </div>

                {/* Review Actions */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex shrink-0 flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className="cursor-pointer rounded border border-[#2a2a2a] bg-[#141414] px-2.5 py-1.5 font-mono text-xs text-[#d4d4d4] transition-colors hover:border-white hover:text-white"
                  >
                    View Card
                  </button>

                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app.id, e.target.value)
                    }
                    aria-label={`Change status for ${app.fullName}`}
                    className="cursor-pointer rounded border border-[#2a2a2a] bg-[#121212] px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>

                  {confirmDeleteId === app.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(app.id)}
                        className="cursor-pointer rounded border border-[#F04491] bg-[#F04491] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#080808]"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer rounded border border-[#2a2a2a] px-2.5 py-1.5 font-mono text-xs text-[#8c8c8c]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(app.id)}
                      className="cursor-pointer rounded border border-transparent px-2.5 py-1.5 font-mono text-xs text-[#6e6e6e] transition-colors hover:border-[#3a202c] hover:text-[#ff8ab8]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dedicated Applicant Details Card Modal */}
      {selectedApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="applicant-card-title"
          onClick={() => setSelectedApp(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#353535] bg-[#0b0b0b] p-6 shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1f1f1f] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="font-semibold text-[#ff7900]">
                    {selectedApp.rollNumber}
                  </span>
                  <span className="text-[#353535]">/</span>
                  <span className="text-[#d4d4d4]">{selectedApp.branch}</span>
                  <span className="text-[#353535]">/</span>
                  <span className="text-[#9a9a9a]">
                    {selectedApp.year} · Sec {selectedApp.section}
                  </span>
                </div>
                <h2
                  id="applicant-card-title"
                  className="mt-2 font-mono text-2xl font-medium text-white"
                >
                  {selectedApp.fullName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close applicant details"
                className="cursor-pointer rounded border border-[#2a2a2a] bg-[#121212] px-2.5 py-1 font-mono text-[11px] text-[#9a9a9a] hover:border-white hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Contact Info */}
            <div className="mt-5 grid grid-cols-1 gap-3 rounded border border-[#222222] bg-[#101010] p-4 sm:grid-cols-2">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                  College Email
                </span>
                <p className="mt-1 font-mono text-xs text-white">
                  {selectedApp.email ? (
                    <a
                      href={`mailto:${selectedApp.email}`}
                      className="hover:text-[#ff7900] hover:underline"
                    >
                      {selectedApp.email}
                    </a>
                  ) : (
                    <span className="text-[#666666]">Not provided</span>
                  )}
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                  Phone Number
                </span>
                <p className="mt-1 font-mono text-xs text-white">
                  {selectedApp.phone ? (
                    <a
                      href={`tel:${selectedApp.phone}`}
                      className="hover:text-[#ff7900] hover:underline"
                    >
                      {selectedApp.phone}
                    </a>
                  ) : (
                    <span className="text-[#666666]">Not provided</span>
                  )}
                </p>
              </div>
            </div>

            {/* Social Profiles (Always visible, shows explicit status if not entered) */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-[#222222] bg-[#101010] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                  GitHub Profile
                </span>
                {selectedApp.githubUrl ? (
                  <a
                    href={selectedApp.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block break-all font-mono text-xs text-[#ff7900] hover:underline"
                  >
                    {selectedApp.githubUrl} -&gt;
                  </a>
                ) : (
                  <p className="mt-1.5 font-mono text-xs text-[#666666]">
                    Not provided by applicant
                  </p>
                )}
              </div>

              <div className="rounded border border-[#222222] bg-[#101010] p-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                  LinkedIn Profile
                </span>
                {selectedApp.linkedinUrl ? (
                  <a
                    href={selectedApp.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block break-all font-mono text-xs text-[#ff7900] hover:underline"
                  >
                    {selectedApp.linkedinUrl} -&gt;
                  </a>
                ) : (
                  <p className="mt-1.5 font-mono text-xs text-[#666666]">
                    Not provided by applicant
                  </p>
                )}
              </div>
            </div>

            {/* Skills */}
            <div className="mt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                Skills
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedApp.skills?.length > 0 ? (
                  selectedApp.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-[#262626] bg-[#141414] px-2.5 py-1 font-mono text-xs text-[#d4d4d4]"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="font-mono text-xs text-[#666666]">
                    Not provided
                  </span>
                )}
              </div>
            </div>

            {/* Short Note */}
            <div className="mt-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#737373]">
                Applicant Note
              </span>
              <p className="mt-2 rounded border border-[#1f1f1f] bg-[#101010] p-3.5 text-sm leading-relaxed text-[#cfcfcf]">
                {selectedApp.note ? (
                  selectedApp.note
                ) : (
                  <span className="font-mono text-xs text-[#666666]">
                    No additional note provided by applicant.
                  </span>
                )}
              </p>
            </div>

            {/* Footer Review Controls */}
            <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#1f1f1f] pt-5 sm:flex-row sm:items-center">
              <span className="font-mono text-[11px] text-[#737373]">
                Submitted:{" "}
                {selectedApp.createdAt
                  ? new Date(selectedApp.createdAt).toLocaleString("en-IN")
                  : "—"}
              </span>

              <div className="flex items-center gap-2.5">
                <label className="font-mono text-xs text-[#8c8c8c]">
                  Status:
                </label>
                <select
                  value={selectedApp.status}
                  onChange={(e) =>
                    handleStatusChange(selectedApp.id, e.target.value)
                  }
                  className="cursor-pointer rounded border border-[#353535] bg-[#141414] px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-white"
                >
                  <option value="pending">Pending</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
