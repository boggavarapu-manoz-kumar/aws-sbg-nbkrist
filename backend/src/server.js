import http from "node:http";
import { loadConfig } from "./config/env.js";
import { createApp } from "./app.js";

const config = loadConfig();
const { app, logger, close } = createApp(config);

const server = http.createServer(app);
// Tune keep-alive & connection reuse for high-throughput free-tier deployments
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 15_000;
server.maxRequestsPerSocket = 0;

server.listen(config.port, config.host, () => {
  logger.info("server_started", {
    env: config.nodeEnv,
    url: `http://${config.host === "0.0.0.0" ? "localhost" : config.host}:${config.port}`,
    corsOrigins: config.corsOrigins,
  });
});

let shuttingDown = false;
function gracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info("shutdown_initiated", { signal });

  server.close((err) => {
    try {
      close();
    } catch (closeErr) {
      logger.error("db_close_error", { error: closeErr.message });
    }
    if (err) {
      logger.error("server_close_error", { error: err.message });
      process.exit(1);
    }
    logger.info("shutdown_complete");
    process.exit(0);
  });

  setTimeout(() => {
    logger.error("shutdown_forced_timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
