import { describe, expect, it } from "vitest";
import {
  type ChatEvent,
  type ChatMessage,
  type ChatState,
  chatReducer,
  initialChatState,
  toRequestMessages,
} from "./chat-state";

/** Applies events in order, starting from `state`. */
function run(state: ChatState, ...events: ChatEvent[]) {
  return events.reduce(chatReducer, state);
}

const hi: ChatMessage = { role: "user", content: "Hi" };
const waiting: ChatState = { status: "waiting", messages: [hi] };

describe("chatReducer", () => {
  it("send: adds the user message and starts waiting", () => {
    expect(run(initialChatState, { type: "send", text: "  Hi  " })).toEqual(waiting);
  });

  it("send: ignores empty text", () => {
    expect(run(initialChatState, { type: "send", text: "   " })).toBe(initialChatState);
  });

  it.each<[string, ChatState]>([
    ["waiting", waiting],
    ["streaming", { status: "streaming", messages: [hi], reply: "Imp" }],
  ])("send: is blocked while %s", (_label, state) => {
    expect(run(state, { type: "send", text: "again" })).toBe(state);
  });

  it("chunk: the first chunk switches to streaming, later chunks append", () => {
    const state = run(waiting, { type: "chunk", text: "Implement " }, { type: "chunk", text: "debounce." });
    expect(state).toEqual({ status: "streaming", messages: [hi], reply: "Implement debounce." });
  });

  it("done: adds the full reply and returns to idle", () => {
    const state = run(waiting, { type: "chunk", text: "Implement debounce." }, { type: "done" });
    expect(state).toEqual({
      status: "idle",
      messages: [hi, { role: "assistant", content: "Implement debounce." }],
    });
  });

  it("stop while streaming: keeps the partial reply, marked stopped", () => {
    const state = run(waiting, { type: "chunk", text: "Implem" }, { type: "stop" });
    expect(state).toEqual({
      status: "idle",
      messages: [hi, { role: "assistant", content: "Implem", stopped: true }],
    });
  });

  it("stop while waiting: adds no empty assistant message", () => {
    expect(run(waiting, { type: "stop" })).toEqual({ status: "idle", messages: [hi] });
  });

  it("ignores chunks that arrive after Stop", () => {
    const stopped = run(waiting, { type: "stop" });
    expect(run(stopped, { type: "chunk", text: "late" })).toBe(stopped);
  });

  it("fail while waiting: shows the error with no partial reply", () => {
    expect(run(waiting, { type: "fail", error: "unavailable" })).toEqual({
      status: "failed",
      messages: [hi],
      reply: "",
      error: "unavailable",
    });
  });

  it("fail mid-reply: keeps the partial reply", () => {
    const state = run(waiting, { type: "chunk", text: "Implem" }, { type: "fail", error: "unavailable" });
    expect(state).toEqual({ status: "failed", messages: [hi], reply: "Implem", error: "unavailable" });
  });

  it("retry: drops the partial reply and waits again with the same history", () => {
    const failed = run(waiting, { type: "chunk", text: "Implem" }, { type: "fail", error: "bad-request" });
    expect(run(failed, { type: "retry" })).toEqual(waiting);
  });

  it("send after a failure: drops the partial reply and waits with the new message", () => {
    const failed = run(waiting, { type: "chunk", text: "Implem" }, { type: "fail", error: "bad-request" });
    expect(run(failed, { type: "send", text: "Let me rephrase" })).toEqual({
      status: "waiting",
      messages: [hi, { role: "user", content: "Let me rephrase" }],
    });
  });

  it("can send again after a reply finishes or is stopped", () => {
    for (const end of [{ type: "done" }, { type: "stop" }] as const) {
      const idle = run(waiting, { type: "chunk", text: "Q1" }, end);
      expect(run(idle, { type: "send", text: "A1" }).status).toBe("waiting");
    }
  });
});

describe("toRequestMessages", () => {
  it("sends a stopped reply's text but not its label", () => {
    const messages: ChatMessage[] = [hi, { role: "assistant", content: "Implem", stopped: true }];
    expect(toRequestMessages(messages)).toEqual([hi, { role: "assistant", content: "Implem" }]);
  });
});
