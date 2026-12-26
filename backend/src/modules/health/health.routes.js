import { Router } from "express";

export function createHealthRouter({ db, cache }) {
  const router = Router();

  router.get("/healthz", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      ok: true,
      status: "healthy",
      uptimeSec: Math.floor(process.uptime()),
    });
  });

  router.get("/readyz", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      db.prepare("SELECT 1 AS ok").get();
      const mem = process.memoryUsage();
      res.status(200).json({
        ok: true,
        status: "ready",
        uptimeSec: Math.floor(process.uptime()),
        memoryRssMb: Number((mem.rss / 1024 / 1024).toFixed(1)),
        cache: cache.stats(),
      });
    } catch {
      res.status(503).json({
        ok: false,
        status: "degraded",
      });
    }
  });

  return router;
}
