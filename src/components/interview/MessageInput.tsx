"use client";

import { type FormEvent, type KeyboardEvent, type Ref, useState } from "react";

type Props = {
  /** A request is in flight: the button is Stop, and sending is off (typing still works). */
  busy: boolean;
  /** Returns whether the message was accepted. The draft is cleared only if it was. */
  onSend: (text: string) => boolean;
  onStop: () => void;
  /** Lets the parent move focus here (e.g. after Start or Retry disappears). */
  textareaRef?: Ref<HTMLTextAreaElement>;
};

export function MessageInput({ busy, onSend, onStop, textareaRef }: Props) {
  // The draft lives here, not in the chat state, so a failed or blocked send never loses it.
  const [draft, setDraft] = useState("");

  function trySend() {
    if (busy) return;
    if (onSend(draft)) setDraft("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    trySend();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter falls through to the default (a new line).
    // While composing with an IME (e.g. Japanese), Enter picks the characters, so it must not send.
    // Safari ends the composition before that Enter's keydown, so `isComposing` is already false;
    // keyCode 229 ("handled by the IME") still marks it. keyCode is deprecated, but it's the
    // only signal Safari gives here (seen in manual testing).
    const composing = event.nativeEvent.isComposing || event.keyCode === 229;
    if (event.key !== "Enter" || event.shiftKey || composing) return;
    event.preventDefault();
    trySend();
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <label htmlFor="answer" className="sr-only">
        Your answer
      </label>
      <textarea
        id="answer"
        ref={textareaRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={3}
        placeholder="Type your answer. Enter sends, Shift+Enter adds a new line."
        className="flex-1 resize-y rounded-md border border-zinc-300 p-2 dark:border-zinc-700 dark:bg-zinc-900"
      />
      {/* One button that switches role, so keyboard focus stays put when it changes. */}
      {busy ? (
        <button
          type="button"
          onClick={onStop}
          className="rounded-md bg-zinc-800 px-4 py-2 text-white dark:bg-zinc-200 dark:text-black"
        >
          Stop
        </button>
      ) : (
        <button type="submit" className="rounded-md bg-sky-700 px-4 py-2 text-white">
          Send
        </button>
      )}
    </form>
  );
}
