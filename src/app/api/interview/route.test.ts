import Anthropic from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";

// vi.mock is hoisted above the imports, so the fakes must be created with vi.hoisted.
const fakes = vi.hoisted(() => {
  class InterviewerNotConfiguredError extends Error {}
  return {
    InterviewerNotConfiguredError,
    createAnthropicClient: vi.fn(),
    streamInterviewReply: vi.fn(),
  };
});

// Replace the real client module. This also keeps `server-only` (which throws in tests) out.
vi.mock("@/server/anthropic", () => ({
  INTERVIEWER_MODEL: "test-model",
  InterviewerNotConfiguredError: fakes.InterviewerNotConfiguredError,
  createAnthropicClient: fakes.createAnthropicClient,
}));
vi.mock("@/server/interview/stream-reply", () => ({
  streamInterviewReply: fakes.streamInterviewReply,
}));

import { POST } from "./route";

const validBody = { mode: "coding", messages: [{ role: "user", content: "Hi" }] };

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

function textStream(text: string) {
  return new Response(text).body!;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {}); // errors are logged on purpose
  fakes.createAnthropicClient.mockReturnValue({});
});

describe("POST /api/interview", () => {
  it("streams the reply as plain text", async () => {
    fakes.streamInterviewReply.mockResolvedValue(textStream("Implement debounce."));

    const res = await post(validBody);

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(await res.text()).toBe("Implement debounce.");
    expect(fakes.streamInterviewReply).toHaveBeenCalledWith({}, "test-model", validBody);
  });

  it("returns 400 for a body that isn't JSON", async () => {
    const res = await post("{not json");

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Request body must be valid JSON." });
  });

  it("returns 400 with the validation message and doesn't call Claude", async () => {
    const res = await post({ messages: validBody.messages });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "mode: mode is required." });
    expect(fakes.streamInterviewReply).not.toHaveBeenCalled();
  });

  it("returns 500 when the API key is missing", async () => {
    fakes.createAnthropicClient.mockImplementation(() => {
      throw new fakes.InterviewerNotConfiguredError();
    });

    const res = await post(validBody);

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "The interviewer isn't configured." });
  });

  it.each([
    ["Claude returns an error", new Anthropic.InternalServerError(500, {}, "boom", new Headers())],
    ["the connection fails", new Anthropic.APIConnectionError({ message: "offline" })],
    ["the request times out", new Anthropic.APIConnectionTimeoutError()],
  ])("returns 502 when %s", async (_label, error) => {
    fakes.streamInterviewReply.mockRejectedValue(error);

    const res = await post(validBody);

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "The interviewer is unavailable. Try again." });
  });

  it("returns a generic 500 for unexpected errors", async () => {
    fakes.streamInterviewReply.mockRejectedValue(new Error("bug"));

    const res = await post(validBody);

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Something went wrong." });
  });
});
