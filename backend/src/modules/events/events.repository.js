import crypto from "node:crypto";

function computeEventStatus(startTime, endTime, nowIso) {
  if (startTime <= nowIso && endTime >= nowIso) return "ongoing";
  if (startTime > nowIso) return "upcoming";
  return "past";
}

function serializeEvent(row, nowIso) {
  if (!row) return null;
  let tags = [];
  try {
    const parsed = JSON.parse(row.tags || "[]");
    tags = Array.isArray(parsed) ? parsed : [];
  } catch {
    tags = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    description: row.description,
    category: row.category,
    mode: row.mode,
    venue: row.venue,
    speaker: row.speaker || "",
    startTime: row.start_time,
    endTime: row.end_time,
    status: computeEventStatus(row.start_time, row.end_time, nowIso),
    meetupUrl: row.meetup_url,
    bannerUrl: row.banner_url || "",
    bannerPublicId: row.banner_public_id || "",
    tags,
    capacity: row.capacity ?? null,
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function slugify(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || "aws-sbg-event";
}

export function createEventsRepository(db) {
  const stmtFindById = db.prepare("SELECT * FROM events WHERE id = ? LIMIT 1");
  const stmtFindBySlug = db.prepare("SELECT * FROM events WHERE slug = ? LIMIT 1");
  const stmtSlugExists = db.prepare("SELECT 1 FROM events WHERE slug = ? LIMIT 1");
  const stmtDelete = db.prepare("DELETE FROM events WHERE id = ?");

  const stmtInsert = db.prepare(`
    INSERT INTO events (
      id, slug, title, short_description, description,
      category, mode, venue, speaker,
      start_time, end_time, meetup_url, banner_url, banner_public_id,
      tags, capacity, is_featured, is_published,
      created_at, updated_at
    ) VALUES (
      @id, @slug, @title, @short_description, @description,
      @category, @mode, @venue, @speaker,
      @start_time, @end_time, @meetup_url, @banner_url, @banner_public_id,
      @tags, @capacity, @is_featured, @is_published,
      @created_at, @updated_at
    )
  `);

  function generateUniqueSlug(title) {
    const base = slugify(title);
    if (!stmtSlugExists.get(base)) return base;
    const suffix = crypto.randomBytes(3).toString("hex");
    return `${base}-${suffix}`;
  }

  function list({
    status = "all",
    category = "all",
    mode = "all",
    q = "",
    featured,
    page = 1,
    limit = 24,
    includeUnpublished = false,
  }) {
    const nowIso = new Date().toISOString();
    const where = [];
    const params = [];

    if (!includeUnpublished) {
      where.push("is_published = 1");
    }

    if (status === "ongoing") {
      where.push("start_time <= ? AND end_time >= ?");
      params.push(nowIso, nowIso);
    } else if (status === "upcoming") {
      where.push("start_time > ?");
      params.push(nowIso);
    } else if (status === "past") {
      where.push("end_time < ?");
      params.push(nowIso);
    }

    if (category !== "all") {
      where.push("category = ?");
      params.push(category);
    }

    if (mode !== "all") {
      where.push("mode = ?");
      params.push(mode);
    }

    if (featured === true) {
      where.push("is_featured = 1");
    }

    if (q) {
      const like = `%${q.toLowerCase()}%`;
      where.push(
        "(LOWER(title) LIKE ? OR LOWER(short_description) LIKE ? OR LOWER(description) LIKE ? OR LOWER(venue) LIKE ? OR LOWER(speaker) LIKE ? OR LOWER(tags) LIKE ?)"
      );
      params.push(like, like, like, like, like, like);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    // Smart priority ordering: Ongoing -> Upcoming (soonest first) -> Past (most recent first)
    const orderSql = `
      ORDER BY
        CASE
          WHEN start_time <= ? AND end_time >= ? THEN 0
          WHEN start_time > ? THEN 1
          ELSE 2
        END ASC,
        CASE WHEN start_time > ? THEN start_time END ASC,
        CASE WHEN end_time < ? THEN start_time END DESC,
        end_time ASC
    `;

    const offset = (page - 1) * limit;
    const rows = db
      .prepare(`SELECT * FROM events ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
      .all(...params, nowIso, nowIso, nowIso, nowIso, nowIso, limit, offset);

    const totalRow = db
      .prepare(`SELECT COUNT(*) AS total FROM events ${whereSql}`)
      .get(...params);

    const countsWhere = includeUnpublished ? "" : "WHERE is_published = 1";
    const countsRow = db
      .prepare(
        `
        SELECT
          COUNT(*) AS totalAll,
          SUM(CASE WHEN start_time <= ? AND end_time >= ? THEN 1 ELSE 0 END) AS ongoing,
          SUM(CASE WHEN start_time > ? THEN 1 ELSE 0 END) AS upcoming,
          SUM(CASE WHEN end_time < ? THEN 1 ELSE 0 END) AS past,
          SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) AS drafts
        FROM events
        ${countsWhere}
      `
      )
      .get(nowIso, nowIso, nowIso, nowIso);

    return {
      items: rows.map((row) => serializeEvent(row, nowIso)),
      pagination: {
        page,
        limit,
        total: totalRow?.total || 0,
        totalPages: Math.max(1, Math.ceil((totalRow?.total || 0) / limit)),
      },
      counts: {
        all: countsRow?.totalAll || 0,
        ongoing: countsRow?.ongoing || 0,
        upcoming: countsRow?.upcoming || 0,
        past: countsRow?.past || 0,
        ...(includeUnpublished ? { drafts: countsRow?.drafts || 0 } : {}),
      },
      serverTime: nowIso,
    };
  }

  function findByIdOrSlug(idOrSlug, { includeUnpublished = false } = {}) {
    const nowIso = new Date().toISOString();
    const row = stmtFindById.get(idOrSlug) || stmtFindBySlug.get(idOrSlug);
    if (!row) return null;
    if (!includeUnpublished && !row.is_published) return null;
    return serializeEvent(row, nowIso);
  }

  function findById(id) {
    const nowIso = new Date().toISOString();
    const row = stmtFindById.get(id);
    return serializeEvent(row, nowIso);
  }

  function create(payload) {
    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const slug = generateUniqueSlug(payload.title);

    stmtInsert.run({
      id,
      slug,
      title: payload.title,
      short_description: payload.shortDescription,
      description: payload.description,
      category: payload.category,
      mode: payload.mode,
      venue: payload.venue,
      speaker: payload.speaker || "",
      start_time: payload.startTime,
      end_time: payload.endTime,
      meetup_url: payload.meetupUrl,
      banner_url: payload.bannerUrl || "",
      banner_public_id: payload.bannerPublicId || "",
      tags: JSON.stringify(payload.tags || []),
      capacity: payload.capacity ?? null,
      is_featured: payload.isFeatured ? 1 : 0,
      is_published: payload.isPublished ? 1 : 0,
      created_at: nowIso,
      updated_at: nowIso,
    });

    return findById(id);
  }

  function update(id, patch) {
    const existing = stmtFindById.get(id);
    if (!existing) return null;

    const merged = {
      title: patch.title ?? existing.title,
      short_description: patch.shortDescription ?? existing.short_description,
      description: patch.description ?? existing.description,
      category: patch.category ?? existing.category,
      mode: patch.mode ?? existing.mode,
      venue: patch.venue ?? existing.venue,
      speaker: patch.speaker !== undefined ? patch.speaker : existing.speaker,
      start_time: patch.startTime ?? existing.start_time,
      end_time: patch.endTime ?? existing.end_time,
      meetup_url: patch.meetupUrl ?? existing.meetup_url,
      banner_url:
        patch.bannerUrl !== undefined ? patch.bannerUrl : existing.banner_url,
      banner_public_id:
        patch.bannerPublicId !== undefined
          ? patch.bannerPublicId
          : existing.banner_public_id,
      tags:
        patch.tags !== undefined ? JSON.stringify(patch.tags) : existing.tags,
      capacity: patch.capacity !== undefined ? patch.capacity : existing.capacity,
      is_featured:
        patch.isFeatured !== undefined
          ? patch.isFeatured
            ? 1
            : 0
          : existing.is_featured,
      is_published:
        patch.isPublished !== undefined
          ? patch.isPublished
            ? 1
            : 0
          : existing.is_published,
      updated_at: new Date().toISOString(),
      id,
    };

    db.prepare(`
      UPDATE events SET
        title = @title,
        short_description = @short_description,
        description = @description,
        category = @category,
        mode = @mode,
        venue = @venue,
        speaker = @speaker,
        start_time = @start_time,
        end_time = @end_time,
        meetup_url = @meetup_url,
        banner_url = @banner_url,
        banner_public_id = @banner_public_id,
        tags = @tags,
        capacity = @capacity,
        is_featured = @is_featured,
        is_published = @is_published,
        updated_at = @updated_at
      WHERE id = @id
    `).run(merged);

    return findById(id);
  }

  function remove(id) {
    const result = stmtDelete.run(id);
    return result.changes > 0;
  }

  return Object.freeze({
    list,
    findById,
    findByIdOrSlug,
    create,
    update,
    remove,
  });
}
