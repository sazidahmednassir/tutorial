import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { buildSandboxSrcDoc } from '../src/utils/sandboxHtml';
import { TryItRunner } from '../src/components/TryItRunner';

describe('buildSandboxSrcDoc', () => {
  it('escapes closing script tags (case-insensitively) and injects console/error forwarding bridge', () => {
    const html = buildSandboxSrcDoc(
      'console.log("</script>"); console.log("</SCRIPT>");',
      'javascript',
      'run-1'
    );
    expect(html).not.toContain('console.log("</script>");');
    expect(html).not.toContain('console.log("</SCRIPT>");');
    expect(html).toContain('console.log("<\\/script>");');
    expect(html).toContain('console.log("<\\/script>");');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-1');
    expect(html).toContain('<div id="app"></div>');
    expect(html).toContain('window.onerror');
    expect(html).toContain('window.onunhandledrejection');
  });

  it('renders raw HTML snippets directly with bridge script injected', () => {
    const html = buildSandboxSrcDoc(
      '<button id="btn">Click</button><script>console.log(1)</script>',
      'html',
      'run-2'
    );
    expect(html).toContain('<button id="btn">Click</button>');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-2');
  });

  it('injects bridge script inside <head> when full HTML document is provided', () => {
    const doc = '<!DOCTYPE html><html><head><title>Test</title></head><body><p>Hi</p></body></html>';
    const html = buildSandboxSrcDoc(doc, 'html', 'run-html-doc');
    const bridgeIdx = html.indexOf('window.parent.postMessage');
    const titleIdx = html.indexOf('<title>Test</title>');
    expect(bridgeIdx).toBeGreaterThan(-1);
    expect(bridgeIdx).toBeLessThan(titleIdx);
  });

  it('wraps CSS inside <style> with a preview container and bridge script', () => {
    const html = buildSandboxSrcDoc('.demo-box { color: red; }', 'css', 'run-css-1');
    expect(html).toContain('<style>');
    expect(html).toContain('.demo-box { color: red; }');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-css-1');
  });

  it('handles circular references safely in the injected serializer script', () => {
    const html = buildSandboxSrcDoc('const a = {}; a.self = a; console.log(a);', 'javascript', 'run-circ');
    expect(html).toContain('WeakSet');
    expect(html).toContain('[Circular]');
  });

  it('transpiles valid TypeScript code by stripping types into executable JS inside srcDoc', () => {
    const tsCode = 'interface User { name: string }\nconst u: User = { name: "Dhaka" };\nconsole.log(u.name);';
    const html = buildSandboxSrcDoc(tsCode, 'typescript', 'run-ts-1');
    expect(html).not.toContain('interface User');
    expect(html).not.toContain(': User');
    expect(html).toContain('const u = { name: "Dhaka" };');
    expect(html).toContain('console.log(u.name);');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-ts-1');
  });

  it('emits a safe console.error in srcDoc when TypeScript syntax is invalid instead of throwing', () => {
    const badTs = 'const broken: string = ;';
    const html = buildSandboxSrcDoc(badTs, 'typescript', 'run-ts-err');
    expect(html).toContain('console.error("TypeScript Error: " +');
    expect(html).toContain('window.parent.postMessage');
    expect(html).toContain('run-ts-err');
  });
});

describe('TryItRunner', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders code editor, auto-runs on mount, and defaults to Console Output for JS', () => {
    render(
      React.createElement(TryItRunner, {
        initialCode: 'console.log("হ্যালো");',
        language: 'javascript',
        runtime: 'both',
      })
    );

    const editor = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(editor.value).toBe('console.log("হ্যালো");');

    const consoleTab = screen.getByRole('tab', { name: /Console Output/i });
    const domTab = screen.getByRole('tab', { name: /DOM Preview/i });
    expect(consoleTab).toHaveAttribute('aria-selected', 'true');
    expect(domTab).toHaveAttribute('aria-selected', 'false');

    const iframe = screen.getByTitle('Try it Yourself Output') as HTMLIFrameElement;
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    expect(iframe.getAttribute('srcdoc') || iframe.srcdoc).toContain('console.log("হ্যালো");');
  });

  it('auto-selects DOM Preview for html language or browser runtime', () => {
    const { unmount } = render(
      React.createElement(TryItRunner, {
        initialCode: '<h1>Hi</h1>',
        language: 'html',
        runtime: 'browser',
      })
    );
    expect(screen.getByRole('tab', { name: /DOM Preview/i })).toHaveAttribute('aria-selected', 'true');
    unmount();

    render(
      React.createElement(TryItRunner, {
        initialCode: 'document.body.textContent = "ok";',
        language: 'javascript',
        runtime: 'browser',
      })
    );
    expect(screen.getByRole('tab', { name: /DOM Preview/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('shows Node runtime notice banner only when runtime is node', () => {
    const { rerender } = render(
      React.createElement(TryItRunner, {
        initialCode: 'console.log(process.version);',
        language: 'javascript',
        runtime: 'node',
      })
    );
    expect(screen.getByRole('note')).toHaveTextContent(/Node\.js/i);

    rerender(
      React.createElement(TryItRunner, {
        initialCode: 'console.log(1);',
        language: 'javascript',
        runtime: 'both',
      })
    );
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('receives sandbox-log messages matching the active runId and ignores stale runIds', () => {
    render(
      React.createElement(TryItRunner, {
        initialCode: 'console.log("test");',
        language: 'javascript',
      })
    );

    const iframe = screen.getByTitle('Try it Yourself Output');
    const srcDoc = iframe.getAttribute('srcdoc') ?? '';
    const match = srcDoc.match(/var RUN_ID = "(run-[^"]+)";/);
    expect(match).not.toBeNull();
    const activeRunId = match![1];

    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sandbox-log',
            runId: 'stale-run-id',
            level: 'log',
            text: 'should be ignored',
          },
        })
      );
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sandbox-log',
            runId: activeRunId,
            level: 'log',
            text: 'সঠিক আউটপুট',
          },
        })
      );
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sandbox-log',
            runId: activeRunId,
            level: 'error',
            text: 'ReferenceError: x is not defined',
          },
        })
      );
    });

    expect(screen.queryByText('should be ignored')).not.toBeInTheDocument();
    expect(screen.getByText('সঠিক আউটপুট')).toBeInTheDocument();
    expect(screen.getByText('ReferenceError: x is not defined')).toBeInTheDocument();
  });

  it('runs edited code on Run click or Ctrl+Enter, resets on Reset click, and handles Tab indentation', () => {
    render(
      React.createElement(TryItRunner, {
        initialCode: 'console.log(1);',
        language: 'javascript',
      })
    );

    const editor = screen.getByRole('textbox') as HTMLTextAreaElement;
    const iframeBefore = screen.getByTitle('Try it Yourself Output').getAttribute('srcdoc') ?? '';

    fireEvent.change(editor, { target: { value: 'console.log(2);' } });
    fireEvent.click(screen.getByRole('button', { name: /চালাও/i }));

    const iframeAfter = screen.getByTitle('Try it Yourself Output').getAttribute('srcdoc') ?? '';
    expect(iframeAfter).toContain('console.log(2);');
    expect(iframeAfter).not.toBe(iframeBefore);

    // Ctrl+Enter shortcut triggers run
    fireEvent.change(editor, { target: { value: 'console.log(3);' } });
    fireEvent.keyDown(editor, { key: 'Enter', ctrlKey: true });
    expect(screen.getByTitle('Try it Yourself Output').getAttribute('srcdoc')).toContain('console.log(3);');

    // Tab inserts 2 spaces
    editor.setSelectionRange(0, 0);
    fireEvent.keyDown(editor, { key: 'Tab' });
    expect(editor.value.startsWith('  ')).toBe(true);

    // Reset restores initialCode
    fireEvent.click(screen.getByRole('button', { name: /রিসেট/i }));
    expect(editor.value).toBe('console.log(1);');
    expect(screen.getByTitle('Try it Yourself Output').getAttribute('srcdoc')).toContain('console.log(1);');
  });

  it('copies code with feedback and supports onClose in modal mode', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onClose = vi.fn();

    render(
      React.createElement(TryItRunner, {
        initialCode: 'console.log("copy me");',
        language: 'javascript',
        onClose,
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /কপি/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('console.log("copy me");');
      expect(screen.getByRole('button', { name: /কপি হয়েছে/i })).toBeInTheDocument();
    });

    const closeBtn = screen.getByRole('button', { name: /Close|বন্ধ/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
