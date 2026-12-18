/// <reference types="vite/client" />
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { runQuery } from './shop.js';

const engine = initSqlJs({ locateFile: () => wasmUrl });

self.onmessage = async ({ data }: MessageEvent<{ query: string; parameter?: string }>) => {
  try {
    const results = runQuery(await engine, data.query, data.parameter);
    self.postMessage({ results });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
