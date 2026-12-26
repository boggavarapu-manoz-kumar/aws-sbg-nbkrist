import express from "express";
import compression from "compression";
import { createDatabase } from "./db/database.js";
import { seedInitialEvents } from "./db/seed.js";
import { TtlCache } from "./utils/cache.js";
import { createLogger } from "./utils/logger.js";
import {
  corsMiddleware,
  csrfOriginMiddleware,
  requestLoggerMiddleware,
  securityHeadersMiddleware,
} from "./middleware/security.middleware.js";
import { createRateLimiter } from "./middleware/rateLimit.middleware.js";
import {
  createRequireAdmin,
  createTokenRevocationStore,
} from "./middleware/auth.middleware.js";
import {
  createErrorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";
import { createAuthService } from "./modules/auth/auth.service.js";
import { createAuthController } from "./modules/auth/auth.controller.js";
import { createAuthRouter } from "./modules/auth/auth.routes.js";
import { createEventsRepository } from "./modules/events/events.repository.js";
import { createEventsService } from "./modules/events/events.service.js";
import { createEventsController } from "./modules/events/events.controller.js";
import {
  createAdminEventsRouter,
  createPublicEventsRouter,
} from "./modules/events/events.routes.js";
import { createHealthRouter } from "./modules/health/health.routes.js";
import { createCloudinaryService } from "./modules/uploads/cloudinary.service.js";
import { createUploadsController } from "./modules/uploads/uploads.controller.js";
import { createAdminUploadsRouter } from "./modules/uploads/uploads.routes.js";
import { createApplicationsRepository } from "./modules/applications/applications.repository.js";
import { createApplicationsController } from "./modules/applications/applications.controller.js";
import {
  createAdminApplicationsRouter,
  createPublicApplicationsRouter,
} from "./modules/applications/applications.routes.js";

export function createApp(config) {
  const logger = createLogger(config.nodeEnv);
  const db = createDatabase(config.dbPath, logger);

  if (config.seedDemoEvents) {
    seedInitialEvents(db, logger, { isTest: config.nodeEnv === "test" });
  }

  const cache = new TtlCache({
    ttlMs: config.cache.eventsTtlMs,
    maxEntries: config.cache.maxEntries,
  });

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // Core security, CORS, CSRF origin guard, compression, and parsing pipeline
  app.use(securityHeadersMiddleware(config));
  app.use(corsMiddleware(config));
  app.use(csrfOriginMiddleware(config));
  app.use(compression({ threshold: 1024 }));
  app.use(
    express.json({
      limit: "64kb",
      strict: true,
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString("utf8");
      },
    })
  );
  app.use(requestLoggerMiddleware(logger));

  // General API rate limit
  const apiRateLimiter = createRateLimiter({
    max: config.rateLimit.apiMax,
    windowMs: config.rateLimit.apiWindowMs,
    keyPrefix: "api",
  });

  const revocationStore = createTokenRevocationStore();
  const requireAdmin = createRequireAdmin(config, revocationStore);

  // Domain wiring
  const authService = createAuthService(config);
  const authController = createAuthController(
    authService,
    config,
    revocationStore
  );

  const cloudinaryService = createCloudinaryService(config, logger);
  const uploadsController = createUploadsController(cloudinaryService);

  const eventsRepository = createEventsRepository(db);
  const eventsService = createEventsService({
    repository: eventsRepository,
    cache,
    cloudinaryService,
  });
  const eventsController = createEventsController(eventsService);

  const applicationsRepository = createApplicationsRepository(db);
  const applicationsController = createApplicationsController({
    repository: applicationsRepository,
    config,
    logger,
  });

  // Health endpoints (outside rate limiter for load balancers / free-tier probes)
  app.use("/", createHealthRouter({ db, cache }));

  // Versioned API routes
  app.use("/api/v1", apiRateLimiter);
  app.use(
    "/api/v1/auth",
    createAuthRouter({ authController, requireAdmin, config })
  );
  app.use("/api/v1/events", createPublicEventsRouter(eventsController));
  app.use(
    "/api/v1/admin/events",
    createAdminEventsRouter(eventsController, requireAdmin)
  );
  app.use(
    "/api/v1/admin/uploads",
    createAdminUploadsRouter(uploadsController, requireAdmin)
  );
  app.use(
    "/api/v1/team-applications",
    createPublicApplicationsRouter(applicationsController)
  );
  app.use(
    "/api/v1/admin/applications",
    createAdminApplicationsRouter(applicationsController, requireAdmin)
  );

  // Fallback & centralized error handling
  app.use(notFoundHandler);
  app.use(createErrorHandler(config, logger));

  function close() {
    cache.clear();
    revocationStore.clear();
    db.close();
  }

  return { app, db, cache, logger, close };
}
