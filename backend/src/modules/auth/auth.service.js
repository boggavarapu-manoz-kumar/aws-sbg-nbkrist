import {
  signJwt,
  timingSafeStringEqual,
  verifyPassword,
} from "../../utils/crypto.js";
import { UnauthorizedError, ValidationError } from "../../utils/errors.js";

export function createAuthService(config) {
  function login({ username, password }) {
    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      throw new ValidationError("Username and password are required.", {
        username: !username?.trim() ? "Username is required" : undefined,
        password: !password ? "Password is required" : undefined,
      });
    }

    const normalizedUsername = username.trim();
    const userMatches = timingSafeStringEqual(
      normalizedUsername,
      config.admin.username
    );
    // Always execute scrypt verification to prevent username enumeration via timing
    const passwordMatches = verifyPassword(password, config.admin.passwordHash);

    if (!userMatches || !passwordMatches) {
      throw new UnauthorizedError("Invalid admin credentials.");
    }

    const token = signJwt(
      {
        sub: config.admin.username,
        role: "admin",
      },
      {
        secret: config.jwt.secret,
        ttlSeconds: config.jwt.ttlSeconds,
        issuer: config.jwt.issuer,
      }
    );

    const expiresAt = new Date(
      Date.now() + config.jwt.ttlSeconds * 1000
    ).toISOString();

    return {
      token,
      admin: {
        username: config.admin.username,
        role: "admin",
      },
      expiresAt,
    };
  }

  return Object.freeze({ login });
}
