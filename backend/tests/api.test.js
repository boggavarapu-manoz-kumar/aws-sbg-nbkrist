import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import { loadConfig } from "../src/config/env.js";
import { createApp } from "../src/app.js";

describe("AWS SBG Backend API Integration", () => {
  let server;
  let baseUrl;
  let closeApp;
  let adminCookie = "";
  let createdEventId = "";

  before(async () => {
    const config = loadConfig({
      NODE_ENV: "test",
      DB_PATH: ":memory:",
      SEED_DEMO_EVENTS: "true",
      ADMIN_USERNAME: "admin",
      ADMIN_PASSWORD: "TestAdminPassword!2026",
      JWT_SECRET: "test-jwt-secret-key-with-at-least-32-characters-long",
      AUTH_RATE_LIMIT_MAX: "20",
      CLOUDINARY_CLOUD_NAME: "demo-cloud",
      CLOUDINARY_API_KEY: "1234567890",
      CLOUDINARY_API_SECRET: "super-secret-cloudinary-key",
    });

    const instance = createApp(config);
    closeApp = instance.close;
    server = http.createServer(instance.app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    closeApp?.();
  });

  it("responds healthy on /healthz and /readyz", async () => {
    const health = await fetch(`${baseUrl}/healthz`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.status, "healthy");

    const ready = await fetch(`${baseUrl}/readyz`);
    assert.equal(ready.status, 200);
    const readyJson = await ready.json();
    assert.equal(readyJson.ok, true);
    assert.equal(readyJson.status, "ready");
  });

  it("returns seeded events with status counts and supports ETag 304 caching", async () => {
    const first = await fetch(`${baseUrl}/api/v1/events`);
    assert.equal(first.status, 200);
    assert.equal(first.headers.get("x-cache"), "MISS");
    const etag = first.headers.get("etag");
    assert.ok(etag, "Expected ETag header");

    const body = await first.json();
    assert.equal(body.ok, true);
    assert.equal(body.data.counts.all, 4);
    assert.equal(body.data.counts.ongoing, 1);
    assert.equal(body.data.counts.upcoming, 2);
    assert.equal(body.data.counts.past, 1);

    const second = await fetch(`${baseUrl}/api/v1/events`, {
      headers: { "If-None-Match": etag },
    });
    assert.equal(second.status, 304);
    assert.equal(second.headers.get("x-cache"), "HIT");
  });

  it("filters events accurately by status, category, mode, and search query", async () => {
    const ongoingRes = await fetch(`${baseUrl}/api/v1/events?status=ongoing`);
    const ongoing = await ongoingRes.json();
    assert.equal(ongoing.data.items.length, 1);
    assert.equal(ongoing.data.items[0].status, "ongoing");

    const upcomingRes = await fetch(
      `${baseUrl}/api/v1/events?status=upcoming&category=hackathon`
    );
    const upcoming = await upcomingRes.json();
    assert.equal(upcoming.data.items.length, 1);
    assert.equal(upcoming.data.items[0].category, "hackathon");

    const searchRes = await fetch(`${baseUrl}/api/v1/events?q=Bedrock`);
    const searched = await searchRes.json();
    assert.equal(searched.data.items.length, 1);
    assert.match(searched.data.items[0].title, /Bedrock/i);
  });

  it("rejects unauthenticated access to admin routes", async () => {
    const res = await fetch(`${baseUrl}/api/v1/admin/events`);
    assert.equal(res.status, 401);

    const meRes = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(meRes.status, 401);
  });

  it("rejects wrong admin credentials and authenticates valid admin with HttpOnly cookie", async () => {
    const badRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "wrong-password" }),
    });
    assert.equal(badRes.status, 401);

    const goodRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "admin",
        password: "TestAdminPassword!2026",
      }),
    });
    assert.equal(goodRes.status, 200);
    const setCookie = goodRes.headers.get("set-cookie");
    assert.ok(setCookie?.includes("HttpOnly"), "Expected HttpOnly cookie");
    adminCookie = setCookie.split(";")[0];

    const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(meRes.status, 200);
    const meJson = await meRes.json();
    assert.equal(meJson.data.admin.username, "admin");
  });

  it("validates meetup.com URLs strictly when creating events", async () => {
    const start = new Date(Date.now() + 86400_000 * 3).toISOString();
    const end = new Date(Date.now() + 86400_000 * 3 + 7200_000).toISOString();

    const badUrlRes = await fetch(`${baseUrl}/api/v1/admin/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        title: "Invalid Link Test Event",
        shortDescription: "Testing that non-meetup URLs are rejected cleanly.",
        description:
          "Detailed event description with enough length to pass validation checks cleanly.",
        category: "workshop",
        mode: "online",
        venue: "Zoom",
        startTime: start,
        endTime: end,
        meetupUrl: "https://evil.example.com/phish",
      }),
    });
    assert.equal(badUrlRes.status, 400);
    const badJson = await badUrlRes.json();
    assert.ok(badJson.error.details.meetupUrl);
  });

  it("allows admin to create, update, invalidate public cache, and delete an event", async () => {
    const start = new Date(Date.now() + 86400_000 * 7).toISOString();
    const end = new Date(Date.now() + 86400_000 * 7 + 7200_000).toISOString();

    const createRes = await fetch(`${baseUrl}/api/v1/admin/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        title: "AWS CDK & Infrastructure as Code Deep Dive",
        shortDescription:
          "Build repeatable cloud stacks in TypeScript using AWS CDK and CloudFormation.",
        description:
          "Hands-on builder session exploring L2/L3 constructs, stack synthesis, drift detection, and CI/CD pipelines for AWS CDK projects.",
        category: "workshop",
        mode: "in-person",
        venue: "NBKRIST Cloud Lab 2",
        speaker: "K. Balaji Sudarshan Reddy",
        startTime: start,
        endTime: end,
        meetupUrl:
          "https://www.meetup.com/aws-sbg-at-nbkr-institute-of-science-and-technology/events/309999001/",
        tags: ["CDK", "IaC", "CloudFormation"],
        capacity: 90,
        isFeatured: true,
        isPublished: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const createdJson = await createRes.json();
    createdEventId = createdJson.data.id;
    assert.equal(createdJson.data.status, "upcoming");

    // Public list cache must be invalidated immediately
    const listAfterCreate = await fetch(`${baseUrl}/api/v1/events`);
    assert.equal(listAfterCreate.headers.get("x-cache"), "MISS");
    const listJson = await listAfterCreate.json();
    assert.equal(listJson.data.counts.all, 5);

    // Update event
    const patchRes = await fetch(
      `${baseUrl}/api/v1/admin/events/${createdEventId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          venue: "NBKRIST Main Auditorium",
          capacity: 150,
        }),
      }
    );
    assert.equal(patchRes.status, 200);
    const patchJson = await patchRes.json();
    assert.equal(patchJson.data.venue, "NBKRIST Main Auditorium");
    assert.equal(patchJson.data.capacity, 150);

    // Delete event
    const delRes = await fetch(
      `${baseUrl}/api/v1/admin/events/${createdEventId}`,
      {
        method: "DELETE",
        headers: { Cookie: adminCookie },
      }
    );
    assert.equal(delRes.status, 200);

    const listAfterDelete = await fetch(`${baseUrl}/api/v1/events`);
    const listDelJson = await listAfterDelete.json();
    assert.equal(listDelJson.data.counts.all, 4);
  });

  it("generates authenticated Cloudinary upload signatures and rejects unauthenticated requests", async () => {
    const unauth = await fetch(`${baseUrl}/api/v1/admin/uploads/signature`, {
      method: "POST",
    });
    assert.equal(unauth.status, 401);

    const statusRes = await fetch(`${baseUrl}/api/v1/admin/uploads/status`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.data.configured, true);

    const sigRes = await fetch(`${baseUrl}/api/v1/admin/uploads/signature`, {
      method: "POST",
      headers: { Cookie: adminCookie },
    });
    assert.equal(sigRes.status, 200);
    const sigJson = await sigRes.json();
    assert.equal(sigJson.data.cloudName, "demo-cloud");
    assert.equal(sigJson.data.apiKey, "1234567890");
    assert.match(sigJson.data.signature, /^[a-f0-9]{40}$/);
    assert.match(
      sigJson.data.uploadUrl,
      /^https:\/\/api\.cloudinary\.com\/v1_1\/demo-cloud\/image\/upload$/
    );
  });

  it("enforces security headers, CSRF origin guard, and SQLi-safe search", async () => {
    const res = await fetch(`${baseUrl}/api/v1/events?q=' OR 1=1 --`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-powered-by"), null);
    assert.ok(res.headers.get("content-security-policy")?.includes("default-src 'none'"));
    const body = await res.json();
    assert.equal(body.data.items.length, 0);

    // Cross-origin state-changing request must be rejected with 403
    const csrfRes = await fetch(`${baseUrl}/api/v1/admin/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://attacker.example.com",
        Cookie: adminCookie,
      },
      body: JSON.stringify({ title: "CSRF Attempt" }),
    });
    assert.equal(csrfRes.status, 403);
    const csrfJson = await csrfRes.json();
    assert.equal(csrfJson.error.code, "FORBIDDEN_ORIGIN");

    // Same-origin Vercel rewrite proxy request with X-Requested-With is allowed
    const proxiedLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://aws-sbg-nbkrist.vercel.app",
        "X-Forwarded-Host": "aws-sbg-nbkrist.vercel.app",
        "X-Requested-With": "awssbg-web",
      },
      body: JSON.stringify({
        username: "admin",
        password: "TestAdminPassword!2026",
      }),
    });
    assert.equal(proxiedLoginRes.status, 200);
  });

  it("revokes JWT server-side immediately on logout", async () => {
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: "POST",
      headers: { Cookie: adminCookie },
    });
    assert.equal(logoutRes.status, 200);

    // Replaying the revoked JWT cookie must be rejected
    const replayRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(replayRes.status, 401);
  });

  it("enforces strict rate limiting with 429 and Retry-After on login brute-force", async () => {
    const strictConfig = loadConfig({
      NODE_ENV: "test",
      DB_PATH: ":memory:",
      SEED_DEMO_EVENTS: "false",
      ADMIN_USERNAME: "admin",
      ADMIN_PASSWORD: "TestAdminPassword!2026",
      JWT_SECRET: "test-jwt-secret-key-with-at-least-32-characters-long",
      AUTH_RATE_LIMIT_MAX: "3",
      AUTH_RATE_LIMIT_WINDOW_MS: "60000",
    });

    const strictApp = createApp(strictConfig);
    const strictServer = http.createServer(strictApp.app);
    await new Promise((resolve) => strictServer.listen(0, "127.0.0.1", resolve));
    const strictUrl = `http://127.0.0.1:${strictServer.address().port}`;

    try {
      for (let i = 0; i < 3; i += 1) {
        const attempt = await fetch(`${strictUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: "admin", password: "bad" }),
        });
        assert.equal(attempt.status, 401);
      }

      const blocked = await fetch(`${strictUrl}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "bad" }),
      });
      assert.equal(blocked.status, 429);
      assert.equal(blocked.headers.get("ratelimit-remaining"), "0");
      assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
      const blockedJson = await blocked.json();
      assert.equal(blockedJson.error.code, "RATE_LIMITED");
    } finally {
      await new Promise((resolve) => strictServer.close(resolve));
      strictApp.close();
    }
  });

  it("handles team applications with @nbkrist.org email, optional GitHub, duplicate roll checks, CSV export, and admin review", async () => {
    // 1. Non-@nbkrist.org email rejected
    const badEmailRes = await fetch(`${baseUrl}/api/v1/team-applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "25kb5a0528",
        fullName: "Sai Kiran Reddy",
        email: "student@gmail.com",
        phone: "9876543210",
        section: "A",
        year: "3rd Year",
        branch: "CSE",
        skills: ["AWS"],
      }),
    });
    assert.equal(badEmailRes.status, 400);

    // 2. Valid @nbkrist.org submission WITHOUT optional GitHub/LinkedIn succeeds
    const submitRes = await fetch(`${baseUrl}/api/v1/team-applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "25kb5a0528",
        fullName: "Sai Kiran Reddy",
        email: "25kb5a0528@nbkrist.org",
        phone: "9876543210",
        section: "a",
        year: "3rd Year",
        branch: "CSE",
        skills: ["AWS", "Next.js", "Node.js"],
      }),
    });
    assert.equal(submitRes.status, 201);
    const createdApp = (await submitRes.json()).data;
    assert.equal(createdApp.rollNumber, "25KB5A0528");
    assert.equal(createdApp.email, "25kb5a0528@nbkrist.org");
    assert.equal(createdApp.phone, "+919876543210");
    assert.equal(createdApp.githubUrl, "");
    assert.equal(createdApp.branch, "CSE");

    // 3. Duplicate roll number rejected with 409
    const dupRes = await fetch(`${baseUrl}/api/v1/team-applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "25KB5A0528",
        fullName: "Sai Kiran Reddy",
        email: "25kb5a0528@nbkrist.org",
        phone: "9876543210",
        section: "A",
        year: "3rd Year",
        branch: "CSE",
        skills: ["AWS"],
      }),
    });
    assert.equal(dupRes.status, 409);

    // 4. Re-authenticate admin, review applications, and verify CSV export
    const relogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "admin",
        password: "TestAdminPassword!2026",
      }),
    });
    const freshCookie = relogin.headers.get("set-cookie").split(";")[0];

    const listRes = await fetch(`${baseUrl}/api/v1/admin/applications`, {
      headers: { Cookie: freshCookie },
    });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.data.counts.all, 1);

    const csvRes = await fetch(
      `${baseUrl}/api/v1/admin/applications/export.csv`,
      { headers: { Cookie: freshCookie } }
    );
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes("25KB5A0528"));

    const statusRes = await fetch(
      `${baseUrl}/api/v1/admin/applications/${createdApp.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: freshCookie,
        },
        body: JSON.stringify({ status: "shortlisted" }),
      }
    );
    assert.equal(statusRes.status, 200);
    assert.equal((await statusRes.json()).data.status, "shortlisted");
  });
});
