import { transform } from 'sucrase';
import type { CodeLanguage } from '../types/content';

export type SandboxLogLevel = 'log' | 'info' | 'warn' | 'error';

export interface SandboxLogMessage {
  type: 'sandbox-log';
  runId: string;
  level: SandboxLogLevel;
  text: string;
  args?: string[];
}

function escapeClosingScriptTag(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

function escapeClosingStyleTag(code: string): string {
  return code.replace(/<\/style/gi, '<\\/style');
}

function buildBridgeScript(runId: string): string {
  const safeRunId = escapeClosingScriptTag(JSON.stringify(runId));
  return `<script>
(function () {
  var RUN_ID = ${safeRunId};

  function safeSerialize(value, seen) {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    var t = typeof value;
    if (t === 'string') return JSON.stringify(value);
    if (t === 'number') {
      if (Number.isNaN(value)) return 'NaN';
      if (Object.is(value, -0)) return '-0';
      return String(value);
    }
    if (t === 'boolean') return String(value);
    if (t === 'bigint') return value.toString() + 'n';
    if (t === 'symbol') return value.toString();
    if (t === 'function') return '[Function' + (value.name ? ': ' + value.name : '') + ']';

    if (value instanceof Error) {
      return (value.name || 'Error') + ': ' + (value.message || '');
    }
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
    }
    if (value instanceof RegExp) {
      return value.toString();
    }

    if (t === 'object') {
      if (typeof WeakSet !== 'undefined') {
        if (seen.has(value)) return '[Circular]';
        seen.add(value);
      }
      try {
        if (Array.isArray(value)) {
          var items = [];
          for (var i = 0; i < value.length; i++) {
            items.push(safeSerialize(value[i], seen));
          }
          return '[' + items.join(', ') + ']';
        }
        if (typeof Set !== 'undefined' && value instanceof Set) {
          var setItems = [];
          value.forEach(function (v) { setItems.push(safeSerialize(v, seen)); });
          return 'Set(' + value.size + ') { ' + setItems.join(', ') + ' }';
        }
        if (typeof Map !== 'undefined' && value instanceof Map) {
          var mapItems = [];
          value.forEach(function (v, k) {
            mapItems.push(safeSerialize(k, seen) + ' => ' + safeSerialize(v, seen));
          });
          return 'Map(' + value.size + ') { ' + mapItems.join(', ') + ' }';
        }
        if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) {
          return '<' + value.tagName.toLowerCase() + (value.id ? '#' + value.id : '') + '>';
        }
        var keys = Object.keys(value);
        if (keys.length === 0) return '{}';
        var entries = [];
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          entries.push(k + ': ' + safeSerialize(value[k], seen));
        }
        return '{ ' + entries.join(', ') + ' }';
      } catch (err) {
        return '[Unserializable Object]';
      }
    }
    return String(value);
  }

  function formatArg(value) {
    if (typeof value === 'string') return value;
    var seen = typeof WeakSet !== 'undefined' ? new WeakSet() : { has: function () { return false; }, add: function () {} };
    return safeSerialize(value, seen);
  }

  function post(level, args) {
    var parts = [];
    for (var i = 0; i < args.length; i++) {
      parts.push(formatArg(args[i]));
    }
    try {
      window.parent.postMessage({
        type: 'sandbox-log',
        runId: RUN_ID,
        level: level,
        text: parts.join(' '),
        args: parts
      }, '*');
    } catch (_) {}
  }

  var levels = ['log', 'info', 'warn', 'error'];
  for (var i = 0; i < levels.length; i++) {
    (function (lvl) {
      var original = console[lvl];
      console[lvl] = function () {
        var args = Array.prototype.slice.call(arguments);
        post(lvl, args);
        if (typeof original === 'function') {
          try {
            original.apply(console, args);
          } catch (_) {}
        }
      };
    })(levels[i]);
  }

  window.onerror = function (message, _source, lineno, _colno, error) {
    var detail = error ? formatArg(error) : String(message) + (lineno ? ' (line ' + lineno + ')' : '');
    post('error', [detail]);
    return false;
  };

  window.onunhandledrejection = function (event) {
    var reason = event && 'reason' in event ? event.reason : 'Unknown rejection';
    post('error', ['Unhandled Promise Rejection: ' + formatArg(reason)]);
  };
})();
</script>`;
}

function injectBridgeIntoHtml(html: string, bridgeScript: string): string {
  const headMatch = html.match(/<head(\s[^>]*)?>/i);
  if (headMatch && headMatch.index !== undefined) {
    const insertAt = headMatch.index + headMatch[0].length;
    return `${html.slice(0, insertAt)}\n${bridgeScript}\n${html.slice(insertAt)}`;
  }
  const htmlMatch = html.match(/<html(\s[^>]*)?>/i);
  if (htmlMatch && htmlMatch.index !== undefined) {
    const insertAt = htmlMatch.index + htmlMatch[0].length;
    return `${html.slice(0, insertAt)}\n${bridgeScript}\n${html.slice(insertAt)}`;
  }
  return `${bridgeScript}\n${html}`;
}

/**
 * Builds an isolated HTML document (`srcDoc`) for the sandboxed iframe runner.
 * Escapes closing script tags inside JS code and injects a console/error bridge
 * that forwards logs to `window.parent` tagged with `runId`.
 */
export function buildSandboxSrcDoc(
  code: string,
  language: CodeLanguage,
  runId: string
): string {
  const bridge = buildBridgeScript(runId);

  if (language === 'html') {
    return injectBridgeIntoHtml(code, bridge);
  }

  if (language === 'css') {
    const safeCss = escapeClosingStyleTag(code);
    return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
${bridge}
<style>
body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; color: #1a1a1a; }
</style>
<style>
${safeCss}
</style>
</head>
<body>
<div class="demo-box">
  <h2>CSS Preview</h2>
  <p>জাদুর শহর JS — স্টাইল প্রিভিউ বক্স</p>
  <button class="btn" type="button">বাটন</button>
</div>
</body>
</html>`;
  }

  let executableCode = code;
  if (language === 'typescript') {
    try {
      executableCode = transform(code, { transforms: ['typescript'] }).code;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      executableCode = `console.error("TypeScript Error: " + ${JSON.stringify(msg)});`;
    }
  }

  const safeJs = escapeClosingScriptTag(executableCode);
  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
${bridge}
<style>
body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; color: #1a1a1a; line-height: 1.6; }
#app:empty { display: none; }
</style>
</head>
<body>
<div id="app"></div>
<script>
${safeJs}
</script>
</body>
</html>`;
}
