import { parseDurationMs, parseEnvBool } from '../internal/env.js';

/**
 * MCP client configuration. Mirrors the Go ADK's optional MCP client
 * (`inference-gateway/adk` PR #251, `docs/mcp.md`) so an agent behaves the same
 * whether it is implemented in Go or TypeScript.
 *
 * Everything is disabled by default: {@link MCPConfig.enable} is `false` unless
 * `A2A_MCP_ENABLED` is truthy, and {@link loadMCPConfigFromEnv} returns a config
 * with an empty {@link MCPConfig.servers} list when `A2A_MCP_SERVERS` is unset.
 * Callers should treat "enabled with no servers" as a no-op.
 */
export interface MCPConfig {
  /** Master switch. Defaults to `false` (`A2A_MCP_ENABLED`). */
  readonly enable: boolean;
  /** MCP server base URLs (`A2A_MCP_SERVERS`, comma-separated). */
  readonly servers: readonly string[];
  /** Path appended to each server URL (`A2A_MCP_ENDPOINT`). Default `/mcp`. */
  readonly endpoint: string;
  /** Tool-catalog refresh interval in ms (`A2A_MCP_REFRESH_INTERVAL`). Default 5m. */
  readonly refreshIntervalMs: number;
  /** Init/list-tools timeout in ms (`A2A_MCP_DIAL_TIMEOUT`). Default 30s. */
  readonly dialTimeoutMs: number;
  /** Single tool-invocation timeout in ms (`A2A_MCP_CALL_TIMEOUT`). Default 30s. */
  readonly callTimeoutMs: number;
  /**
   * Max initial connection attempts per server (`A2A_MCP_MAX_RETRIES`). `0` means
   * retry forever. Default `0`.
   */
  readonly maxRetries: number;
  /** Initial connection backoff in ms (`A2A_MCP_RETRY_INTERVAL`). Doubles. Default 2s. */
  readonly retryIntervalMs: number;
  /** Upper bound on connection backoff in ms (`A2A_MCP_RETRY_MAX_INTERVAL`). Default 30s. */
  readonly retryMaxIntervalMs: number;
}

export const MCP_ENABLED_ENV = 'A2A_MCP_ENABLED';
export const MCP_SERVERS_ENV = 'A2A_MCP_SERVERS';
export const MCP_ENDPOINT_ENV = 'A2A_MCP_ENDPOINT';
export const MCP_REFRESH_INTERVAL_ENV = 'A2A_MCP_REFRESH_INTERVAL';
export const MCP_DIAL_TIMEOUT_ENV = 'A2A_MCP_DIAL_TIMEOUT';
export const MCP_CALL_TIMEOUT_ENV = 'A2A_MCP_CALL_TIMEOUT';
export const MCP_MAX_RETRIES_ENV = 'A2A_MCP_MAX_RETRIES';
export const MCP_RETRY_INTERVAL_ENV = 'A2A_MCP_RETRY_INTERVAL';
export const MCP_RETRY_MAX_INTERVAL_ENV = 'A2A_MCP_RETRY_MAX_INTERVAL';

export const DEFAULT_MCP_ENDPOINT = '/mcp';
export const DEFAULT_MCP_REFRESH_INTERVAL_MS = 5 * 60_000;
export const DEFAULT_MCP_DIAL_TIMEOUT_MS = 30_000;
export const DEFAULT_MCP_CALL_TIMEOUT_MS = 30_000;
export const DEFAULT_MCP_MAX_RETRIES = 0;
export const DEFAULT_MCP_RETRY_INTERVAL_MS = 2_000;
export const DEFAULT_MCP_RETRY_MAX_INTERVAL_MS = 30_000;

export { parseDurationMs } from '../internal/env.js';

function parseInteger(raw: string | undefined, fallback: number): number {
  if (raw === undefined) {
    return fallback;
  }
  const n = Number(raw.trim());
  return Number.isInteger(n) && n >= 0 ? n : fallback;
}

function parseServers(raw: string | undefined): readonly string[] {
  if (raw === undefined) {
    return [];
  }
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Read MCP configuration from an environment-shaped map (defaults to
 * `process.env`). All values fall back to the Go ADK defaults; see the field
 * docs on {@link MCPConfig}.
 */
export function loadMCPConfigFromEnv(
  env: Readonly<Record<string, string | undefined>> = process.env
): MCPConfig {
  const endpointRaw = env[MCP_ENDPOINT_ENV];
  return {
    enable: parseEnvBool(env[MCP_ENABLED_ENV]),
    servers: parseServers(env[MCP_SERVERS_ENV]),
    endpoint:
      endpointRaw !== undefined && endpointRaw.length > 0
        ? endpointRaw
        : DEFAULT_MCP_ENDPOINT,
    refreshIntervalMs: parseDurationMs(
      env[MCP_REFRESH_INTERVAL_ENV],
      DEFAULT_MCP_REFRESH_INTERVAL_MS
    ),
    dialTimeoutMs: parseDurationMs(
      env[MCP_DIAL_TIMEOUT_ENV],
      DEFAULT_MCP_DIAL_TIMEOUT_MS
    ),
    callTimeoutMs: parseDurationMs(
      env[MCP_CALL_TIMEOUT_ENV],
      DEFAULT_MCP_CALL_TIMEOUT_MS
    ),
    maxRetries: parseInteger(env[MCP_MAX_RETRIES_ENV], DEFAULT_MCP_MAX_RETRIES),
    retryIntervalMs: parseDurationMs(
      env[MCP_RETRY_INTERVAL_ENV],
      DEFAULT_MCP_RETRY_INTERVAL_MS
    ),
    retryMaxIntervalMs: parseDurationMs(
      env[MCP_RETRY_MAX_INTERVAL_ENV],
      DEFAULT_MCP_RETRY_MAX_INTERVAL_MS
    ),
  };
}
