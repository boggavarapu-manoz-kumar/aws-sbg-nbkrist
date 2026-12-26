"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  getOptimizedEventThumbnail,
  uploadThumbnailToCloudinary,
} from "@/lib/cloudinary";
import ArticleEditor from "@/components/ArticleEditor";
import AdminApplicationsPanel from "@/components/AdminApplicationsPanel";
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  MODE_LABELS,
  MODE_OPTIONS,
  STATUS_TABS,
  formatEventDateRange,
  toLocalDateTimeInput,
} from "@/lib/eventMeta";

const MEETUP_GROUP_PREFIX =
  "https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology/events/";

const EMPTY_FORM = {
  title: "",
  shortDescription: "",
  description: "",
  category: "workshop",
  mode: "in-person",
  venue: "",
  speaker: "",
  startTime: "",
  endTime: "",
  meetupUrl: "",
  bannerUrl: "",
  bannerPublicId: "",
  tags: "",
  capacity: "",
  isFeatured: false,
  isPublished: true,
};

function isValidMeetupInput(value) {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === "https:" &&
      (host === "meetup.com" || host.endsWith(".meetup.com"))
    );
  } catch {
    return false;
  }
}

function previewStatus(startLocal, endLocal) {
  if (!startLocal || !endLocal) return null;
  const start = new Date(startLocal).getTime();
  const end = new Date(endLocal).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return "invalid";
  const now = Date.now();
  if (start <= now && end >= now) return "ongoing";
  if (start > now) return "upcoming";
  return "past";
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("events"); // "events" | "applications"

  const [events, setEvents] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    ongoing: 0,
    upcoming: 0,
    past: 0,
    drafts: 0,
  });
  const [listLoading, setListLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  // Slide-over composer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Cloudinary thumbnail upload state
  const [cloudinaryStatus, setCloudinaryStatus] = useState({ configured: false });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [notice, setNotice] = useState({ type: "", message: "" });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const showNotice = useCallback((type, message) => {
    setNotice({ type, message });
  }, []);

  const triggerReload = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getAdminSession()
      .then((data) => {
        if (!active) return;
        setAdmin(data.admin);
        setAuthLoading(false);
        return api.getUploadStatus().catch(() => ({ configured: false }));
      })
      .then((status) => {
        if (active && status) {
          setCloudinaryStatus(status);
        }
      })
      .catch(() => {
        if (active) router.replace("/login/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (authLoading || !admin) return;
    let active = true;

    api
      .listAdminEvents({
        status: statusFilter,
        q: searchFilter.trim(),
      })
      .then((data) => {
        if (!active) return;
        setEvents(data.items || []);
        if (data.counts) setCounts(data.counts);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          router.replace("/login/admin/login");
          return;
        }
        showNotice("error", err?.message || "Failed to load events.");
      })
      .finally(() => {
        if (active) setListLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    authLoading,
    admin,
    statusFilter,
    searchFilter,
    refreshTick,
    router,
    showNotice,
  ]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, saving]);

  const schedulePreview = useMemo(
    () => previewStatus(form.startTime, form.endTime),
    [form.startTime, form.endTime]
  );

  const meetupValid = useMemo(
    () => isValidMeetupInput(form.meetupUrl),
    [form.meetupUrl]
  );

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

  const openCreateDrawer = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setUploadError("");
    setUploadProgress(0);
    setDrawerOpen(true);
  };

  const openEditDrawer = (ev) => {
    setEditingId(ev.id);
    setFieldErrors({});
    setUploadError("");
    setUploadProgress(0);
    setForm({
      title: ev.title,
      shortDescription: ev.shortDescription,
      description: ev.description,
      category: ev.category,
      mode: ev.mode,
      venue: ev.venue,
      speaker: ev.speaker || "",
      startTime: toLocalDateTimeInput(ev.startTime),
      endTime: toLocalDateTimeInput(ev.endTime),
      meetupUrl: ev.meetupUrl,
      bannerUrl: ev.bannerUrl || "",
      bannerPublicId: ev.bannerPublicId || "",
      tags: (ev.tags || []).join(", "),
      capacity: ev.capacity ? String(ev.capacity) : "",
      isFeatured: Boolean(ev.isFeatured),
      isPublished: Boolean(ev.isPublished),
    });
    setDrawerOpen(true);
  };

  const handleImageFile = async (file) => {
    if (!file) return;
    setUploadError("");
    setUploadingImage(true);
    setUploadProgress(5);
    try {
      const uploaded = await uploadThumbnailToCloudinary(file, (pct) =>
        setUploadProgress(pct)
      );
      setForm((prev) => ({
        ...prev,
        bannerUrl: uploaded.secureUrl,
        bannerPublicId: uploaded.publicId,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.bannerUrl;
        return next;
      });
    } catch (err) {
      setUploadError(err?.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const closeDrawer = () => {
    if (saving) return;
    setDrawerOpen(false);
    setEditingId(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice({ type: "", message: "" });
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      category: form.category,
      mode: form.mode,
      venue: form.venue.trim(),
      speaker: form.speaker.trim(),
      startTime: form.startTime ? new Date(form.startTime).toISOString() : "",
      endTime: form.endTime ? new Date(form.endTime).toISOString() : "",
      meetupUrl: form.meetupUrl.trim(),
      bannerUrl: form.bannerUrl.trim(),
      bannerPublicId: form.bannerPublicId.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      capacity: form.capacity ? Number.parseInt(form.capacity, 10) : null,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.updateEvent(editingId, payload);
        showNotice("success", `Updated "${payload.title}".`);
      } else {
        await api.createEvent(payload);
        showNotice("success", `Published "${payload.title}".`);
      }
      setDrawerOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      triggerReload();
    } catch (err) {
      if (err?.status === 401) {
        router.replace("/login/admin/login");
        return;
      }
      if (err?.details && typeof err.details === "object") {
        setFieldErrors(err.details);
      }
      showNotice("error", err?.message || "Could not save event.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (ev) => {
    try {
      await api.updateEvent(ev.id, { isPublished: !ev.isPublished });
      showNotice(
        "success",
        ev.isPublished
          ? `"${ev.title}" moved to drafts.`
          : `"${ev.title}" is now live.`
      );
      triggerReload();
    } catch (err) {
      showNotice("error", err?.message || "Failed to update visibility.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteEvent(id);
      setConfirmDeleteId(null);
      showNotice("success", "Event permanently deleted.");
      triggerReload();
    } catch (err) {
      showNotice("error", err?.message || "Failed to delete event.");
    }
  };

  const handleLogout = async () => {
    try {
      await api.logoutAdmin();
    } finally {
      router.replace("/login/admin/login");
    }
  };

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <span className="font-mono text-xs tracking-[0.2em] text-[#8c8c8c]">
          VERIFYING ADMIN SESSION...
        </span>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#f5f5f5]">
      {/* Minimal Sticky Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#1f1f1f] bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#ff7900]" />
              <span className="font-mono text-sm font-medium tracking-wider text-white">
                AWS SBG · ADMIN
              </span>
            </div>

            <nav className="flex items-center gap-1 rounded border border-[#222222] bg-[#101010] p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setActiveSection("events")}
                className={`cursor-pointer rounded-xs px-2.5 py-1 transition-colors ${
                  activeSection === "events"
                    ? "bg-white font-semibold text-[#080808]"
                    : "text-[#8c8c8c] hover:text-white"
                }`}
              >
                Events
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("applications")}
                className={`cursor-pointer rounded-xs px-2.5 py-1 transition-colors ${
                  activeSection === "applications"
                    ? "bg-white font-semibold text-[#080808]"
                    : "text-[#8c8c8c] hover:text-white"
                }`}
              >
                Team Applications
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/#events"
              target="_blank"
              className="hidden font-mono text-xs text-[#9a9a9a] transition-colors hover:text-white sm:inline-block"
            >
              View Site -&gt;
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer font-mono text-xs text-[#8c8c8c] transition-colors hover:text-white"
            >
              Sign out
            </button>
            {activeSection === "events" && (
              <button
                type="button"
                onClick={openCreateDrawer}
                className="cursor-pointer rounded border border-white bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-[#080808] transition-colors duration-200 hover:bg-transparent hover:text-white"
              >
                + New Event
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {activeSection === "applications" ? (
          <AdminApplicationsPanel
            onUnauthorized={() => router.replace("/login/admin/login")}
          />
        ) : (
          <>
        {/* Page Heading + Inline Quiet Summary */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-mono text-2xl font-medium tracking-wide text-white sm:text-3xl">
              Events
            </h1>
            <p className="mt-1 text-sm text-[#8c8c8c]">
              Publish, edit, and manage NBKRIST chapter sessions and Meetup links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[#8c8c8c]">
            <span>
              Total <strong className="text-white">{counts.all}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#69E83F]" />
              Live <strong className="text-white">{counts.ongoing}</strong>
            </span>
            <span>
              Upcoming <strong className="text-white">{counts.upcoming}</strong>
            </span>
            <span>
              Past <strong className="text-white">{counts.past}</strong>
            </span>
            <span>
              Drafts <strong className="text-white">{counts.drafts || 0}</strong>
            </span>
          </div>
        </div>

        {/* Inline Notice */}
        {notice.message && (
          <div
            role="status"
            className={`mt-6 flex items-center justify-between rounded border px-4 py-2.5 font-mono text-xs ${
              notice.type === "error"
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

        {/* Filter Bar (Underline Tabs + Minimal Search) */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-b border-[#222222] pb-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-6">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative -mb-[13px] cursor-pointer pb-3 font-mono text-xs transition-colors ${
                    active ? "text-white" : "text-[#7a7a7a] hover:text-white"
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

          <div className="flex items-center gap-2 border-b border-[#2b2b2b] pb-1 focus-within:border-white sm:w-60">
            <svg
              className="h-3.5 w-3.5 shrink-0 text-[#666666]"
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
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search title, venue..."
              className="w-full bg-transparent font-mono text-xs text-white placeholder-[#595959] outline-none"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter("")}
                className="cursor-pointer font-mono text-[10px] text-[#8c8c8c] hover:text-white"
              >
                CLR
              </button>
            )}
          </div>
        </div>

        {/* Clean Event Ledger */}
        <section className="mt-4">
          {listLoading ? (
            <div className="py-16 text-center font-mono text-xs text-[#6e6e6e]">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded border border-dashed border-[#262626] py-16 text-center">
              <p className="font-mono text-sm text-white">No events found</p>
              <p className="mt-1.5 text-xs text-[#7a7a7a]">
                {searchFilter || statusFilter !== "all"
                  ? "Adjust your filter or search query."
                  : "Create your first AWS SBG event to publish it live."}
              </p>
              <button
                type="button"
                onClick={openCreateDrawer}
                className="mt-5 cursor-pointer rounded border border-white bg-white px-4 py-2 font-mono text-xs font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white"
              >
                + Post Event
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#1c1c1c] border-b border-[#1c1c1c]">
              {events.map((ev) => {
                const { dateLabel, timeLabel } = formatEventDateRange(
                  ev.startTime,
                  ev.endTime
                );
                const categoryLabel =
                  CATEGORY_META[ev.category]?.label || ev.category;
                const isOngoing = ev.status === "ongoing";
                const isPast = ev.status === "past";

                return (
                  <div
                    key={ev.id}
                    className="group flex flex-col justify-between gap-4 py-5 transition-colors hover:bg-[#0d0d0d] sm:flex-row sm:items-center sm:px-3"
                  >
                    {/* Left: Mini Thumbnail + Title + Meta */}
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <div className="hidden aspect-[16/9] w-24 shrink-0 overflow-hidden rounded border border-[#242424] bg-[#111111] sm:block">
                        {ev.bannerUrl ? (
                          <img
                            src={getOptimizedEventThumbnail(ev.bannerUrl, {
                              width: 320,
                              height: 180,
                            })}
                            alt={ev.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-[9px] text-[#4d4d4d]">
                            NO IMG
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            isOngoing
                              ? "text-[#69E83F]"
                              : isPast
                                ? "text-[#666666]"
                                : "text-[#ff7900]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isOngoing
                                ? "bg-[#69E83F] animate-pulse"
                                : isPast
                                  ? "bg-[#525252]"
                                  : "bg-[#ff7900]"
                            }`}
                          />
                          {isOngoing
                            ? "LIVE"
                            : isPast
                              ? "PAST"
                              : "UPCOMING"}
                        </span>

                        {!ev.isPublished && (
                          <>
                            <span className="text-[#333333]">/</span>
                            <span className="text-[#b6b6b6]">DRAFT</span>
                          </>
                        )}

                        <span className="text-[#333333]">/</span>
                        <span className="uppercase text-[#8c8c8c]">
                          {categoryLabel}
                        </span>
                        <span className="text-[#333333]">/</span>
                        <span className="text-[#737373]">
                          {MODE_LABELS[ev.mode] || ev.mode}
                        </span>
                      </div>

                      <h2 className="mt-1.5 truncate font-mono text-base font-medium text-white">
                        {ev.title}
                      </h2>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#8c8c8c]">
                        <span>
                          {dateLabel}
                          {timeLabel ? ` · ${timeLabel}` : ""}
                        </span>
                        <span className="truncate">{ev.venue}</span>
                        <a
                          href={ev.meetupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#ff7900] hover:underline"
                        >
                          Meetup link -&gt;
                        </a>
                      </div>
                      </div>
                    </div>

                    {/* Right: Quiet Actions */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditDrawer(ev)}
                        className="cursor-pointer rounded border border-[#2a2a2a] bg-[#121212] px-3 py-1.5 font-mono text-xs text-white transition-colors hover:border-white"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePublish(ev)}
                        className="cursor-pointer rounded border border-[#242424] px-3 py-1.5 font-mono text-xs text-[#9a9a9a] transition-colors hover:border-[#454545] hover:text-white"
                      >
                        {ev.isPublished ? "Hide" : "Publish"}
                      </button>

                      {confirmDeleteId === ev.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(ev.id)}
                            className="cursor-pointer rounded border border-[#F04491] bg-[#F04491] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#080808]"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded border border-[#2a2a2a] px-2.5 py-1.5 font-mono text-xs text-[#8c8c8c] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ev.id)}
                          className="cursor-pointer rounded border border-transparent px-2.5 py-1.5 font-mono text-xs text-[#6e6e6e] transition-colors hover:border-[#3a202c] hover:text-[#ff8ab8]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
          </>
        )}
      </main>

      {/* Focused Slide-Over Event Composer Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="composer-title"
          onClick={closeDrawer}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#262626] bg-[#0b0b0b] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#1f1f1f] px-6 py-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff7900]">
                  {editingId ? "Edit Session" : "Create Session"}
                </span>
                <h2
                  id="composer-title"
                  className="font-mono text-lg text-white"
                >
                  {editingId ? "Update Event" : "New Event"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="cursor-pointer rounded border border-[#2a2a2a] px-2.5 py-1 font-mono text-[11px] text-[#9a9a9a] hover:border-white hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="event-composer-form"
              onSubmit={handleSubmit}
              className="flex-1 space-y-6 overflow-y-auto px-6 py-6"
            >
              {/* Section 0: High-Clarity Event Thumbnail (Cloudinary Direct Upload) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e6e]">
                    01 · Event Thumbnail (16:9 HD)
                  </p>
                  <span
                    className={`font-mono text-[10px] ${
                      cloudinaryStatus.configured
                        ? "text-[#69E83F]"
                        : "text-[#8c8c8c]"
                    }`}
                  >
                    {cloudinaryStatus.configured
                      ? "Cloudinary Connected"
                      : "Cloudinary Pending"}
                  </span>
                </div>

                {form.bannerUrl ? (
                  <div className="overflow-hidden rounded border border-[#2a2a2a] bg-[#111111]">
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0a0a0a]">
                      <img
                        src={getOptimizedEventThumbnail(form.bannerUrl, {
                          width: 1280,
                          height: 720,
                        })}
                        alt="Event thumbnail preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-[#1f1f1f] px-3 py-2 font-mono text-[11px]">
                      <span className="truncate text-[#8c8c8c]">
                        {form.bannerPublicId || "External HTTPS image"}
                      </span>
                      <div className="flex shrink-0 items-center gap-3 pl-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingImage}
                          className="cursor-pointer text-white hover:text-[#ff7900]"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              bannerUrl: "",
                              bannerPublicId: "",
                            }))
                          }
                          className="cursor-pointer text-[#8c8c8c] hover:text-[#ff8ab8]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void handleImageFile(file);
                    }}
                    onClick={() => !uploadingImage && fileInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded border border-dashed px-4 py-8 text-center transition-colors ${
                      isDragging
                        ? "border-[#ff7900] bg-[#16110b]"
                        : "border-[#2e2e2e] bg-[#101010] hover:border-[#555555]"
                    }`}
                  >
                    <p className="font-mono text-xs text-white">
                      {uploadingImage
                        ? `Uploading to Cloudinary... ${uploadProgress}%`
                        : "Drop 16:9 event thumbnail here, or click to browse"}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#737373]">
                      JPG, PNG, WebP, or AVIF · Max 10 MB · Stored in original HD
                    </p>
                    {uploadingImage && (
                      <div className="mt-3 h-1 w-48 overflow-hidden rounded bg-[#222222]">
                        <div
                          className="h-full bg-[#ff7900] transition-all duration-150"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImageFile(file);
                  }}
                  className="hidden"
                />

                {!cloudinaryStatus.configured && (
                  <p className="font-mono text-[11px] text-[#8c8c8c]">
                    Add <code className="text-[#d4d4d4]">CLOUDINARY_CLOUD_NAME</code>,{" "}
                    <code className="text-[#d4d4d4]">CLOUDINARY_API_KEY</code>, and{" "}
                    <code className="text-[#d4d4d4]">CLOUDINARY_API_SECRET</code> in{" "}
                    <code className="text-[#d4d4d4]">backend/.env</code> (or Render env) to enable direct uploads, or paste an HTTPS URL below.
                  </p>
                )}

                <div>
                  <input
                    type="url"
                    value={form.bannerUrl}
                    onChange={(e) => {
                      updateField("bannerUrl", e.target.value);
                      updateField("bannerPublicId", "");
                    }}
                    placeholder="Or paste an https:// thumbnail URL directly..."
                    className="w-full rounded border border-[#242424] bg-[#121212] px-3 py-1.5 font-mono text-[11px] text-[#cfcfcf] placeholder-[#525252] outline-none focus:border-white"
                  />
                </div>

                {(uploadError || fieldErrors.bannerUrl) && (
                  <p className="font-mono text-[11px] text-[#ff8ab8]">
                    {uploadError || fieldErrors.bannerUrl}
                  </p>
                )}
              </div>

              {/* Section 1: Basics */}
              <div className="space-y-4 border-t border-[#1c1c1c] pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e6e]">
                  02 · Basics
                </p>

                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="e.g. AWS Serverless Builder Jam"
                    className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                  />
                  {fieldErrors.title && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.title}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white"
                    >
                      {CATEGORY_OPTIONS.filter((c) => c.id !== "all").map(
                        (cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Format *
                    </label>
                    <select
                      value={form.mode}
                      onChange={(e) => updateField("mode", e.target.value)}
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white"
                    >
                      {MODE_OPTIONS.filter((m) => m.id !== "all").map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#b6b6b6]">
                    Short Summary *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.shortDescription}
                    onChange={(e) =>
                      updateField("shortDescription", e.target.value)
                    }
                    placeholder="Concise 1-2 line overview for the event card..."
                    className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                  />
                  {fieldErrors.shortDescription && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.shortDescription}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-xs text-[#b6b6b6]">
                    Full Event Article &amp; Agenda *
                  </label>
                  <ArticleEditor
                    value={form.description}
                    onChange={(val) => updateField("description", val)}
                    error={fieldErrors.description}
                  />
                  {fieldErrors.description && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Section 2: Schedule & Location */}
              <div className="space-y-4 border-t border-[#1c1c1c] pt-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e6e]">
                    03 · Schedule &amp; Location
                  </p>
                  {schedulePreview && (
                    <span
                      className={`font-mono text-[11px] ${
                        schedulePreview === "invalid"
                          ? "text-[#ff8ab8]"
                          : schedulePreview === "ongoing"
                            ? "text-[#69E83F]"
                            : schedulePreview === "upcoming"
                              ? "text-[#ff7900]"
                              : "text-[#8c8c8c]"
                      }`}
                    >
                      {schedulePreview === "invalid"
                        ? "End must be after start"
                        : `Status: ${schedulePreview.toUpperCase()}`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Start *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.startTime}
                      onChange={(e) => updateField("startTime", e.target.value)}
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white"
                    />
                    {fieldErrors.startTime && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.startTime}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      End *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.endTime}
                      onChange={(e) => updateField("endTime", e.target.value)}
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white"
                    />
                    {fieldErrors.endTime && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.endTime}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Venue / Platform *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.venue}
                      onChange={(e) => updateField("venue", e.target.value)}
                      placeholder="NBKRIST Auditorium"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                    {fieldErrors.venue && (
                      <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                        {fieldErrors.venue}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Speaker / Host
                    </label>
                    <input
                      type="text"
                      value={form.speaker}
                      onChange={(e) => updateField("speaker", e.target.value)}
                      placeholder="B. Manoj Kumar"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 text-sm text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Meetup Registration & Visibility */}
              <div className="space-y-4 border-t border-[#1c1c1c] pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e6e6e]">
                  04 · Registration &amp; Publishing
                </p>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-xs text-[#b6b6b6]">
                      Meetup.com Registration Link *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("meetupUrl", MEETUP_GROUP_PREFIX)
                      }
                      className="cursor-pointer font-mono text-[11px] text-[#ff7900] hover:text-white"
                    >
                      Insert group prefix
                    </button>
                  </div>
                  <input
                    type="url"
                    required
                    value={form.meetupUrl}
                    onChange={(e) => updateField("meetupUrl", e.target.value)}
                    placeholder="https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology/events/..."
                    className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                  />
                  {form.meetupUrl && (
                    <p
                      className={`mt-1 font-mono text-[11px] ${
                        meetupValid ? "text-[#69E83F]" : "text-[#ff8ab8]"
                      }`}
                    >
                      {meetupValid
                        ? "Valid meetup.com link"
                        : "Link must be an https://meetup.com or https://www.meetup.com URL"}
                    </p>
                  )}
                  {fieldErrors.meetupUrl && (
                    <p className="mt-1 font-mono text-[11px] text-[#ff8ab8]">
                      {fieldErrors.meetupUrl}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Topics (comma separated)
                    </label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => updateField("tags", e.target.value)}
                      placeholder="Lambda, VPC, IAM"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-[#b6b6b6]">
                      Capacity
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100000"
                      value={form.capacity}
                      onChange={(e) => updateField("capacity", e.target.value)}
                      placeholder="150"
                      className="mt-1.5 w-full rounded border border-[#2a2a2a] bg-[#121212] px-3 py-2 font-mono text-xs text-white placeholder-[#525252] outline-none focus:border-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-[#d4d4d4]">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        updateField("isPublished", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#ff7900]"
                    />
                    Published (visible on site)
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-[#d4d4d4]">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        updateField("isFeatured", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#ff7900]"
                    />
                    Featured
                  </label>
                </div>
              </div>
            </form>

            {/* Sticky Drawer Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-[#1f1f1f] px-6 py-4">
              <button
                type="button"
                onClick={closeDrawer}
                disabled={saving}
                className="cursor-pointer rounded border border-[#2a2a2a] px-4 py-2 font-mono text-xs text-[#9a9a9a] transition-colors hover:border-white hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="event-composer-form"
                disabled={saving}
                className="cursor-pointer rounded border border-white bg-white px-5 py-2 font-mono text-xs font-semibold text-[#080808] transition-colors hover:bg-transparent hover:text-white disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Publish Event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
