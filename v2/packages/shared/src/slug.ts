/**
 * Slug generation utilities for URL-friendly identifiers.
 *
 * Format: "slugified-name-shortUuid8"
 * Example: "my-project-a1b2c3d4"
 */

/**
 * Convert text to a URL-friendly slug: lowercase, hyphens, max 60 chars.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")   // remove non-word chars (except spaces and hyphens)
    .replace(/[\s_]+/g, "-")     // collapse whitespace/underscores to hyphens
    .replace(/-+/g, "-")         // collapse multiple hyphens
    .replace(/^-|-$/g, "")       // trim leading/trailing hyphens
    .slice(0, 60);
}

/**
 * Generate a slug from a name and UUID.
 * Uses the first 8 chars of the UUID (without dashes) as a short suffix.
 *
 * @param name - Human-readable name (e.g. project name)
 * @param uuid - Full UUID string
 * @returns slug like "my-project-a1b2c3d4"
 */
export function generateSlug(name: string, uuid: string): string {
  const base = slugify(name);
  const short = uuid.replace(/-/g, "").slice(0, 8);
  return base ? `${base}-${short}` : short;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Check if a formula token string is a node ID reference (UUID).
 * Operators are single-character strings (+, -, *, /, (, )), so they
 * are unambiguously distinguishable from 36-char UUIDs.
 */
export function isNodeRef(token: string): boolean {
  return UUID_RE.test(token);
}
