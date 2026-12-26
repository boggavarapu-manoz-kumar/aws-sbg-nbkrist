import { ValidationError } from "../../utils/errors.js";

export const EVENT_CATEGORIES = Object.freeze([
  "workshop",
  "hackathon",
  "tech-talk",
  "study-jam",
  "cloud-lab",
  "community",
]);

export const EVENT_MODES = Object.freeze(["in-person", "online", "hybrid"]);

export const EVENT_STATUSES = Object.freeze([
  "all",
  "ongoing",
  "upcoming",
  "past",
]);

const CATEGORY_SET = new Set(EVENT_CATEGORIES);
const MODE_SET = new Set(EVENT_MODES);
const STATUS_SET = new Set(EVENT_STATUSES);

function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, maxLen);
}

export function validateMeetupUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, message: "Meetup.com registration link is required." };
  }

  const trimmed = rawUrl.trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, message: "Registration link must be a valid URL." };
  }

  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      message: "Meetup.com link must start with https://",
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isMeetupHost = host === "meetup.com" || host.endsWith(".meetup.com");
  if (!isMeetupHost) {
    return {
      valid: false,
      message: "Registration link must be an official meetup.com URL.",
    };
  }

  return { valid: true, value: parsed.toString() };
}

function validateBannerUrl(rawUrl) {
  if (rawUrl === undefined || rawUrl === null || String(rawUrl).trim() === "") {
    return { valid: true, value: "" };
  }
  const trimmed = String(rawUrl).trim();
  if (trimmed.startsWith("/images/")) {
    return { valid: true, value: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return { valid: false, message: "Banner URL must use https:// or /images/..." };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, message: "Banner URL must be a valid URL." };
  }
}

function parseIsoDate(raw) {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function normalizeTags(rawTags) {
  if (rawTags === undefined || rawTags === null) return [];
  const arr = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === "string"
      ? rawTags.split(",")
      : [];

  const seen = new Set();
  const clean = [];
  for (const item of arr) {
    const tag = sanitizeText(String(item), 28);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(tag);
    if (clean.length >= 8) break;
  }
  return clean;
}

export function validateEventPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  const errors = {};
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = sanitizeText(body.title, 140);
    if (title.length < 3) {
      errors.title = "Title must be between 3 and 140 characters.";
    } else {
      data.title = title;
    }
  }

  if (!partial || body.shortDescription !== undefined) {
    const shortDescription = sanitizeText(body.shortDescription, 280);
    if (shortDescription.length < 10) {
      errors.shortDescription =
        "Short summary must be between 10 and 280 characters.";
    } else {
      data.shortDescription = shortDescription;
    }
  }

  if (!partial || body.description !== undefined) {
    const description = sanitizeText(body.description, 12000);
    if (description.length < 20) {
      errors.description =
        "Full event description must be at least 20 characters.";
    } else {
      data.description = description;
    }
  }

  if (!partial || body.category !== undefined) {
    const category = sanitizeText(body.category, 32).toLowerCase();
    if (!CATEGORY_SET.has(category)) {
      errors.category = `Category must be one of: ${EVENT_CATEGORIES.join(", ")}.`;
    } else {
      data.category = category;
    }
  }

  if (!partial || body.mode !== undefined) {
    const mode = sanitizeText(body.mode, 32).toLowerCase();
    if (!MODE_SET.has(mode)) {
      errors.mode = `Mode must be one of: ${EVENT_MODES.join(", ")}.`;
    } else {
      data.mode = mode;
    }
  }

  if (!partial || body.venue !== undefined) {
    const venue = sanitizeText(body.venue, 160);
    if (venue.length < 2) {
      errors.venue = "Venue or platform location is required.";
    } else {
      data.venue = venue;
    }
  }

  if (!partial || body.speaker !== undefined) {
    data.speaker = sanitizeText(body.speaker ?? "", 140);
  }

  if (!partial || body.startTime !== undefined) {
    const startTime = parseIsoDate(body.startTime);
    if (!startTime) {
      errors.startTime = "Valid ISO-8601 start time is required.";
    } else {
      data.startTime = startTime;
    }
  }

  if (!partial || body.endTime !== undefined) {
    const endTime = parseIsoDate(body.endTime);
    if (!endTime) {
      errors.endTime = "Valid ISO-8601 end time is required.";
    } else {
      data.endTime = endTime;
    }
  }

  if (data.startTime && data.endTime && data.endTime <= data.startTime) {
    errors.endTime = "End time must be strictly after start time.";
  }

  if (!partial || body.meetupUrl !== undefined) {
    const meetup = validateMeetupUrl(body.meetupUrl);
    if (!meetup.valid) {
      errors.meetupUrl = meetup.message;
    } else {
      data.meetupUrl = meetup.value;
    }
  }

  if (!partial || body.bannerUrl !== undefined) {
    const banner = validateBannerUrl(body.bannerUrl);
    if (!banner.valid) {
      errors.bannerUrl = banner.message;
    } else {
      data.bannerUrl = banner.value;
    }
  }

  if (!partial || body.bannerPublicId !== undefined) {
    data.bannerPublicId = sanitizeText(body.bannerPublicId ?? "", 220);
  }

  if (!partial || body.tags !== undefined) {
    data.tags = normalizeTags(body.tags);
  }

  if (!partial || body.capacity !== undefined) {
    if (body.capacity === null || body.capacity === "" || body.capacity === undefined) {
      data.capacity = null;
    } else {
      const cap = Number(body.capacity);
      if (!Number.isInteger(cap) || cap < 1 || cap > 100000) {
        errors.capacity = "Capacity must be a positive integer (1 - 100000).";
      } else {
        data.capacity = cap;
      }
    }
  }

  if (!partial || body.isFeatured !== undefined) {
    data.isFeatured = Boolean(body.isFeatured);
  }

  if (!partial || body.isPublished !== undefined) {
    data.isPublished = body.isPublished === undefined ? true : Boolean(body.isPublished);
  }

  if (Object.keys(errors).length > 0) {
    throw new ValidationError("Please fix the highlighted event fields.", errors);
  }

  return data;
}

export function validateListQuery(query = {}) {
  const status = String(query.status || "all").trim().toLowerCase();
  const category = String(query.category || "all").trim().toLowerCase();
  const mode = String(query.mode || "all").trim().toLowerCase();
  const q = sanitizeText(String(query.q || ""), 100);

  if (!STATUS_SET.has(status)) {
    throw new ValidationError(
      `Invalid status filter. Allowed: ${EVENT_STATUSES.join(", ")}.`
    );
  }
  if (category !== "all" && !CATEGORY_SET.has(category)) {
    throw new ValidationError(
      `Invalid category filter. Allowed: all, ${EVENT_CATEGORIES.join(", ")}.`
    );
  }
  if (mode !== "all" && !MODE_SET.has(mode)) {
    throw new ValidationError(
      `Invalid mode filter. Allowed: all, ${EVENT_MODES.join(", ")}.`
    );
  }

  const pageRaw = Number.parseInt(String(query.page || "1"), 10);
  const limitRaw = Number.parseInt(String(query.limit || "24"), 10);

  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit =
    Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 50) : 24;

  const featured =
    query.featured === "true" || query.featured === "1" ? true : undefined;

  return { status, category, mode, q, featured, page, limit };
}
