const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

export function createLogger(nodeEnv = process.env.NODE_ENV || "development") {
  const minLevel = nodeEnv === "test" ? LEVELS.silent : LEVELS.info;

  function emit(level, message, meta = {}) {
    if (LEVELS[level] < minLevel) return;

    const record = {
      ts: new Date().toISOString(),
      level,
      msg: message,
      ...meta,
    };

    const line = JSON.stringify(record);
    if (level === "error") {
      process.stderr.write(`${line}\n`);
    } else {
      process.stdout.write(`${line}\n`);
    }
  }

  return Object.freeze({
    debug: (msg, meta) => emit("debug", msg, meta),
    info: (msg, meta) => emit("info", msg, meta),
    warn: (msg, meta) => emit("warn", msg, meta),
    error: (msg, meta) => emit("error", msg, meta),
  });
}
