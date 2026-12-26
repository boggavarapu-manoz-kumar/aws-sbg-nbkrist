import crypto from "node:crypto";

function serializeApplication(row) {
  if (!row) return null;
  let skills = [];
  try {
    const parsed = JSON.parse(row.skills || "[]");
    skills = Array.isArray(parsed) ? parsed : [];
  } catch {
    skills = [];
  }

  return {
    id: row.id,
    rollNumber: row.roll_number,
    fullName: row.full_name,
    email: row.email || "",
    phone: row.phone || "",
    section: row.section,
    year: row.year,
    branch: row.branch,
    skills,
    githubUrl: row.github_url || "",
    linkedinUrl: row.linkedin_url || "",
    note: row.note || "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createApplicationsRepository(db) {
  const stmtById = db.prepare(
    "SELECT * FROM team_applications WHERE id = ? LIMIT 1"
  );
  const stmtByRoll = db.prepare(
    "SELECT * FROM team_applications WHERE roll_number = ? LIMIT 1"
  );
  const stmtDelete = db.prepare("DELETE FROM team_applications WHERE id = ?");
  const stmtUpdateStatus = db.prepare(
    "UPDATE team_applications SET status = ?, updated_at = ? WHERE id = ?"
  );
  const stmtCounts = db.prepare(`
    SELECT
      COUNT(*) AS totalAll,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'shortlisted' THEN 1 ELSE 0 END) AS shortlisted,
      SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) AS accepted,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
    FROM team_applications
  `);

  const stmtInsert = db.prepare(`
    INSERT INTO team_applications (
      id, tally_submission_id, roll_number, full_name, email, phone, section,
      year, branch, skills, github_url, linkedin_url,
      resume_url, resume_public_id, note, source, status,
      created_at, updated_at
    ) VALUES (
      @id, NULL, @roll_number, @full_name, @email, @phone, @section,
      @year, @branch, @skills, @github_url, @linkedin_url,
      '', '', @note, 'web', 'pending',
      @created_at, @updated_at
    )
  `);

  function findById(id) {
    return serializeApplication(stmtById.get(id));
  }

  function findByRollNumber(rollNumber) {
    return serializeApplication(stmtByRoll.get(rollNumber.toUpperCase()));
  }

  function create(payload) {
    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();

    stmtInsert.run({
      id,
      roll_number: payload.rollNumber,
      full_name: payload.fullName,
      email: payload.email || "",
      phone: payload.phone || "",
      section: payload.section,
      year: payload.year,
      branch: payload.branch,
      skills: JSON.stringify(payload.skills || []),
      github_url: payload.githubUrl || "",
      linkedin_url: payload.linkedinUrl || "",
      note: payload.note || "",
      created_at: nowIso,
      updated_at: nowIso,
    });

    return findById(id);
  }

  function list({
    status = "all",
    branch = "all",
    year = "all",
    q = "",
    page = 1,
    limit = 30,
  }) {
    const where = [];
    const params = [];

    if (status !== "all") {
      where.push("status = ?");
      params.push(status);
    }
    if (branch !== "all") {
      where.push("branch = ?");
      params.push(branch);
    }
    if (year !== "all") {
      where.push("year = ?");
      params.push(year);
    }
    if (q) {
      const like = `%${q.toLowerCase()}%`;
      where.push(
        "(LOWER(roll_number) LIKE ? OR LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(skills) LIKE ? OR LOWER(branch) LIKE ? OR LOWER(section) LIKE ?)"
      );
      params.push(like, like, like, like, like, like, like);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const offset = (page - 1) * limit;

    const rows = db
      .prepare(
        `SELECT * FROM team_applications ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    const totalRow = db
      .prepare(`SELECT COUNT(*) AS total FROM team_applications ${whereSql}`)
      .get(...params);

    const countsRow = stmtCounts.get();

    return {
      items: rows.map(serializeApplication),
      pagination: {
        page,
        limit,
        total: totalRow?.total || 0,
        totalPages: Math.max(1, Math.ceil((totalRow?.total || 0) / limit)),
      },
      counts: {
        all: countsRow?.totalAll || 0,
        pending: countsRow?.pending || 0,
        shortlisted: countsRow?.shortlisted || 0,
        accepted: countsRow?.accepted || 0,
        rejected: countsRow?.rejected || 0,
      },
    };
  }

  function updateStatus(id, status) {
    const existing = stmtById.get(id);
    if (!existing) return null;

    stmtUpdateStatus.run(status, new Date().toISOString(), id);
    return findById(id);
  }

  function remove(id) {
    const result = stmtDelete.run(id);
    return result.changes > 0;
  }

  return Object.freeze({
    findById,
    findByRollNumber,
    create,
    list,
    updateStatus,
    remove,
  });
}
