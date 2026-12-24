/**
 * Chat state for the interviewer UI, as a pure reducer: (state, event) → next state.
 * No React, no fetch, so every rule here can be unit-tested directly.
 */

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  /** The user pressed Stop before this reply finished. Shown in the UI, never sent to the API. */
  stopped?: boolean;
};

/** Which plain message the user sees. Details stay in the server log. */
export type ChatError = "bad-request" | "unavailable";

export type ChatState =
  /** Nothing in flight. The user can send. */
  | { status: "idle"; messages: ChatMessage[] }
  /** Request sent, no reply text yet (thinking dots). */
  | { status: "waiting"; messages: ChatMessage[] }
  /** Reply text is arriving. `reply` is the text so far. */
  | { status: "streaming"; messages: ChatMessage[]; reply: string }
  /** The request failed. `reply` keeps any partial text. The user can retry. */
  | { status: "failed"; messages: ChatMessage[]; reply: string; error: ChatError };

export type ChatEvent =
  | { type: "send"; text: string } // user sends a message
  | { type: "chunk"; text: string } // a piece of the reply arrived
  | { type: "done" } // the reply finished
  | { type: "stop" } // user pressed Stop
  | { type: "fail"; error: ChatError } // request or stream failed
  | { type: "retry" }; // user pressed Retry

export const initialChatState: ChatState = { status: "idle", messages: [] };

/** Adds the assistant's reply to the history, unless it's empty (the API rejects empty content). */
function withReply(messages: ChatMessage[], reply: string, stopped = false): ChatMessage[] {
  if (!reply.trim()) return messages;
  const message: ChatMessage = { role: "assistant", content: reply };
  if (stopped) message.stopped = true;
  return [...messages, message];
}

export function chatReducer(state: ChatState, event: ChatEvent): ChatState {
  switch (event.type) {
    case "send": {
      const text = event.text.trim();
      // Send is blocked while busy. It's allowed after a failure, so a request that fails
      // every time (like a 400) can't leave the user stuck on Retry. A failed partial reply
      // is dropped, as with Retry.
      if ((state.status !== "idle" && state.status !== "failed") || !text) return state;
      return {
        status: "waiting",
        messages: [...state.messages, { role: "user", content: text }],
      };
    }

    case "chunk":
      if (state.status === "waiting") {
        return { status: "streaming", messages: state.messages, reply: event.text };
      }
      if (state.status === "streaming") {
        return { ...state, reply: state.reply + event.text };
      }
      return state; // late chunk after Stop or an error: ignore it

    case "done":
      if (state.status === "streaming") {
        return { status: "idle", messages: withReply(state.messages, state.reply) };
      }
      if (state.status === "waiting") return { status: "idle", messages: state.messages };
      return state;

    case "stop":
      if (state.status === "streaming") {
        return { status: "idle", messages: withReply(state.messages, state.reply, true) };
      }
      // Stopped before any text: no assistant message, or the next request would 400.
      if (state.status === "waiting") return { status: "idle", messages: state.messages };
      return state;

    case "fail":
      if (state.status === "waiting" || state.status === "streaming") {
        const reply = state.status === "streaming" ? state.reply : "";
        return { status: "failed", messages: state.messages, reply, error: event.error };
      }
      return state;

    case "retry":
      // The last message is still the user's, so the same request can be sent again.
      // The partial reply is dropped; the new reply replaces it.
      if (state.status === "failed") return { status: "waiting", messages: state.messages };
      return state;
  }
}

/** The history in the shape POST /api/interview expects (no `stopped` labels). */
export function toRequestMessages(messages: ChatMessage[]) {
  return messages.map(({ role, content }) => ({ role, content }));
}
