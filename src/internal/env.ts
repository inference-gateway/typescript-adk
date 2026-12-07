/**
 * Internal helpers for reading environment variables. Not part of the public
 * barrel (`src/index.ts`).
 */

const TRUTHY_ENV_VALUES = new Set(['1', 'true', 'yes', 'on']);

/**
 * Parse an environment variable as a boolean flag. Accepts `1`, `true`, `yes`
 * and `on` (trimmed, case-insensitive); everything else - including unset - is
 * `false`.
 */
export function parseEnvBool(raw: string | undefined): boolean {
  return raw !== undefined && TRUTHY_ENV_VALUES.has(raw.trim().toLowerCase());
}

const DURATION_UNIT_MS: Readonly<Record<string, number>> = {
  ms: 1,
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
};

/**
 * Parse a Go-style duration string (`"5m"`, `"30s"`, `"1500ms"`, `"1m30s"`)
 * into milliseconds. Returns `fallback` for an empty, unset, or unparseable
 * value so a stray env var never crashes boot. Exported for testing.
 */
export function parseDurationMs(
  raw: string | undefined,
  fallback: number
): number {
  if (raw === undefined) {
    return fallback;
  }
  const s = raw.trim();
  const n = s.length;
  if (n === 0) {
    return fallback;
  }
  // Hand-rolled contiguous number+unit scan - no regex, so CodeQL's
  // polynomial-redos query has nothing to flag (same reasoning as
  // joinEndpoint in client.ts). Mirrors Go's time.ParseDuration: one or
  // more `<number><unit>` pairs, e.g. "1m30s"; any gap makes it unparseable.
  let total = 0;
  let matched = false;
  let i = 0;
  while (i < n) {
    const numStart = i;
    while (i < n && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) i++; // 0-9
    if (i < n && s.charCodeAt(i) === 46) {
      // '.'
      i++;
      while (i < n && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) i++;
    }
    if (i === numStart) {
      return fallback;
    }
    const value = Number(s.slice(numStart, i));
    let unit: string;
    if (s.startsWith('ms', i)) unit = 'ms';
    else if (s.startsWith('s', i)) unit = 's';
    else if (s.startsWith('m', i)) unit = 'm';
    else if (s.startsWith('h', i)) unit = 'h';
    else return fallback;
    i += unit.length;
    total += value * DURATION_UNIT_MS[unit]!;
    matched = true;
  }
  return matched ? total : fallback;
}
