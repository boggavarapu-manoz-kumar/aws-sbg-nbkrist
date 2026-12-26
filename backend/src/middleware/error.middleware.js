import { AppError } from "../utils/errors.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: `No endpoint matches ${req.method} ${req.originalUrl}`,
      requestId: req.requestId,
    },
  });
}

export function createErrorHandler(config, logger) {
  return (err, req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      res.status(400).json({
        ok: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body contains malformed JSON.",
          requestId: req.requestId,
        },
      });
      return;
    }

    if (err instanceof AppError) {
      res.status(err.status).json({
        ok: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
          requestId: req.requestId,
        },
      });
      return;
    }

    logger.error("unhandled_error", {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      error: err?.message || String(err),
      stack: config.isProd ? undefined : err?.stack,
    });

    res.status(500).json({
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred.",
        requestId: req.requestId,
      },
    });
  };
}
