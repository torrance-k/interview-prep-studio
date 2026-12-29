/**
 * Three bouncing dots where the reply will appear. Visual only (aria-hidden): the
 * status region already tells screen readers "The interviewer is thinking."
 * `motion-safe:` stops the bounce for users who ask for reduced motion.
 */
export function ThinkingDots() {
  return (
    <span aria-hidden="true" data-testid="thinking-dots" className="inline-flex gap-1 py-2">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-2 rounded-full bg-current opacity-60 motion-safe:animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}
