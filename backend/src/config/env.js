import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword } from "../utils/crypto.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, "..", "..");

function loadDotEnv() {
  const envPath = path.join(BACKEND_ROOT, ".env");
  if (!fs.existsSync(envPath)) return;

  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function parsePositiveInt(raw, fallback, name) {
  if (raw === undefined || raw === "") return fallback;
  const num = Number.parseInt(raw, 10);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(`Invalid positive integer for ${name}: ${raw}`);
  }
  return num;
}

export function loadConfig(overrides = {}) {
  if (process.env.NODE_ENV !== "test") {
    loadDotEnv();
  }

  const env = { ...process.env, ...overrides };
  const nodeEnv = env.NODE_ENV || "development";
  const isProd = nodeEnv === "production";

  const jwtSecret = env.JWT_SECRET || "";
  if (jwtSecret.length < 32) {
    throw new Error(
      "JWT_SECRET must be set and at least 32 characters long."
    );
  }
  if (isProd && jwtSecret.includes("change-in-production")) {
    throw new Error(
      "JWT_SECRET cannot use the default development value in production."
    );
  }

  const adminUsername = (env.ADMIN_USERNAME || "").trim();
  if (!adminUsername) {
    throw new Error("ADMIN_USERNAME must be configured.");
  }

  let adminPasswordHash = (env.ADMIN_PASSWORD_HASH || "").trim();
  if (!adminPasswordHash) {
    const plainPassword = env.ADMIN_PASSWORD || "";
    if (plainPassword.length < 8) {
      throw new Error(
        "Either ADMIN_PASSWORD_HASH or an ADMIN_PASSWORD (>= 8 chars) must be set."
      );
    }
    adminPasswordHash = hashPassword(plainPassword);
  }

  const rawOrigins = (env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, "").toLowerCase())
    .filter(Boolean);

  const dbPathRaw = env.DB_PATH || "./data/awssbg.sqlite";
  const dbPath =
    dbPathRaw === ":memory:"
      ? ":memory:"
      : path.isAbsolute(dbPathRaw)
        ? dbPathRaw
        : path.resolve(BACKEND_ROOT, dbPathRaw);

  return Object.freeze({
    nodeEnv,
    isProd,
    port: parsePositiveInt(env.PORT, 5000, "PORT"),
    host: env.HOST || "0.0.0.0",
    corsOrigins: Object.freeze(rawOrigins),
    dbPath,
    seedDemoEvents: env.SEED_DEMO_EVENTS !== "false",
    admin: Object.freeze({
      username: adminUsername,
      passwordHash: adminPasswordHash,
    }),
    jwt: Object.freeze({
      secret: jwtSecret,
      ttlSeconds: parsePositiveInt(env.JWT_TTL_SECONDS, 28800, "JWT_TTL_SECONDS"),
      cookieName: "awssbg_admin_session",
      issuer: "awssbg-nbkrist-api",
    }),
    cache: Object.freeze({
      eventsTtlMs: parsePositiveInt(
        env.EVENTS_CACHE_TTL_MS,
        30000,
        "EVENTS_CACHE_TTL_MS"
      ),
      maxEntries: 128,
    }),
    rateLimit: Object.freeze({
      authMax: parsePositiveInt(env.AUTH_RATE_LIMIT_MAX, 8, "AUTH_RATE_LIMIT_MAX"),
      authWindowMs: parsePositiveInt(
        env.AUTH_RATE_LIMIT_WINDOW_MS,
        900000,
        "AUTH_RATE_LIMIT_WINDOW_MS"
      ),
      apiMax: parsePositiveInt(env.API_RATE_LIMIT_MAX, 180, "API_RATE_LIMIT_MAX"),
      apiWindowMs: parsePositiveInt(
        env.API_RATE_LIMIT_WINDOW_MS,
        60000,
        "API_RATE_LIMIT_WINDOW_MS"
      ),
    }),
    cloudinary: Object.freeze({
      cloudName: (env.CLOUDINARY_CLOUD_NAME || "").trim(),
      apiKey: (env.CLOUDINARY_API_KEY || "").trim(),
      apiSecret: (env.CLOUDINARY_API_SECRET || "").trim(),
      folder: (env.CLOUDINARY_UPLOAD_FOLDER || "awssbg/events").trim(),
      configured: Boolean(
        (env.CLOUDINARY_CLOUD_NAME || "").trim() &&
          (env.CLOUDINARY_API_KEY || "").trim() &&
          (env.CLOUDINARY_API_SECRET || "").trim()
      ),
    }),
    googleSheetsWebhookUrl: (env.GOOGLE_SHEETS_WEBHOOK_URL || "").trim(),
    applications: Object.freeze({
      allowedEmailDomain: (env.ALLOWED_COLLEGE_EMAIL_DOMAIN || "nbkrist.org")
        .trim()
        .toLowerCase()
        .replace(/^@/, ""),
    }),
  });
}
