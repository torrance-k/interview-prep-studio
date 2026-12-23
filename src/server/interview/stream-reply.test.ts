import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { CODING_PROMPT_V1 } from "../prompts/coding.v1";
import type { InterviewRequest } from "./schema";
import { streamInterviewReply } from "./stream-reply";

const request: InterviewRequest = {
  mode: "coding",
  messages: [{ role: "user", content: "Hi, I'm ready." }],
};

const textDelta = (text: string) => ({
  type: "content_block_delta",
  index: 0,
  delta: { type: "text_delta", text },
});

/** Async generator that yields the given events, then optionally throws. */
async function* eventsThen(events: unknown[], failWith?: Error) {
  for (const event of events) yield event;
  if (failWith) throw failWith;
}

/** A stand-in for the Anthropic client: only `messages.create` is used. */
function fakeClient(create: (...args: unknown[]) => unknown) {
  const spy = vi.fn(create);
  return { client: { messages: { create: spy } } as unknown as Anthropic, create: spy };
}

/** Reads a whole stream into one string, the way `curl` would show it. */
async function readAll(stream: ReadableStream<Uint8Array>) {
  return new Response(stream).text();
}

describe("streamInterviewReply", () => {
  it("streams only the text chunks, in order", async () => {
    const { client } = fakeClient(async () =>
      eventsThen([
        { type: "message_start" },
        textDelta("Let's start. "),
        { type: "content_block_delta", index: 0, delta: { type: "thinking_delta", thinking: "hmm" } },
        textDelta("Implement debounce."),
        { type: "message_stop" },
      ]),
    );

    const stream = await streamInterviewReply(client, "test-model", request);

    expect(await readAll(stream)).toBe("Let's start. Implement debounce.");
  });

  it("adds the system prompt server-side and passes model + messages through", async () => {
    const { client, create } = fakeClient(async () => eventsThen([]));

    await streamInterviewReply(client, "test-model", request);

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "test-model",
        system: CODING_PROMPT_V1,
        messages: request.messages,
        stream: true,
      }),
    );
  });

  it("throws before streaming when Claude rejects the request", async () => {
    const { client } = fakeClient(async () => {
      throw new Error("API down");
    });

    await expect(streamInterviewReply(client, "test-model", request)).rejects.toThrow("API down");
  });

  it("errors the stream (after the text so far) when it fails partway", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // keep test output clean
    const { client } = fakeClient(async () =>
      eventsThen([textDelta("Partial ")], new Error("connection lost")),
    );

    const stream = await streamInterviewReply(client, "test-model", request);
    const reader = stream.getReader();

    const first = await reader.read();
    expect(new TextDecoder().decode(first.value)).toBe("Partial ");
    await expect(reader.read()).rejects.toThrow("connection lost");
  });
});
