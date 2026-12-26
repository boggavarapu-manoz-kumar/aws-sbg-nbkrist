import { verifyJwt } from "../utils/crypto.js";
import { UnauthorizedError } from "../utils/errors.js";

export function parseCookies(cookieHeader = "") {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return cookies;

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function extractTokenFromRequest(req, cookieName) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[cookieName]) {
    return cookies[cookieName];
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

/**
 * Bounded in-memory JWT jti denylist with automatic expiry pruning.
 * Ensures logged-out tokens are immediately rejected server-side even before exp.
 */
export function createTokenRevocationStore(maxEntries = 1000) {
  const revoked = new Map();

  function prune(nowSec) {
    for (const [jti, exp] of revoked.entries()) {
      if (exp <= nowSec) revoked.delete(jti);
    }
    if (revoked.size > maxEntries) {
      const overflow = revoked.size - maxEntries;
      let removed = 0;
      for (const key of revoked.keys()) {
        revoked.delete(key);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  }

  return Object.freeze({
    revoke(jti, exp) {
      if (!jti || typeof exp !== "number") return;
      prune(Math.floor(Date.now() / 1000));
      revoked.set(jti, exp);
    },
    isRevoked(jti) {
      if (!jti) return false;
      const exp = revoked.get(jti);
      if (exp === undefined) return false;
      if (exp <= Math.floor(Date.now() / 1000)) {
        revoked.delete(jti);
        return false;
      }
      return true;
    },
    clear() {
      revoked.clear();
    },
  });
}

export function createRequireAdmin(config, revocationStore) {
  return (req, _res, next) => {
    const token = extractTokenFromRequest(req, config.jwt.cookieName);
    if (!token) {
      next(new UnauthorizedError("Admin session required"));
      return;
    }

    const claims = verifyJwt(token, {
      secret: config.jwt.secret,
      issuer: config.jwt.issuer,
    });

    if (
      !claims ||
      claims.role !== "admin" ||
      !claims.sub ||
      revocationStore?.isRevoked(claims.jti)
    ) {
      next(new UnauthorizedError("Invalid or expired admin session"));
      return;
    }

    req.admin = Object.freeze({
      username: claims.sub,
      role: claims.role,
      exp: claims.exp,
      jti: claims.jti,
    });

    next();
  };
}
