import type { Metadata } from "next";
import { InterviewChat } from "@/components/interview/InterviewChat";

export const metadata: Metadata = {
  title: "Coding interview · Interview Prep Studio",
};

// A Server Component that renders the client-side chat (docs: getting-started/server-and-client-components.md).
export default function InterviewPage() {
  return (
    <main className="mx-auto flex h-dvh w-full max-w-3xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Coding interview</h1>
      <InterviewChat />
    </main>
  );
}
