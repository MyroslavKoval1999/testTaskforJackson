import { NextResponse } from "next/server";
import { logRequest } from "@/lib/data-layer";

export function success<T>(data: T, meta?: { count?: number; cached?: boolean }) {
  return NextResponse.json({ success: true, data, meta });
}

export function error(
  code: string,
  message: string,
  status: number
) {
  return NextResponse.json(
    { success: false, error: { code, message } },
    { status }
  );
}

export function withLogging(
  method: string,
  path: string,
  handler: () => Promise<{ response: NextResponse; details: string }>
): Promise<NextResponse> {
  const start = Date.now();
  return handler().then(({ response, details }) => {
    logRequest(method, path, response.status, details, Date.now() - start);
    return response;
  });
}
