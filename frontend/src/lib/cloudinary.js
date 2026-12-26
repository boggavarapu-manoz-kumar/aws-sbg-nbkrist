import { api } from "./api";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Injects Cloudinary high-clarity delivery transforms (f_auto, q_auto:best, dpr_auto)
 * without altering non-Cloudinary URLs. Keeps clarity sharp on retina screens while
 * offloading all image bandwidth from the backend server.
 */
export function getOptimizedEventThumbnail(
  url,
  { width = 1280, height = 720 } = {}
) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  const marker = "/image/upload/";
  const idx = trimmed.indexOf(marker);
  if (idx === -1 || !trimmed.includes("res.cloudinary.com")) {
    return trimmed;
  }

  const afterUpload = trimmed.slice(idx + marker.length);
  if (afterUpload.startsWith("f_auto,")) {
    return trimmed;
  }

  const transform = `f_auto,q_auto:best,dpr_auto,c_fill,g_auto,w_${width},h_${height}`;
  return `${trimmed.slice(0, idx + marker.length)}${transform}/${afterUpload}`;
}

/**
 * Direct-to-Cloudinary signed upload with real-time progress.
 * Zero binary payload touches the Express backend (ideal for Render free tier).
 */
export async function uploadThumbnailToCloudinary(file, onProgress) {
  if (!file) {
    throw new Error("Please select an image file.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, WebP, or AVIF images are supported.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 10 MB or smaller.");
  }

  const sig = await api.getUploadSignature();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", sig.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function") {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.secure_url) {
        onProgress?.(100);
        resolve({
          secureUrl: data.secure_url,
          publicId: data.public_id || "",
          width: data.width || null,
          height: data.height || null,
        });
        return;
      }

      reject(
        new Error(
          data?.error?.message || `Cloudinary upload failed (${xhr.status}).`
        )
      );
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading image to Cloudinary."));
    };

    xhr.send(formData);
  });
}
