import { ValidationError } from "../../utils/errors.js";

export const STUDY_YEARS = Object.freeze([
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
]);

export const BRANCHES = Object.freeze([
  "Mechanical",
  "Civil",
  "CSE",
  "EEE",
  "ECE",
  "AI&DS",
  "AI&ML",
]);

export const APPLICATION_STATUSES = Object.freeze([
  "pending",
  "shortlisted",
  "accepted",
  "rejected",
]);

const YEAR_MAP = new Map([
  ["1", "1st Year"],
  ["1st", "1st Year"],
  ["1st year", "1st Year"],
  ["first year", "1st Year"],
  ["2", "2nd Year"],
  ["2nd", "2nd Year"],
  ["2nd year", "2nd Year"],
  ["second year", "2nd Year"],
  ["3", "3rd Year"],
  ["3rd", "3rd Year"],
  ["3rd year", "3rd Year"],
  ["third year", "3rd Year"],
  ["4", "4th Year"],
  ["4th", "4th Year"],
  ["4th year", "4th Year"],
  ["fourth year", "4th Year"],
]);

const BRANCH_MAP = new Map([
  ["mechanical", "Mechanical"],
  ["mech", "Mechanical"],
  ["me", "Mechanical"],
  ["civil", "Civil"],
  ["ce", "Civil"],
  ["cse", "CSE"],
  ["computer science", "CSE"],
  ["eee", "EEE"],
  ["triple e", "EEE"],
  ["ece", "ECE"],
  ["aids", "AI&DS"],
  ["ai&ds", "AI&DS"],
  ["ai & ds", "AI&DS"],
  ["ai-ds", "AI&DS"],
  ["aiml", "AI&ML"],
  ["aml", "AI&ML"],
  ["ai&ml", "AI&ML"],
  ["ai & ml", "AI&ML"],
  ["ai-ml", "AI&ML"],
]);

const STATUS_SET = new Set(APPLICATION_STATUSES);

function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, maxLen);
}

export function normalizeYear(raw) {
  const key = sanitizeText(String(raw ?? ""), 32).toLowerCase();
  return YEAR_MAP.get(key) || "";
}

export function normalizeBranch(raw) {
  const key = sanitizeText(String(raw ?? ""), 40).toLowerCase();
  return BRANCH_MAP.get(key) || "";
}

function validateHostUrl(raw, allowedHosts, label, required = true) {
  const trimmed = sanitizeText(String(raw ?? ""), 500);
  if (!trimmed) {
    return required
      ? { valid: false, message: `${label} is required.` }
      : { valid: true, value: "" };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, message: `${label} must be a valid URL.` };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, message: `${label} must start with https://` };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    allowedHosts &&
    !allowedHosts.some((h) => host === h || host.endsWith(`.${h}`))
  ) {
    return {
      valid: false,
      message: `${label} must be an official ${allowedHosts[0]} URL.`,
    };
  }

  return { valid: true, value: parsed.toString() };
}

function normalizeSkills(rawSkills) {
  if (rawSkills === undefined || rawSkills === null) return [];
  const arr = Array.isArray(rawSkills)
    ? rawSkills
    : typeof rawSkills === "string"
      ? rawSkills.split(/[,\n]+/)
      : [];

  const seen = new Set();
  const clean = [];
  for (const item of arr) {
    const skill = sanitizeText(String(item), 36);
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(skill);
    if (clean.length >= 15) break;
  }
  return clean;
}

export function validatePhoneNumber(rawPhone) {
  const cleaned = sanitizeText(String(rawPhone ?? ""), 24).replace(/[\s-]/g, "");
  const match = /^(?:\+91)?([6-9]\d{9})$/.exec(cleaned);
  if (!match) {
    return {
      valid: false,
      message: "Enter a valid 10-digit Indian mobile number.",
    };
  }
  return { valid: true, value: `+91${match[1]}` };
}

export function validateApplicationPayload(
  body,
  { allowedEmailDomain = "nbkrist.org", requireContact = true } = {}
) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  const errors = {};
  const data = {};

  const rollNumber = sanitizeText(body.rollNumber, 24).toUpperCase();
  if (!/^[A-Z0-9-]{4,24}$/.test(rollNumber)) {
    errors.rollNumber =
      "Enter a valid roll number (4-24 alphanumeric characters).";
  } else {
    data.rollNumber = rollNumber;
  }

  const fullName = sanitizeText(body.fullName, 100);
  if (fullName.length < 2) {
    errors.fullName = "Full name is required (at least 2 characters).";
  } else {
    data.fullName = fullName;
  }

  const rawEmail = sanitizeText(String(body.email ?? ""), 160).toLowerCase();
  if (requireContact || rawEmail) {
    const basicEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);
    const domain = rawEmail.split("@")[1];
    if (!basicEmail || domain !== allowedEmailDomain) {
      errors.email = `Only official @${allowedEmailDomain} college email addresses are accepted.`;
    } else {
      data.email = rawEmail;
    }
  } else {
    data.email = "";
  }

  const rawPhone = String(body.phone ?? "").trim();
  if (requireContact || rawPhone) {
    const phone = validatePhoneNumber(rawPhone);
    if (!phone.valid) {
      errors.phone = phone.message;
    } else {
      data.phone = phone.value;
    }
  } else {
    data.phone = "";
  }

  const section = sanitizeText(body.section, 16).toUpperCase();
  if (!section) {
    errors.section = "Section is required (e.g. A, B, C).";
  } else {
    data.section = section;
  }

  const year = normalizeYear(body.year);
  if (!year) {
    errors.year = `Year must be one of: ${STUDY_YEARS.join(", ")}.`;
  } else {
    data.year = year;
  }

  const branch = normalizeBranch(body.branch);
  if (!branch) {
    errors.branch = `Branch must be one of: ${BRANCHES.join(", ")}.`;
  } else {
    data.branch = branch;
  }

  const skills = normalizeSkills(body.skills);
  if (skills.length === 0) {
    errors.skills = "Please list at least one technical or community skill.";
  } else {
    data.skills = skills;
  }

  const github = validateHostUrl(
    body.githubUrl,
    ["github.com"],
    "GitHub profile link",
    false
  );
  if (!github.valid) {
    errors.githubUrl = github.message;
  } else {
    data.githubUrl = github.value;
  }

  const linkedin = validateHostUrl(
    body.linkedinUrl,
    ["linkedin.com"],
    "LinkedIn profile link",
    false
  );
  if (!linkedin.valid) {
    errors.linkedinUrl = linkedin.message;
  } else {
    data.linkedinUrl = linkedin.value;
  }

  data.note = sanitizeText(body.note ?? "", 1000);

  if (Object.keys(errors).length > 0) {
    throw new ValidationError(
      "Please review the highlighted application fields.",
      errors
    );
  }

  return data;
}

export function validateStatusPatch(body) {
  const status = sanitizeText(String(body?.status || ""), 24).toLowerCase();
  if (!STATUS_SET.has(status)) {
    throw new ValidationError(
      `Status must be one of: ${APPLICATION_STATUSES.join(", ")}.`
    );
  }
  return { status };
}

export function validateApplicationListQuery(query = {}) {
  const status = String(query.status || "all").trim().toLowerCase();
  const branchRaw = String(query.branch || "all").trim();
  const yearRaw = String(query.year || "all").trim();
  const q = sanitizeText(String(query.q || ""), 100);

  if (status !== "all" && !STATUS_SET.has(status)) {
    throw new ValidationError(
      `Invalid status filter. Allowed: all, ${APPLICATION_STATUSES.join(", ")}.`
    );
  }

  const branch = branchRaw.toLowerCase() === "all" ? "all" : normalizeBranch(branchRaw);
  if (branchRaw.toLowerCase() !== "all" && !branch) {
    throw new ValidationError(`Invalid branch filter: ${branchRaw}`);
  }

  const year = yearRaw.toLowerCase() === "all" ? "all" : normalizeYear(yearRaw);
  if (yearRaw.toLowerCase() !== "all" && !year) {
    throw new ValidationError(`Invalid year filter: ${yearRaw}`);
  }

  const pageRaw = Number.parseInt(String(query.page || "1"), 10);
  const limitRaw = Number.parseInt(String(query.limit || "30"), 10);

  return {
    status,
    branch,
    year,
    q,
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
    limit: Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 50) : 30,
  };
}
