import crypto from "node:crypto";

const SCRYPT_PARAMS = Object.freeze({
  N: 16384,
  r: 8,
  p: 1,
  keylen: 64,
});

/**
 * Hash a password using Node's native scrypt with a 16-byte random salt.
 * Encoded format: scrypt$N$r$p$saltHex$derivedKeyHex
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_PARAMS.keylen, {
    N: SCRYPT_PARAMS.N,
    r: SCRYPT_PARAMS.r,
    p: SCRYPT_PARAMS.p,
  });
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived.toString("hex")}`;
}

/**
 * Constant-time password verification against a stored scrypt hash.
 */
export function verifyPassword(password, encodedHash) {
  if (typeof password !== "string" || typeof encodedHash !== "string") {
    return false;
  }
  const parts = encodedHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") {
    return false;
  }

  const N = Number.parseInt(parts[1], 10);
  const r = Number.parseInt(parts[2], 10);
  const p = Number.parseInt(parts[3], 10);
  const salt = parts[4];
  const expectedHex = parts[5];

  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !expectedHex) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length, { N, r, p });

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Constant-time UTF-8 string equality check (prevents username timing oracle).
 */
export function timingSafeStringEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(str) {
  const normalized = str.replaceAll("-", "+").replaceAll("_", "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64").toString("utf8");
}

/**
 * Zero-dependency RFC 7519 HS256 JWT signer.
 */
export function signJwt(payload, { secret, ttlSeconds, issuer }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const claims = {
    ...payload,
    iss: issuer,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
    jti: crypto.randomUUID(),
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const sig = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(sig)}`;
}

/**
 * Strict HS256 JWT verifier with constant-time signature check and issuer/expiry validation.
 */
export function verifyJwt(token, { secret, issuer }) {
  if (typeof token !== "string") return null;
  const segments = token.split(".");
  if (segments.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSig] = segments;
  if (!encodedHeader || !encodedPayload || !encodedSig) return null;

  let header;
  let claims;
  try {
    header = JSON.parse(base64UrlDecode(encodedHeader));
    claims = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    return null;
  }

  if (header?.alg !== "HS256" || header?.typ !== "JWT") {
    return null;
  }

  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", secret).update(signingInput).digest()
  );

  const a = Buffer.from(encodedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims?.exp !== "number" || claims.exp <= nowSec) {
    return null;
  }
  if (issuer && claims.iss !== issuer) {
    return null;
  }

  return claims;
}

/**
 * Generates a weak HTTP ETag from a JSON-serializable payload or string.
 */
export function createWeakEtag(payload) {
  const serialized = typeof payload === "string" ? payload : JSON.stringify(payload);
  const digest = crypto.createHash("sha256").update(serialized).digest("base64url").slice(0, 22);
  return `W/"${digest}"`;
}
