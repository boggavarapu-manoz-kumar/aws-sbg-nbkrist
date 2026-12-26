import { Router } from "express";
import { createRateLimiter } from "../../middleware/rateLimit.middleware.js";

export function createAdminUploadsRouter(uploadsController, requireAdmin) {
  const router = Router();
  const signRateLimiter = createRateLimiter({
    max: 30,
    windowMs: 60_000,
    keyPrefix: "admin-upload-sign",
  });

  router.use(requireAdmin);
  router.get("/status", uploadsController.status);
  router.post("/signature", signRateLimiter, uploadsController.signUpload);

  return router;
}
