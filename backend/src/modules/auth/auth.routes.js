import { Router } from "express";
import { createRateLimiter } from "../../middleware/rateLimit.middleware.js";

export function createAuthRouter({ authController, requireAdmin, config }) {
  const router = Router();

  const authRateLimiter = createRateLimiter({
    max: config.rateLimit.authMax,
    windowMs: config.rateLimit.authWindowMs,
    keyPrefix: "auth-login",
  });

  router.post("/login", authRateLimiter, authController.login);
  router.post("/logout", authController.logout);
  router.get("/me", requireAdmin, authController.me);

  return router;
}
