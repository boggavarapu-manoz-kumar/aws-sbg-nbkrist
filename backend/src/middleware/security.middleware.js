import crypto from "node:crypto";

export function securityHeadersMiddleware(config) {
  return (req, res, next) => {
    const requestId =
      typeof req.headers["x-request-id"] === "string" &&
      req.headers["x-request-id"].length <= 64
        ? req.headers["x-request-id"]
        : crypto.randomUUID();

    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'"
    );

    if (config.isProd) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    }

    next();
  };
}

export function corsMiddleware(config) {
  const allowed = new Set(config.corsOrigins);

  return (req, res, next) => {
    const origin = req.headers.origin;

    if (origin && allowed.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS"
      );
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Request-Id, X-Requested-With, If-None-Match"
      );
      res.setHeader(
        "Access-Control-Expose-Headers",
        "ETag, X-Request-Id, X-Cache, RateLimit-Remaining, Retry-After"
      );
      res.setHeader("Access-Control-Max-Age", "86400");
    }

    res.setHeader("Vary", "Origin");

    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    next();
  };
}

export function csrfOriginMiddleware(config) {
  const allowed = new Set(config.corsOrigins);
  const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }

    const origin = req.headers.origin;
    if (origin && !allowed.has(origin)) {
      res.status(403).json({
        ok: false,
        error: {
          code: "FORBIDDEN_ORIGIN",
          message: "Cross-origin state-changing request rejected.",
          requestId: req.requestId,
        },
      });
      return;
    }

    next();
  };
}

export function requestLoggerMiddleware(logger) {
  return (req, res, next) => {
    const startedAt = process.hrtime.bigint();

    res.on("finish", () => {
      const durationMs =
        Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      logger.info("http_request", {
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    next();
  };
}
