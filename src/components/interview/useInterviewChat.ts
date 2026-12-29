"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import {
  type ChatEvent,
  type ChatMessage,
  chatReducer,
  initialChatState,
  toRequestMessages,
} from "@/lib/interview/chat-state";
import { readTextStream } from "@/lib/interview/read-stream";

export const START_MESSAGE = "I'm ready to start";

/**
 * Connects the chat reducer to POST /api/interview.
 * The reducer decides WHAT happens; this hook does the side effects (fetch, abort).
 */
export function useInterviewChat() {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  // The in-flight request, so Stop (or leaving the page) can cancel it.
  const requestRef = useRef<AbortController | null>(null);

  const request = useCallback(async (messages: ChatMessage[]) => {
    const controller = new AbortController();
    requestRef.current = controller;
    // After Stop, ignore anything this request still reports, so a cancelled request
    // can never write into the next one.
    const report = (event: ChatEvent) => {
      if (!controller.signal.aborted) dispatch(event);
    };

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "coding", messages: toRequestMessages(messages) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        report({ type: "fail", error: res.status === 400 ? "bad-request" : "unavailable" });
        return;
      }
      await readTextStream(res.body, (text) => report({ type: "chunk", text }));
      report({ type: "done" });
    } catch {
      // Network failure, or the stream broke partway. (If Stop caused it, `report` ignores it.)
      report({ type: "fail", error: "unavailable" });
    }
  }, []);

  /**
   * Runs an event through the reducer here first: if it leads to "waiting", that's
   * the request to send. One rule source, no duplicated "can I send?" logic.
   * Returns whether the event was accepted, so the input knows when to clear its draft.
   */
  const startIfWaiting = useCallback(
    (event: ChatEvent): boolean => {
      const next = chatReducer(state, event);
      if (next === state) return false; // the reducer ignored it (e.g. Send while busy)
      dispatch(event);
      if (next.status === "waiting") void request(next.messages);
      return true;
    },
    [state, request],
  );

  const send = useCallback((text: string) => startIfWaiting({ type: "send", text }), [startIfWaiting]);
  const retry = useCallback(() => startIfWaiting({ type: "retry" }), [startIfWaiting]);
  const start = useCallback(() => send(START_MESSAGE), [send]);

  const stop = useCallback(() => {
    requestRef.current?.abort();
    dispatch({ type: "stop" });
  }, []);

  // Cancel any in-flight request when the chat unmounts.
  useEffect(() => () => requestRef.current?.abort(), []);

  return { state, send, retry, start, stop };
}
