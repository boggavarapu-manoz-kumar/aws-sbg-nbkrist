export class ApiError extends Error {
  constructor(message, { status = 500, code = "REQUEST_FAILED", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const CLIENT_CACHE_TTL_MS = 30_000;
const STALE_STORAGE_PREFIX = "awssbg_cache_v1:";
const clientCache = new Map();
const inFlightRequests = new Map();

function getCached(key) {
  const entry = clientCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    clientCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  if (clientCache.size >= 64) {
    const firstKey = clientCache.keys().next().value;
    if (firstKey !== undefined) clientCache.delete(firstKey);
  }
  clientCache.set(key, { data, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS });

  // Persist public events snapshot for instant fallback during Render cold-starts
  if (typeof window !== "undefined" && key.startsWith("/api/v1/events")) {
    try {
      window.sessionStorage.setItem(
        `${STALE_STORAGE_PREFIX}${key}`,
        JSON.stringify({ data, savedAt: Date.now() })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
}

function getStaleSnapshot(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${STALE_STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Accept stale snapshot up to 10 minutes old on cold-start/network hiccup
    if (parsed?.data && Date.now() - parsed.savedAt < 600_000) {
      return parsed.data;
    }
  } catch {
    return null;
  }
  return null;
}

function invalidateClientCache() {
  clientCache.clear();
  if (typeof window !== "undefined") {
    try {
      for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith(STALE_STORAGE_PREFIX)) {
          window.sessionStorage.removeItem(k);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(path, options = {}) {
  const { body, headers = {}, retries = 0, ...rest } = options;
  const method = (rest.method || "GET").toUpperCase();
  const isRetryableGet = method === "GET" && retries > 0;

  let attempt = 0;
  while (true) {
    try {
      const response = await fetch(path, {
        credentials: "include",
        headers: {
          "X-Requested-With": "awssbg-web",
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        ...rest,
      });

      // Retry transient 502/503/504 during Render free-tier cold wake-ups
      if (
        isRetryableGet &&
        attempt < retries &&
        (response.status === 502 ||
          response.status === 503 ||
          response.status === 504)
      ) {
        attempt += 1;
        await sleep(600 * attempt);
        continue;
      }

      if (response.status === 204) {
        return null;
      }

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || payload?.ok === false) {
        throw new ApiError(
          payload?.error?.message ||
            `Request failed with status ${response.status}`,
          {
            status: response.status,
            code: payload?.error?.code || "REQUEST_FAILED",
            details: payload?.error?.details || null,
          }
        );
      }

      return payload?.data ?? payload;
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      if (isRetryableGet && attempt < retries && !(err instanceof ApiError)) {
        attempt += 1;
        await sleep(600 * attempt);
        continue;
      }
      throw err;
    }
  }
}

/**
 * Deduplicated, cached GET helper: coalesces simultaneous identical requests
 * (e.g. Events section + Navbar search) into a single network call.
 */
async function cachedGet(path, signal) {
  const hit = getCached(path);
  if (hit) return hit;

  if (!inFlightRequests.has(path)) {
    const promise = request(path, { retries: 2 })
      .then((data) => {
        setCached(path, data);
        return data;
      })
      .catch((err) => {
        const stale = getStaleSnapshot(path);
        if (stale) return stale;
        throw err;
      })
      .finally(() => {
        inFlightRequests.delete(path);
      });
    inFlightRequests.set(path, promise);
  }

  const sharedPromise = inFlightRequests.get(path);
  if (!signal) return sharedPromise;

  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
    sharedPromise.then(
      (val) => {
        signal.removeEventListener("abort", onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener("abort", onAbort);
        reject(err);
      }
    );
  });
}

export const api = {
  // Public events (deduplicated + cached + cold-start resilient)
  listEvents(params = {}, signal) {
    const search = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== "" && val !== "all") {
        search.set(key, String(val));
      }
    }
    const qs = search.toString();
    return cachedGet(`/api/v1/events${qs ? `?${qs}` : ""}`, signal);
  },

  getEvent(idOrSlug, signal) {
    return cachedGet(`/api/v1/events/${encodeURIComponent(idOrSlug)}`, signal);
  },

  // Admin auth
  loginAdmin({ username, password }) {
    return request("/api/v1/auth/login", {
      method: "POST",
      body: { username, password },
    });
  },

  logoutAdmin() {
    return request("/api/v1/auth/logout", { method: "POST" });
  },

  getAdminSession() {
    return request("/api/v1/auth/me", { cache: "no-store" });
  },

  // Admin event management
  listAdminEvents(params = {}) {
    const search = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== "" && val !== "all") {
        search.set(key, String(val));
      }
    }
    const qs = search.toString();
    return request(`/api/v1/admin/events${qs ? `?${qs}` : ""}`, {
      cache: "no-store",
    });
  },

  async createEvent(data) {
    const res = await request("/api/v1/admin/events", {
      method: "POST",
      body: data,
    });
    invalidateClientCache();
    return res;
  },

  async updateEvent(id, data) {
    const res = await request(`/api/v1/admin/events/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: data,
    });
    invalidateClientCache();
    return res;
  },

  async deleteEvent(id) {
    const res = await request(`/api/v1/admin/events/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    invalidateClientCache();
    return res;
  },

  // Admin Cloudinary uploads
  getUploadStatus() {
    return request("/api/v1/admin/uploads/status", { cache: "no-store" });
  },

  getUploadSignature() {
    return request("/api/v1/admin/uploads/signature", { method: "POST" });
  },

  // Public Team Applications
  getTeamApplicationConfig() {
    return cachedGet("/api/v1/team-applications/config");
  },

  submitTeamApplication(data) {
    return request("/api/v1/team-applications", {
      method: "POST",
      body: data,
    });
  },

  // Admin Team Applications
  listAdminApplications(params = {}) {
    const search = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== "" && val !== "all") {
        search.set(key, String(val));
      }
    }
    const qs = search.toString();
    return request(`/api/v1/admin/applications${qs ? `?${qs}` : ""}`, {
      cache: "no-store",
    });
  },

  updateApplicationStatus(id, status) {
    return request(`/api/v1/admin/applications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { status },
    });
  },

  deleteApplication(id) {
    return request(`/api/v1/admin/applications/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
