export function createEventsController(eventsService) {
  function listPublic(req, res, next) {
    try {
      const { jsonBuffer, etag, cacheHit } = eventsService.listPublicEvents(
        req.query
      );

      res.setHeader("ETag", etag);
      res.setHeader("X-Cache", cacheHit ? "HIT" : "MISS");
      res.setHeader(
        "Cache-Control",
        "public, max-age=30, s-maxage=60, stale-while-revalidate=120"
      );

      if (req.headers["if-none-match"] === etag) {
        res.status(304).end();
        return;
      }

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.status(200).send(jsonBuffer);
    } catch (err) {
      next(err);
    }
  }

  function getPublic(req, res, next) {
    try {
      const { jsonBuffer, etag, cacheHit } = eventsService.getPublicEvent(
        req.params.idOrSlug
      );

      res.setHeader("ETag", etag);
      res.setHeader("X-Cache", cacheHit ? "HIT" : "MISS");
      res.setHeader(
        "Cache-Control",
        "public, max-age=30, s-maxage=60, stale-while-revalidate=120"
      );

      if (req.headers["if-none-match"] === etag) {
        res.status(304).end();
        return;
      }

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.status(200).send(jsonBuffer);
    } catch (err) {
      next(err);
    }
  }

  function listAdmin(req, res, next) {
    try {
      const data = eventsService.listAdminEvents(req.query);
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  }

  function create(req, res, next) {
    try {
      const created = eventsService.createEvent(req.body);
      res.setHeader("Cache-Control", "no-store");
      res.status(201).json({ ok: true, data: created });
    } catch (err) {
      next(err);
    }
  }

  function update(req, res, next) {
    try {
      const updated = eventsService.updateEvent(req.params.id, req.body);
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data: updated });
    } catch (err) {
      next(err);
    }
  }

  function remove(req, res, next) {
    try {
      const result = eventsService.deleteEvent(req.params.id);
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  return Object.freeze({
    listPublic,
    getPublic,
    listAdmin,
    create,
    update,
    remove,
  });
}
