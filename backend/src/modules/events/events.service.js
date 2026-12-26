import { createWeakEtag } from "../../utils/crypto.js";
import { NotFoundError, ValidationError } from "../../utils/errors.js";
import {
  validateEventPayload,
  validateListQuery,
} from "./events.validator.js";

const CACHE_PREFIX = "events:";

export function createEventsService({ repository, cache, cloudinaryService }) {
  function listPublicEvents(rawQuery) {
    const filters = validateListQuery(rawQuery);
    const cacheKey = `${CACHE_PREFIX}list:${JSON.stringify(filters)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return { ...cached, cacheHit: true };
    }

    const data = repository.list({ ...filters, includeUnpublished: false });
    // Compute ETag over items + counts (excluding volatile serverTime)
    const etag = createWeakEtag({
      items: data.items,
      counts: data.counts,
      pagination: data.pagination,
    });
    const jsonBuffer = Buffer.from(JSON.stringify({ ok: true, data }), "utf8");

    const entry = { data, etag, jsonBuffer };
    cache.set(cacheKey, entry);
    return { ...entry, cacheHit: false };
  }

  function getPublicEvent(idOrSlug) {
    const cacheKey = `${CACHE_PREFIX}item:${idOrSlug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return { ...cached, cacheHit: true };
    }

    const event = repository.findByIdOrSlug(idOrSlug, {
      includeUnpublished: false,
    });
    if (!event) {
      throw new NotFoundError("Event not found.");
    }

    const etag = createWeakEtag(event);
    const jsonBuffer = Buffer.from(
      JSON.stringify({ ok: true, data: event }),
      "utf8"
    );
    const entry = { data: event, etag, jsonBuffer };
    cache.set(cacheKey, entry);
    return { ...entry, cacheHit: false };
  }

  function listAdminEvents(rawQuery) {
    const filters = validateListQuery(rawQuery);
    return repository.list({ ...filters, includeUnpublished: true });
  }

  function createEvent(body) {
    const validated = validateEventPayload(body, { partial: false });
    const created = repository.create(validated);
    cache.invalidatePrefix(CACHE_PREFIX);
    return created;
  }

  function updateEvent(id, body) {
    const existing = repository.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found.");
    }

    const patch = validateEventPayload(body, { partial: true });
    const effectiveStart = patch.startTime ?? existing.startTime;
    const effectiveEnd = patch.endTime ?? existing.endTime;
    if (effectiveEnd <= effectiveStart) {
      throw new ValidationError("End time must be strictly after start time.", {
        endTime: "End time must be strictly after start time.",
      });
    }

    const updated = repository.update(id, patch);
    cache.invalidatePrefix(CACHE_PREFIX);

    if (
      cloudinaryService &&
      existing.bannerPublicId &&
      patch.bannerPublicId !== undefined &&
      patch.bannerPublicId !== existing.bannerPublicId
    ) {
      void cloudinaryService.destroyAsset(existing.bannerPublicId);
    }

    return updated;
  }

  function deleteEvent(id) {
    const existing = repository.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found.");
    }
    repository.remove(id);
    cache.invalidatePrefix(CACHE_PREFIX);

    if (cloudinaryService && existing.bannerPublicId) {
      void cloudinaryService.destroyAsset(existing.bannerPublicId);
    }

    return { id, deleted: true };
  }

  return Object.freeze({
    listPublicEvents,
    getPublicEvent,
    listAdminEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  });
}
