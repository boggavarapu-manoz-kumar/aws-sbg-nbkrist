import { extractTokenFromRequest } from "../../middleware/auth.middleware.js";
import { verifyJwt } from "../../utils/crypto.js";

function buildSessionCookie(name, value, { maxAgeSeconds, isProd }) {
  // SameSite=Lax works seamlessly with Vercel's first-party /api/v1 rewrite proxy
  // (including Safari/iOS/Brave which block SameSite=None third-party cookies)
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function createAuthController(authService, config, revocationStore) {
  function login(req, res, next) {
    try {
      const { username, password } = req.body || {};
      const result = authService.login({ username, password });

      res.setHeader(
        "Set-Cookie",
        buildSessionCookie(config.jwt.cookieName, result.token, {
          maxAgeSeconds: config.jwt.ttlSeconds,
          isProd: config.isProd,
        })
      );
      res.setHeader("Cache-Control", "no-store");

      res.status(200).json({
        ok: true,
        data: {
          admin: result.admin,
          expiresAt: result.expiresAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  function logout(req, res) {
    const token = extractTokenFromRequest(req, config.jwt.cookieName);
    if (token && revocationStore) {
      const claims = verifyJwt(token, {
        secret: config.jwt.secret,
        issuer: config.jwt.issuer,
      });
      if (claims?.jti && claims?.exp) {
        revocationStore.revoke(claims.jti, claims.exp);
      }
    }

    res.setHeader(
      "Set-Cookie",
      buildSessionCookie(config.jwt.cookieName, "", {
        maxAgeSeconds: 0,
        isProd: config.isProd,
      })
    );
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true, data: { loggedOut: true } });
  }

  function me(req, res) {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      ok: true,
      data: {
        authenticated: true,
        admin: req.admin,
      },
    });
  }

  return Object.freeze({ login, logout, me });
}
