import { describe, expect, it } from "vitest";
import { parseInterviewRequest } from "./schema";

const valid = {
  mode: "coding",
  messages: [{ role: "user", content: "Hi, I'm ready." }],
};

describe("parseInterviewRequest", () => {
  it("accepts a valid request", () => {
    const result = parseInterviewRequest(valid);
    expect(result).toEqual({ ok: true, data: valid });
  });

  it("accepts a longer conversation that ends on a user turn", () => {
    const result = parseInterviewRequest({
      mode: "coding",
      messages: [
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Implement debounce." },
        { role: "user", content: "Can I use setTimeout?" },
      ],
    });
    expect(result.ok).toBe(true);
  });

  it("rejects a body that is not an object", () => {
    // Only check that it fails: the wording here is Zod's own default.
    expect(parseInterviewRequest(null).ok).toBe(false);
  });

  it.each([
    ["messages is missing", { mode: "coding" }, "messages:"],
    ["messages is empty", { mode: "coding", messages: [] }, "at least one message"],
    ["mode is missing", { messages: valid.messages }, "mode is required"],
    ["mode is unknown", { ...valid, mode: "system-design" }, 'mode must be "coding"'],
    [
      "a role is invalid",
      { ...valid, messages: [{ role: "system", content: "Be nice" }] },
      "messages.0.role:",
    ],
    [
      "content is empty",
      { ...valid, messages: [{ role: "user", content: "   " }] },
      "can't be empty",
    ],
    [
      "the last message is from the assistant",
      {
        ...valid,
        messages: [
          { role: "user", content: "Hi" },
          { role: "assistant", content: "Hello" },
        ],
      },
      "last message must be from the user",
    ],
  ])("rejects when %s", (_label, body, expected) => {
    const result = parseInterviewRequest(body);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(expected);
  });
});
