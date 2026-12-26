import crypto from "node:crypto";
import { AppError } from "../../utils/errors.js";

/**
 * Generates an official Cloudinary API signature (SHA-1 over sorted key=value pairs + api_secret).
 * Zero third-party SDK bloat; keeps Render free-tier memory minimal.
 */
export function signCloudinaryParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .filter(
      (key) =>
        params[key] !== undefined &&
        params[key] !== null &&
        String(params[key]) !== ""
    )
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

export function createCloudinaryService(config, logger) {
  const { cloudName, apiKey, apiSecret, folder, configured } =
    config.cloudinary;

  function getStatus() {
    return {
      configured,
      cloudName: configured ? cloudName : null,
      folder,
      maxFileSizeBytes: 10 * 1024 * 1024,
      allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
      ],
    };
  }

  function createUploadSignature() {
    if (!configured) {
      throw new AppError(
        "Cloudinary is not configured yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.",
        { status: 503, code: "CLOUDINARY_NOT_CONFIGURED" }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = {
      folder,
      timestamp,
    };

    const signature = signCloudinaryParams(paramsToSign, apiSecret);

    return {
      cloudName,
      apiKey,
      folder,
      timestamp,
      signature,
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      maxFileSizeBytes: 10 * 1024 * 1024,
    };
  }

  async function destroyAsset(publicId) {
    if (!configured || !publicId || typeof publicId !== "string") return false;
    if (!publicId.startsWith(`${folder}/`)) return false;

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams(
      { invalidate: "true", public_id: publicId, timestamp },
      apiSecret
    );

    const body = new URLSearchParams({
      public_id: publicId,
      invalidate: "true",
      timestamp: String(timestamp),
      api_key: apiKey,
      signature,
    });

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
          signal: AbortSignal.timeout(5000),
        }
      );
      return res.ok;
    } catch (err) {
      logger?.warn("cloudinary_destroy_failed", {
        publicId,
        error: err?.message,
      });
      return false;
    }
  }

  return Object.freeze({
    getStatus,
    createUploadSignature,
    destroyAsset,
  });
}
