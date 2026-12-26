import { Router } from "express";

export function createPublicEventsRouter(eventsController) {
  const router = Router();
  router.get("/", eventsController.listPublic);
  router.get("/:idOrSlug", eventsController.getPublic);
  return router;
}

export function createAdminEventsRouter(eventsController, requireAdmin) {
  const router = Router();
  router.use(requireAdmin);
  router.get("/", eventsController.listAdmin);
  router.post("/", eventsController.create);
  router.patch("/:id", eventsController.update);
  router.delete("/:id", eventsController.remove);
  return router;
}
