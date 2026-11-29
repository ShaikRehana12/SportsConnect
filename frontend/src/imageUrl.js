const API_BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Cloudinary and other absolute URLs must be used as-is. Relative paths support
// records created before uploads moved from Render's local disk.
export const resolveImageUrl = (image) => {
  if (typeof image !== "string" || !image.trim() || image === "default-sports.jpg") return null;
  const value = image.trim();
  if (/^https?:\/\//i.test(value) || value.startsWith("data:")) return value;
  if (value.startsWith("/")) return `${API_BASE_URL}${value}`;
  return `${API_BASE_URL}/uploads/${value}`;
};
