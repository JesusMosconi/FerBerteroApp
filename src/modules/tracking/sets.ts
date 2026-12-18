export function suggestedSetNumber(recorded: number[], prescribed: number | null): number | null {
  const limit = prescribed ?? 100;
  const next = Math.max(0, ...recorded) + 1;
  return next > limit ? null : next;
}
