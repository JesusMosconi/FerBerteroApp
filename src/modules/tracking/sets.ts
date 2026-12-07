export function suggestedSetNumber(recorded: number[], prescribed: number | null): number {
  const limit = prescribed ?? 100;
  return Math.min(Math.max(0, ...recorded) + 1, limit);
}
