import { NextRequest } from "next/server";
import {
  normaliseConversation,
  normaliseMessage,
  normaliseFan,
  normaliseTimestamp,
  type RawConversation,
  type RawMessage,
  type RawFan,
} from "@/lib/data-layer";
import { success, error, withLogging } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  return withLogging("POST", "/api/test/normalise", async () => {
    try {
      const body = await request.json();
      const { type, data } = body as {
        type: "conversation" | "message" | "fan" | "timestamp";
        data: unknown;
      };

      if (!type || !data) {
        return {
          response: error(
            "BAD_REQUEST",
            'Request must include "type" (conversation|message|fan|timestamp) and "data"',
            400
          ),
          details: "bad request",
        };
      }

      let result: unknown;

      switch (type) {
        case "conversation":
          result = normaliseConversation(data as RawConversation);
          break;
        case "message":
          result = normaliseMessage(data as RawMessage);
          break;
        case "fan":
          result = normaliseFan(data as RawFan);
          break;
        case "timestamp":
          result = { normalised: normaliseTimestamp(data as string | number) };
          break;
        default:
          return {
            response: error("BAD_REQUEST", `Unknown type: ${type}`, 400),
            details: "bad request",
          };
      }

      return {
        response: success({ input: data, output: result }),
        details: `normalised ${type}`,
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      return {
        response: error("INTERNAL_ERROR", msg, 500),
        details: msg,
      };
    }
  });
}
