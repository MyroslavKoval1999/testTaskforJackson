/**
 * Normalise any timestamp format to ISO 8601 UTC string.
 * Handles: ISO strings, Unix seconds, human-readable ("Feb 18, 2026 10:45 PM"), date-only ("2024-03-22")
 */
export function normaliseTimestamp(raw: string | number): string {
  // Unix timestamp in seconds (number)
  if (typeof raw === "number") {
    return new Date(raw * 1000).toISOString();
  }

  // Already ISO 8601
  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    return new Date(raw).toISOString();
  }

  // Date-only: "2024-03-22"
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(raw + "T00:00:00Z").toISOString();
  }

  // Human readable: "Aug 17, 2024 2:20 PM" or "Feb 18, 2026 10:45 PM"
  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }

  // Fallback — return as-is (shouldn't happen with our data)
  return raw;
}
