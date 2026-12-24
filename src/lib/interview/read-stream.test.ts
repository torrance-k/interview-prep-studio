import { describe, expect, it } from "vitest";
import { readTextStream } from "./read-stream";

/**
 * A stream that emits the given byte chunks, then closes or fails.
 * Chunks are handed out one per read (`pull`), because `controller.error()` throws away
 * any chunks still queued: erroring in `start` would mean the reader never sees them.
 */
function streamOf(chunks: Uint8Array[], failWith?: Error) {
  const queue = [...chunks];
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = queue.shift();
      if (next) controller.enqueue(next);
      else if (failWith) controller.error(failWith);
      else controller.close();
    },
  });
}

const bytes = (text: string) => new TextEncoder().encode(text);

describe("readTextStream", () => {
  it("calls onText for each chunk, in order", async () => {
    const pieces: string[] = [];
    await readTextStream(streamOf([bytes("Implement "), bytes("debounce.")]), (t) => pieces.push(t));
    expect(pieces).toEqual(["Implement ", "debounce."]);
  });

  it("keeps a character that is split across two chunks intact", async () => {
    const emoji = bytes("ok 👍"); // the emoji is 4 bytes
    const pieces: string[] = [];
    await readTextStream(streamOf([emoji.slice(0, 5), emoji.slice(5)]), (t) => pieces.push(t));
    expect(pieces.join("")).toBe("ok 👍");
    expect(pieces.join("")).not.toContain("\uFFFD"); // the "�" replacement character
  });

  it("rejects when the stream fails partway, after delivering the text so far", async () => {
    const pieces: string[] = [];
    await expect(
      readTextStream(streamOf([bytes("Partial ")], new Error("connection lost")), (t) => pieces.push(t)),
    ).rejects.toThrow("connection lost");
    expect(pieces).toEqual(["Partial "]);
  });
});
