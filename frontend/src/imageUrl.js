import { API_BASE_URL } from "./apiClient";

// Cloudinary and other absolute URLs must be used as-is. Relative paths support
// records created before uploads moved from Render's local disk.
export const resolveImageUrl = (image) => {
  if (typeof image !== "string" || !image.trim()) return null;
  const value = image.trim();
  if (value === "default-sports.jpg") return null;

  if (/^https?:\/\//i.test(value)) {
    try {
      const parsedUrl = new URL(value);
      if (["localhost", "127.0.0.1"].includes(parsedUrl.hostname) && parsedUrl.pathname.startsWith("/uploads/")) {
        return `${API_BASE_URL}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
      }
    } catch {
      return null;
    }
    return value;
  }
  if (value.startsWith("data:") || value.startsWith("blob:")) return value;

  const relativePath = value.replace(/^\/+/, "");
  const uploadsPath = relativePath.startsWith("uploads/") ? `/${relativePath}` : `/uploads/${relativePath}`;
  return `${API_BASE_URL}${uploadsPath}`;
};
