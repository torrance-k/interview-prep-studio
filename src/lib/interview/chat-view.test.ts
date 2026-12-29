import { describe, expect, it } from "vitest";
import type { ChatState } from "./chat-state";
import { outlineClass, statusText } from "./chat-view";

const hi = [{ role: "user" as const, content: "Hi" }];

describe("statusText", () => {
  it.each<[string, ChatState, string]>([
    ["empty chat", { status: "idle", messages: [] }, "Ready to start."],
    ["idle after a reply", { status: "idle", messages: hi }, "Your turn."],
    ["waiting", { status: "waiting", messages: hi }, "The interviewer is thinking."],
    ["streaming", { status: "streaming", messages: hi, reply: "Impl" }, "The interviewer is replying."],
    [
      "failed: bad request",
      { status: "failed", messages: hi, reply: "", error: "bad-request" },
      "Something was wrong with that message.",
    ],
    [
      "failed: unavailable",
      { status: "failed", messages: hi, reply: "", error: "unavailable" },
      "The interviewer is unavailable.",
    ],
  ])("%s", (_name, state, expected) => {
    expect(statusText(state)).toBe(expected);
  });

  it("doesn't change as reply text streams in (so it isn't re-announced)", () => {
    const before = statusText({ status: "streaming", messages: hi, reply: "Impl" });
    const after = statusText({ status: "streaming", messages: hi, reply: "Implement debounce." });
    expect(after).toBe(before);
  });
});

describe("outlineClass", () => {
  it("gives every state its own color, red for failed", () => {
    const classes = [
      outlineClass({ status: "idle", messages: [] }),
      outlineClass({ status: "waiting", messages: hi }),
      outlineClass({ status: "streaming", messages: hi, reply: "" }),
      outlineClass({ status: "failed", messages: hi, reply: "", error: "unavailable" }),
    ];
    expect(new Set(classes).size).toBe(4);
    expect(classes[3]).toContain("outline-red-");
  });
});
