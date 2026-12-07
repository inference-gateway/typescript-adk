/**
 * Combines the defined signals into one that aborts when any of them does.
 * Returns `undefined` when none are given and the signal itself when only one is.
 */
export function composeSignals(
  ...signals: (AbortSignal | undefined)[]
): AbortSignal | undefined {
  const defined = signals.filter((s): s is AbortSignal => s !== undefined);
  if (defined.length === 0) return undefined;
  if (defined.length === 1) return defined[0];
  return AbortSignal.any(defined);
}
