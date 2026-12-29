// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InterviewChat } from "./InterviewChat";
import { START_MESSAGE } from "./useInterviewChat";

/** A response body the test controls: push text, then end or fail it. */
function controlledStream() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) });
  return {
    body,
    push: (text: string) => act(async () => controller.enqueue(new TextEncoder().encode(text))),
    end: () => act(async () => controller.close()),
    fail: () => act(async () => controller.error(new Error("connection lost"))),
  };
}

const fetchMock = vi.fn();
// jsdom doesn't implement scrollIntoView (checked: it's undefined), so the test provides a spy.
const scrollIntoView = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  scrollIntoView.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

/** The parsed JSON body of the Nth fetch call. */
const sentBody = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body);
const textarea = () => screen.getByLabelText("Your answer") as HTMLTextAreaElement;
const status = () => screen.getByRole("status");
const conversation = () => screen.getByRole("region", { name: "Conversation with the interviewer" });

/** Renders the chat, clicks Start, and streams one finished reply. */
async function startWithReply(reply = "Implement debounce.") {
  const stream = controlledStream();
  fetchMock.mockResolvedValueOnce(new Response(stream.body));
  const user = userEvent.setup();
  render(<InterviewChat />);
  await user.click(screen.getByRole("button", { name: "Start interview" }));
  await stream.push(reply);
  await stream.end();
  await waitFor(() => expect(status()).toHaveProperty("textContent", "Your turn."));
  return user;
}

describe("InterviewChat", () => {
  it("Start sends the first message, the reply streams in, and focus moves to the input", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const user = userEvent.setup();
    render(<InterviewChat />);
    expect(status().textContent).toBe("Ready to start.");

    await user.click(screen.getByRole("button", { name: "Start interview" }));
    expect(sentBody().messages).toEqual([{ role: "user", content: START_MESSAGE }]);
    expect(screen.queryByRole("button", { name: "Start interview" })).toBeNull();
    expect(document.activeElement).toBe(textarea());
    expect(screen.getByTestId("thinking-dots")).toBeTruthy();

    await stream.push("Implement ");
    await waitFor(() => expect(screen.getByText("Implement")).toBeTruthy());
    expect(screen.queryByTestId("thinking-dots")).toBeNull();
    await stream.push("debounce.");
    await waitFor(() => expect(screen.getByText("Implement debounce.")).toBeTruthy());
  });

  it("while waiting: Stop replaces Send, typing works, Enter doesn't send again", async () => {
    fetchMock.mockReturnValue(new Promise(() => {})); // never answers
    const user = userEvent.setup();
    render(<InterviewChat />);
    await user.click(screen.getByRole("button", { name: "Start interview" }));

    await user.type(textarea(), "my answer{Enter}");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(textarea().value).toBe("my answer");
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
  });

  it("Stop keeps the partial reply, marked (stopped), and aborts the request", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const user = userEvent.setup();
    render(<InterviewChat />);
    await user.click(screen.getByRole("button", { name: "Start interview" }));
    await stream.push("Implem");
    await waitFor(() => expect(status().textContent).toBe("The interviewer is replying."));

    await user.click(screen.getByRole("button", { name: "Stop" }));

    expect(screen.getByText("Implem")).toBeTruthy();
    expect(screen.getByText("(stopped)")).toBeTruthy();
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
    expect(screen.getByRole("button", { name: "Send" })).toBeTruthy();
  });

  it("after a reply finishes, the user can send again with the full history", async () => {
    const user = await startWithReply("Implement debounce.");
    fetchMock.mockReturnValueOnce(new Promise(() => {}));

    await user.type(textarea(), "Use a timer{Enter}");

    expect(sentBody(1).messages).toEqual([
      { role: "user", content: START_MESSAGE },
      { role: "assistant", content: "Implement debounce." },
      { role: "user", content: "Use a timer" },
    ]);
    expect(textarea().value).toBe("");
  });

  it.each([
    ["a 400", () => Promise.resolve(Response.json({ error: "x" }, { status: 400 })), "Something was wrong with that message."],
    ["a 500", () => Promise.resolve(Response.json({ error: "x" }, { status: 500 })), "The interviewer is unavailable."],
    ["a 502", () => Promise.resolve(Response.json({ error: "x" }, { status: 502 })), "The interviewer is unavailable."],
    ["a network failure", () => Promise.reject(new TypeError("Failed to fetch")), "The interviewer is unavailable."],
  ])("%s shows its message, and Retry works", async (_name, respond, message) => {
    fetchMock.mockImplementationOnce(respond);
    const retried = controlledStream();
    fetchMock.mockResolvedValueOnce(new Response(retried.body));
    const user = userEvent.setup();
    render(<InterviewChat />);

    await user.click(screen.getByRole("button", { name: "Start interview" }));
    await waitFor(() => expect(status().textContent).toBe(message));
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(sentBody(1)).toEqual(sentBody(0));
    expect(document.activeElement).toBe(textarea());
    await retried.push("Second try.");
    await waitFor(() => expect(screen.getByText("Second try.")).toBeTruthy());
  });

  it("a failure mid-reply keeps the partial reply and the typed draft", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const user = userEvent.setup();
    render(<InterviewChat />);
    await user.click(screen.getByRole("button", { name: "Start interview" }));
    await stream.push("Implem");
    await user.type(textarea(), "half an answer");

    await stream.fail();

    await waitFor(() => expect(status().textContent).toBe("The interviewer is unavailable."));
    expect(screen.getByText("Implem")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    expect(textarea().value).toBe("half an answer");
  });

  it("scrolls to the newest text as chunks arrive", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const user = userEvent.setup();
    render(<InterviewChat />);
    await user.click(screen.getByRole("button", { name: "Start interview" }));
    await stream.push("one ");
    await waitFor(() => expect(screen.getByText("one")).toBeTruthy());
    const callsBefore = scrollIntoView.mock.calls.length;

    await stream.push("two");
    await waitFor(() => expect(screen.getByText("one two")).toBeTruthy());

    expect(scrollIntoView.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it("the outline and the spoken status change together with the state", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const user = userEvent.setup();
    render(<InterviewChat />);
    const seen = () => [conversation().dataset.status, conversation().className.match(/outline-\w+-\d+/)?.[0], status().textContent];

    expect(seen()).toEqual(["idle", "outline-zinc-300", "Ready to start."]);
    await user.click(screen.getByRole("button", { name: "Start interview" }));
    expect(seen()).toEqual(["waiting", "outline-amber-500", "The interviewer is thinking."]);
    await stream.push("Hi");
    await waitFor(() => expect(seen()).toEqual(["streaming", "outline-sky-500", "The interviewer is replying."]));
    await stream.fail();
    await waitFor(() => expect(seen()).toEqual(["failed", "outline-red-600", "The interviewer is unavailable."]));
  });
});
