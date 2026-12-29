"use client";

import { useRef } from "react";
import { outlineClass, statusText } from "@/lib/interview/chat-view";
import { MessageInput } from "./MessageInput";
import { MessageList } from "./MessageList";
import { useInterviewChat } from "./useInterviewChat";

/** The interviewer chat: conversation, status line, Retry, and the input. */
export function InterviewChat() {
  const { state, send, retry, start, stop } = useInterviewChat();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const busy = state.status === "waiting" || state.status === "streaming";
  const notStarted = state.status === "idle" && state.messages.length === 0;

  // Start and Retry disappear once clicked, which would drop keyboard focus onto <body>.
  // Moving it to the textarea keeps the user where they'll type next.
  function handleStart() {
    start();
    textareaRef.current?.focus();
  }
  function handleRetry() {
    retry();
    textareaRef.current?.focus();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <section
        aria-label="Conversation with the interviewer"
        data-status={state.status}
        className={`min-h-0 flex-1 overflow-y-auto rounded-lg p-4 outline-2 ${outlineClass(state)}`}
      >
        {notStarted ? (
          <div className="flex h-full items-center justify-center">
            <button type="button" onClick={handleStart} className="rounded-md bg-sky-700 px-5 py-3 text-white">
              Start interview
            </button>
          </div>
        ) : (
          <MessageList state={state} />
        )}
      </section>

      <div className="flex items-center gap-3">
        {/* Read aloud by screen readers whenever it changes; color is never the only signal. */}
        <p role="status" className={state.status === "failed" ? "text-red-700 dark:text-red-400" : "text-zinc-600"}>
          {statusText(state)}
        </p>
        {state.status === "failed" && (
          <button type="button" onClick={handleRetry} className="rounded-md border border-current px-3 py-1">
            Retry
          </button>
        )}
      </div>

      <MessageInput busy={busy} onSend={send} onStop={stop} textareaRef={textareaRef} />
    </div>
  );
}
