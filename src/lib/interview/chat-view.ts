/**
 * How each chat state looks and sounds: the status text (read by screen readers) and the
 * outline color. Pure functions, so the rules can be tested without rendering anything.
 */
import type { ChatError, ChatState } from "./chat-state";

/** The plain message the user sees for each error. Details stay in the server log. */
export function errorText(error: ChatError): string {
  return error === "bad-request"
    ? "Something was wrong with that message."
    : "The interviewer is unavailable.";
}

/**
 * A short status line for the aria-live region. It changes only when the state changes,
 * never per streamed chunk, so a screen reader isn't flooded with every piece of the reply.
 */
export function statusText(state: ChatState): string {
  switch (state.status) {
    case "idle":
      return state.messages.length === 0 ? "Ready to start." : "Your turn.";
    case "waiting":
      return "The interviewer is thinking.";
    case "streaming":
      return "The interviewer is replying.";
    case "failed":
      return errorText(state.error);
  }
}

/**
 * The outline color for the interviewer's area. Full class names (not built from parts),
 * so Tailwind finds them when it scans this file.
 */
export function outlineClass(state: ChatState): string {
  switch (state.status) {
    case "idle":
      return "outline-zinc-300 dark:outline-zinc-700";
    case "waiting":
      return "outline-amber-500";
    case "streaming":
      return "outline-sky-500";
    case "failed":
      return "outline-red-600";
  }
}
