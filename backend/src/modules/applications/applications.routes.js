import { Router } from "express";
import { createRateLimiter } from "../../middleware/rateLimit.middleware.js";

export function createPublicApplicationsRouter(controller) {
  const router = Router();
  const submitLimiter = createRateLimiter({
    max: 15,
    windowMs: 900_000,
    keyPrefix: "team-apply",
  });

  router.get("/config", controller.publicConfig);
  router.post("/", submitLimiter, controller.submitPublic);
  return router;
}

export function createAdminApplicationsRouter(controller, requireAdmin) {
  const router = Router();
  router.use(requireAdmin);
  router.get("/", controller.listAdmin);
  router.get("/export.csv", controller.exportCsv);
  router.patch("/:id", controller.updateStatus);
  router.delete("/:id", controller.remove);
  return router;
}
