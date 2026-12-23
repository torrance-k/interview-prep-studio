import type Anthropic from "@anthropic-ai/sdk";
import { CODING_PROMPT_V1 } from "../prompts/coding.v1";
import type { InterviewRequest } from "./schema";

const SYSTEM_PROMPTS: Record<InterviewRequest["mode"], string> = {
  coding: CODING_PROMPT_V1,
};

/**
 * Asks Claude for the interviewer's next reply and returns it as a stream of
 * plain-text chunks.
 *
 * The client and model are passed in (not imported) so tests can use a fake
 * client, and so this file doesn't pull in `server-only`, which throws in tests.
 *
 * Awaiting `create` waits until Claude has ACCEPTED the request, so API errors
 * and timeouts throw here, before the route has sent a status. Errors after
 * that point end the stream instead.
 */
export async function streamInterviewReply(
  client: Anthropic,
  model: string,
  request: InterviewRequest,
): Promise<ReadableStream<Uint8Array>> {
  const events = await client.messages.create({
    model,
    max_tokens: 64_000, // a ceiling, not a target: you pay for tokens actually generated
    system: SYSTEM_PROMPTS[request.mode], // added here; the client never sends it
    messages: request.messages,
    stream: true,
  });

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of events) {
          // The stream also carries start/stop/metadata events; only text goes to the user.
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        // Partway failure: the 200 status is already sent, so we can only end the stream.
        console.error("Interview stream failed partway:", error);
        controller.error(error);
      }
    },
  });
}
