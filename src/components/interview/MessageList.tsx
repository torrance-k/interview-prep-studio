"use client";

import { type ReactNode, useEffect, useRef } from "react";
import type { ChatState } from "@/lib/interview/chat-state";
import { ThinkingDots } from "./ThinkingDots";

/**
 * The conversation, plus the reply in progress: dots while waiting, text while streaming,
 * and the partial text after a failure. Plain text with line breaks kept (markdown: #16).
 */
export function MessageList({ state }: { state: ChatState }) {
  const endRef = useRef<HTMLDivElement>(null);
  const reply = state.status === "streaming" || state.status === "failed" ? state.reply : "";

  // Keep the newest text in view: runs when a message is added, a chunk arrives, or the status changes.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [state.messages.length, reply, state.status]);

  return (
    <>
      <ol className="flex flex-col gap-4">
        {state.messages.map((message, index) => (
          // Index keys are safe here: messages are only ever appended, never reordered or removed.
          <li key={index}>
            <Bubble role={message.role}>
              {message.content}
              {message.stopped && <span className="text-zinc-500"> (stopped)</span>}
            </Bubble>
          </li>
        ))}
        {state.status === "waiting" && (
          <li>
            <Bubble role="assistant">
              <ThinkingDots />
            </Bubble>
          </li>
        )}
        {reply && (
          <li>
            <Bubble role="assistant">{reply}</Bubble>
          </li>
        )}
      </ol>
      <div ref={endRef} />
    </>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: ReactNode }) {
  return (
    <div className={role === "user" ? "ml-auto max-w-[85%]" : "max-w-[85%]"}>
      <p className="mb-1 text-xs font-semibold text-zinc-500">{role === "user" ? "You" : "Interviewer"}</p>
      <div
        className={`whitespace-pre-wrap rounded-lg p-3 ${
          role === "user" ? "bg-sky-50 dark:bg-sky-950" : "bg-zinc-100 dark:bg-zinc-800"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
