/**
 * Reads a plain-text response stream and calls `onText` with each decoded piece.
 * Resolves when the stream ends; rejects if it fails partway (or is aborted).
 */
export async function readTextStream(
  body: ReadableStream<Uint8Array>,
  onText: (text: string) => void,
): Promise<void> {
  const reader = body.getReader();
  // `stream: true` holds back the bytes of a character that's split across two chunks
  // (emoji, accented letters) until the rest arrives, instead of printing "�".
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    if (text) onText(text);
  }

  const rest = decoder.decode(); // flush anything still held back
  if (rest) onText(rest);
}
