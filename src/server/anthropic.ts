import "server-only"; // build fails if a client component ever imports this file
import Anthropic from "@anthropic-ai/sdk";

/** The model the live interviewer uses. Change it here only. */
export const INTERVIEWER_MODEL = "claude-sonnet-5-5";

/** Thrown when ANTHROPIC_API_KEY isn't set; the route turns it into a 500. */
export class InterviewerNotConfiguredError extends Error {
  constructor() {
    super("ANTHROPIC_API_KEY is not set");
    this.name = "InterviewerNotConfiguredError";
  }
}

/**
 * Creates the Claude client from the server's environment.
 * The key is read here and nowhere else, so it never reaches the browser.
 */
export function createAnthropicClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new InterviewerNotConfiguredError();

  return new Anthropic({
    apiKey,
    // Max wait for Claude to START replying (not the whole stream). Default is 10 min.
    timeout: 30_000,
    // The SDK retries failed requests; 1 retry keeps the worst case near a minute.
    maxRetries: 1,
  });
}
