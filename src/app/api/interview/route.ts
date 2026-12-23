import Anthropic from "@anthropic-ai/sdk";
import {
  createAnthropicClient,
  INTERVIEWER_MODEL,
  InterviewerNotConfiguredError,
} from "@/server/anthropic";
import { parseInterviewRequest } from "@/server/interview/schema";
import { streamInterviewReply } from "@/server/interview/stream-reply";

/** Error responses are JSON `{ error }`, so the UI can tell them apart from a streamed reply. */
function errorResponse(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

/**
 * POST /api/interview: streams the interviewer's next reply as plain text.
 * See issue #6 for the request shape and error cases.
 */
export async function POST(request: Request) {
  // 1. Read and validate the body → 400 if it's wrong.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Request body must be valid JSON.");
  }
  const parsed = parseInterviewRequest(body);
  if (!parsed.ok) return errorResponse(400, parsed.error);

  // 2. Ask Claude. Errors here happen BEFORE streaming, so we can still pick the status.
  try {
    const client = createAnthropicClient();
    const stream = await streamInterviewReply(client, INTERVIEWER_MODEL, parsed.data);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store", // every reply is unique; never cache it
      },
    });
  } catch (error) {
    // Details go to the server log only; the user gets a plain message.
    console.error("POST /api/interview failed:", error);

    if (error instanceof InterviewerNotConfiguredError) {
      return errorResponse(500, "The interviewer isn't configured.");
    }
    // APIError covers Claude's error responses AND connection failures/timeouts.
    if (error instanceof Anthropic.APIError) {
      return errorResponse(502, "The interviewer is unavailable. Try again.");
    }
    return errorResponse(500, "Something went wrong.");
  }
}
