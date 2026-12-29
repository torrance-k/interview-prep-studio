// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MessageInput } from "./MessageInput";

afterEach(cleanup);

function setup({ busy = false, accepted = true } = {}) {
  const onSend = vi.fn(() => accepted);
  const onStop = vi.fn();
  const user = userEvent.setup();
  render(<MessageInput busy={busy} onSend={onSend} onStop={onStop} />);
  const textarea = screen.getByLabelText("Your answer") as HTMLTextAreaElement;
  return { onSend, onStop, user, textarea };
}

describe("MessageInput", () => {
  it("Enter sends the draft and clears it", async () => {
    const { onSend, user, textarea } = setup();

    await user.type(textarea, "Use a closure{Enter}");

    expect(onSend).toHaveBeenCalledWith("Use a closure");
    expect(textarea.value).toBe("");
  });

  it("Shift+Enter adds a new line instead of sending", async () => {
    const { onSend, user, textarea } = setup();

    await user.type(textarea, "line 1{Shift>}{Enter}{/Shift}line 2");

    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe("line 1\nline 2");
  });

  it("Enter while composing with an IME doesn't send", () => {
    const { onSend, textarea } = setup();
    fireEvent.change(textarea, { target: { value: "にほん" } });

    fireEvent.keyDown(textarea, { key: "Enter", isComposing: true });

    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe("にほん");
  });

  it("Safari: the Enter that confirms IME text doesn't send (keyCode 229, isComposing false)", () => {
    const { onSend, textarea } = setup();
    fireEvent.change(textarea, { target: { value: "にほん" } });

    fireEvent.keyDown(textarea, { key: "Enter", keyCode: 229, isComposing: false });

    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe("にほん");
  });

  it("the Send button sends too", async () => {
    const { onSend, user, textarea } = setup();

    await user.type(textarea, "Hi");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(onSend).toHaveBeenCalledWith("Hi");
  });

  it("keeps the draft when the send isn't accepted", async () => {
    const { onSend, user, textarea } = setup({ accepted: false });

    await user.type(textarea, "Hi{Enter}");

    expect(onSend).toHaveBeenCalledWith("Hi");
    expect(textarea.value).toBe("Hi");
  });

  it("while busy: shows Stop, typing works, Enter doesn't send", async () => {
    const { onSend, onStop, user, textarea } = setup({ busy: true });

    await user.type(textarea, "still typing{Enter}");
    expect(onSend).not.toHaveBeenCalled();
    expect(textarea.value).toBe("still typing");
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
