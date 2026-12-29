// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { START_MESSAGE, useInterviewChat } from "./useInterviewChat";

/** A response body the test controls: push text, then end or fail it. */
function controlledStream() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) });
  return {
    body,
    push: (text: string) => controller.enqueue(new TextEncoder().encode(text)),
    end: () => controller.close(),
    fail: () => controller.error(new Error("connection lost")),
  };
}

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

/** The parsed JSON body of the Nth fetch call. */
const sentBody = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body);

describe("useInterviewChat", () => {
  it("start: sends the opening message and streams the reply in", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.start());
    expect(result.current.state.status).toBe("waiting");
    expect(sentBody()).toEqual({ mode: "coding", messages: [{ role: "user", content: START_MESSAGE }] });

    await act(async () => stream.push("Implement "));
    await waitFor(() => expect(result.current.state).toMatchObject({ status: "streaming", reply: "Implement " }));

    await act(async () => {
      stream.push("debounce.");
      stream.end();
    });
    await waitFor(() => expect(result.current.state.status).toBe("idle"));
    expect(result.current.state.messages.at(-1)).toEqual({ role: "assistant", content: "Implement debounce." });
  });

  it("send is ignored while a reply is in flight (no second request)", async () => {
    fetchMock.mockReturnValue(new Promise(() => {})); // never answers
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    act(() => result.current.send("Hello again"));

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("send returns whether the message was accepted", () => {
    fetchMock.mockReturnValue(new Promise(() => {})); // never answers
    const { result } = renderHook(() => useInterviewChat());

    const accepted: boolean[] = [];
    act(() => void accepted.push(result.current.send("   "))); // empty: rejected
    act(() => void accepted.push(result.current.send("Hi"))); // idle: accepted
    act(() => void accepted.push(result.current.send("Hello again"))); // busy: rejected

    expect(accepted).toEqual([false, true, false]);
  });

  it.each([
    [400, "bad-request"],
    [500, "unavailable"],
    [502, "unavailable"],
  ])("a %i response fails with %s", async (status, error) => {
    fetchMock.mockResolvedValue(Response.json({ error: "x" }, { status }));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));

    await waitFor(() => expect(result.current.state).toMatchObject({ status: "failed", error }));
  });

  it("a network failure fails with unavailable", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));

    await waitFor(() => expect(result.current.state).toMatchObject({ status: "failed", error: "unavailable" }));
  });

  it("a failure mid-reply keeps the partial reply", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    await act(async () => stream.push("Implem"));
    await waitFor(() => expect(result.current.state.status).toBe("streaming"));
    await act(async () => stream.fail());

    await waitFor(() =>
      expect(result.current.state).toMatchObject({ status: "failed", reply: "Implem", error: "unavailable" }),
    );
  });

  it("stop: aborts the request and keeps the partial reply, marked stopped", async () => {
    const stream = controlledStream();
    fetchMock.mockResolvedValue(new Response(stream.body));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    await act(async () => stream.push("Implem"));
    await waitFor(() => expect(result.current.state.status).toBe("streaming"));
    act(() => result.current.stop());

    const signal: AbortSignal = fetchMock.mock.calls[0][1].signal;
    expect(signal.aborted).toBe(true);
    expect(result.current.state).toEqual({
      status: "idle",
      messages: [
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Implem", stopped: true },
      ],
    });
  });

  it("after stop, the next request sends the partial reply without its label", async () => {
    const first = controlledStream();
    fetchMock.mockResolvedValueOnce(new Response(first.body));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    await act(async () => first.push("Implem"));
    await waitFor(() => expect(result.current.state.status).toBe("streaming"));
    act(() => result.current.stop());
    act(() => result.current.send("Go on"));

    expect(sentBody(1).messages).toEqual([
      { role: "user", content: "Hi" },
      { role: "assistant", content: "Implem" },
      { role: "user", content: "Go on" },
    ]);
  });

  it("text from a stopped request never leaks into the next reply", async () => {
    const old = controlledStream();
    const next = controlledStream();
    fetchMock.mockResolvedValueOnce(new Response(old.body));
    fetchMock.mockResolvedValueOnce(new Response(next.body));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    act(() => result.current.stop()); // stopped while waiting
    act(() => result.current.send("Hi again"));
    await act(async () => {
      old.push("STALE ");
      next.push("Fresh reply");
    });

    await waitFor(() => expect(result.current.state).toMatchObject({ status: "streaming", reply: "Fresh reply" }));
  });

  it("retry: resends the same history", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "x" }, { status: 502 }));
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    const { result } = renderHook(() => useInterviewChat());

    act(() => result.current.send("Hi"));
    await waitFor(() => expect(result.current.state.status).toBe("failed"));
    act(() => result.current.retry());

    expect(result.current.state.status).toBe("waiting");
    expect(sentBody(1)).toEqual(sentBody(0));
  });
});
