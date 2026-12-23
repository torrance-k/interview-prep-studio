import { z } from "zod";

/** One turn of the conversation, as the client sends it. */
const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  // Claude's API rejects empty text, so catch it here with a clear message.
  content: z.string().trim().min(1, "Message content can't be empty."),
});

/** Body of POST /api/interview (see issue #6). */
export const interviewRequestSchema = z.object({
  messages: z
    .array(messageSchema)
    .min(1, "messages must contain at least one message.")
    // Claude replies to the latest user turn, so the conversation must end on one.
    .refine((msgs) => msgs.at(-1)?.role === "user", {
      message: "The last message must be from the user.",
    }),
  mode: z.enum(["coding"], {
    // A missing field arrives as `undefined`; anything else is a wrong value.
    error: (iss) =>
      iss.input === undefined ? "mode is required." : 'mode must be "coding".',
  }),
});

export type InterviewRequest = z.infer<typeof interviewRequestSchema>;

/**
 * Validates an unknown request body.
 * Returns the typed request, or one readable error message for the 400 response.
 */
export function parseInterviewRequest(
  body: unknown,
): { ok: true; data: InterviewRequest } | { ok: false; error: string } {
  const result = interviewRequestSchema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };

  const issue = result.error.issues[0];
  const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
  return { ok: false, error: `${where}${issue.message}` };
}
