declare module 'node:fs' {
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: 'utf8'): string;
  const fs: {
    existsSync: typeof existsSync;
    readFileSync: typeof readFileSync;
  };
  export default fs;
}

declare module 'node:path' {
  export function resolve(...paths: string[]): string;
  export function join(...paths: string[]): string;
  const path: {
    resolve: typeof resolve;
    join: typeof join;
  };
  export default path;
}

declare module 'node:child_process' {
  export interface SpawnSyncReturns {
    status: number | null;
    stdout: string;
    stderr: string;
    error?: Error;
  }
  export function spawnSync(
    command: string,
    args: readonly string[],
    options?: { input?: string; encoding?: 'utf8' }
  ): SpawnSyncReturns;
}

declare const process: {
  cwd(): string;
};
