export function sanitizeRedirect(url: string, fallback = "/"): string {
  if (!url) return fallback;
  try {
    const parsed = new URL(url, "http://localhost");
    // Only allow relative paths (same-origin redirects)
    if (parsed.hostname !== "localhost") return fallback;
    return parsed.pathname + parsed.search;
  } catch {
    return fallback;
  }
}
