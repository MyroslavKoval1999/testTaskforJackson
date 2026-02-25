export function logRequest(
  method: string,
  path: string,
  status: number,
  details: string,
  durationMs: number
): void {
  const timestamp = new Date().toISOString();
  console.log(
    `[${timestamp}] ${method} ${path} — ${status} (${details}, ${durationMs}ms)`
  );
}
