export function remainingMilliseconds(deadline: number, now: number): number {
  return Math.max(0, deadline - now);
}
