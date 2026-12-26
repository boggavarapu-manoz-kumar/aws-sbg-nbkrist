import { ConflictError, NotFoundError } from "../../utils/errors.js";
import {
  BRANCHES,
  STUDY_YEARS,
  validateApplicationListQuery,
  validateApplicationPayload,
  validateStatusPatch,
} from "./applications.validator.js";

/**
 * RFC-4180 CSV cell serializer with spreadsheet formula-injection neutralization.
 */
function csvCell(value) {
  let str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function createApplicationsController({ repository, config, logger }) {
  const staticConfigPayload = Object.freeze({
    ok: true,
    data: {
      years: STUDY_YEARS,
      branches: BRANCHES,
      allowedEmailDomain: config.applications.allowedEmailDomain,
    },
  });

  function publicConfig(_req, res) {
    res.setHeader("Cache-Control", "public, max-age=300");
    res.status(200).json(staticConfigPayload);
  }

  function submitPublic(req, res, next) {
    try {
      const validated = validateApplicationPayload(req.body, {
        allowedEmailDomain: config.applications.allowedEmailDomain,
        requireContact: true,
      });

      const existing = repository.findByRollNumber(validated.rollNumber);
      if (existing) {
        throw new ConflictError(
          `An application for roll number ${validated.rollNumber} has already been submitted.`
        );
      }

      const created = repository.create(validated);

      // Optional non-blocking mirror to Google Sheets webhook (zero latency impact)
      if (config?.googleSheetsWebhookUrl) {
        fetch(config.googleSheetsWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(created),
          signal: AbortSignal.timeout(5000),
        }).catch((err) => {
          logger?.warn("google_sheets_mirror_failed", { error: err?.message });
        });
      }

      res.setHeader("Cache-Control", "no-store");
      res.status(201).json({ ok: true, data: created });
    } catch (err) {
      next(err);
    }
  }

  function listAdmin(req, res, next) {
    try {
      const filters = validateApplicationListQuery(req.query);
      const data = repository.list(filters);
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  }

  function exportCsv(req, res, next) {
    try {
      const filters = validateApplicationListQuery({
        ...req.query,
        page: "1",
        limit: "50",
      });
      const { items } = repository.list({ ...filters, limit: 5000, page: 1 });

      const headers = [
        "Roll Number",
        "Full Name",
        "College Email",
        "Phone",
        "Year",
        "Branch",
        "Section",
        "Skills",
        "GitHub URL",
        "LinkedIn URL",
        "Note",
        "Status",
        "Submitted At",
      ];

      const lines = [headers.map(csvCell).join(",")];
      for (const app of items) {
        lines.push(
          [
            app.rollNumber,
            app.fullName,
            app.email,
            app.phone,
            app.year,
            app.branch,
            app.section,
            (app.skills || []).join("; "),
            app.githubUrl,
            app.linkedinUrl,
            app.note,
            app.status,
            app.createdAt,
          ]
            .map(csvCell)
            .join(",")
        );
      }

      const dateStamp = new Date().toISOString().slice(0, 10);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="awssbg-team-applications-${dateStamp}.csv"`
      );
      res.setHeader("Cache-Control", "no-store");
      res.status(200).send(`\uFEFF${lines.join("\r\n")}`);
    } catch (err) {
      next(err);
    }
  }

  function updateStatus(req, res, next) {
    try {
      const { status } = validateStatusPatch(req.body);
      const updated = repository.updateStatus(req.params.id, status);
      if (!updated) {
        throw new NotFoundError("Application not found.");
      }
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data: updated });
    } catch (err) {
      next(err);
    }
  }

  function remove(req, res, next) {
    try {
      const deleted = repository.remove(req.params.id);
      if (!deleted) {
        throw new NotFoundError("Application not found.");
      }
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, data: { id: req.params.id, deleted: true } });
    } catch (err) {
      next(err);
    }
  }

  return Object.freeze({
    publicConfig,
    submitPublic,
    listAdmin,
    exportCsv,
    updateStatus,
    remove,
  });
}
