import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { CodeLanguage, RuntimeKind } from '../types/content';
import { buildSandboxSrcDoc, type SandboxLogLevel } from '../utils/sandboxHtml';
import './TryItRunner.css';

export interface TryItRunnerProps {
  initialCode: string;
  language?: CodeLanguage;
  runtime?: RuntimeKind;
  onClose?: () => void;
  standalone?: boolean;
}

interface LogEntry {
  id: string;
  level: SandboxLogLevel;
  text: string;
}

type OutputTab = 'console' | 'dom';

let runSeq = 0;
function createRunId(): string {
  runSeq += 1;
  return `run-${Date.now()}-${runSeq}`;
}

function getDefaultTab(language: CodeLanguage, runtime: RuntimeKind): OutputTab {
  if (language === 'html' || language === 'css' || runtime === 'browser') {
    return 'dom';
  }
  return 'console';
}

function normalizeLevel(value: unknown): SandboxLogLevel {
  if (value === 'info' || value === 'warn' || value === 'error' || value === 'log') {
    return value;
  }
  return 'log';
}

/**
 * Interactive W3Schools-style "Try it Yourself" split-pane runner with
 * editable code area, Console Output log viewer, and sandboxed DOM Preview iframe.
 */
export const TryItRunner: React.FC<TryItRunnerProps> = ({
  initialCode,
  language = 'javascript',
  runtime = 'both',
  onClose,
  standalone = false,
}) => {
  const [code, setCode] = useState<string>(initialCode);
  const [activeTab, setActiveTab] = useState<OutputTab>(() => getDefaultTab(language, runtime));
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [runState, setRunState] = useState(() => {
    const runId = createRunId();
    return {
      runId,
      srcDoc: buildSandboxSrcDoc(initialCode, language, runId),
    };
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const isFirstMountRef = useRef<boolean>(true);
  const logSeqRef = useRef<number>(0);

  const executeCode = useCallback(
    (source: string) => {
      const nextId = createRunId();
      setLogs([]);
      setRunState({
        runId: nextId,
        srcDoc: buildSandboxSrcDoc(source, language, nextId),
      });
    },
    [language]
  );

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    setCode(initialCode);
    setActiveTab(getDefaultTab(language, runtime));
    executeCode(initialCode);
  }, [initialCode, language, runtime, executeCode]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type !== 'sandbox-log' || data.runId !== runState.runId) return;

      const text =
        typeof data.text === 'string'
          ? data.text
          : Array.isArray(data.args)
            ? data.args.map(String).join(' ')
            : '';

      logSeqRef.current += 1;
      const entry: LogEntry = {
        id: `${runState.runId}-${logSeqRef.current}`,
        level: normalizeLevel(data.level),
        text,
      };
      setLogs((prev) => [...prev, entry]);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [runState.runId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleRun = () => {
    executeCode(code);
  };

  const handleReset = () => {
    setCode(initialCode);
    executeCode(initialCode);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      executeCode(code);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart ?? 0;
      const end = target.selectionEnd ?? 0;
      const nextCode = `${code.slice(0, start)}  ${code.slice(end)}`;
      setCode(nextCode);

      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  const errorCount = logs.filter((entry) => entry.level === 'error').length;
  const rootClasses = [
    'tryit-runner',
    standalone ? 'tryit-runner--standalone' : '',
    onClose ? 'tryit-runner--modal' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClasses}>
      <div className="tryit-toolbar">
        <div className="tryit-toolbar-left">
          <span className="tryit-title">Try it Yourself</span>
          <span className="tryit-lang-badge">{language.toUpperCase()}</span>
        </div>

        <div className="tryit-toolbar-actions">
          <button
            type="button"
            className="tryit-btn tryit-btn-run"
            onClick={handleRun}
            title="কোড চালাও (Ctrl+Enter)"
          >
            ▶ চালাও (Run)
          </button>
          <button
            type="button"
            className="tryit-btn tryit-btn-secondary"
            onClick={handleReset}
            title="শুরুর কোডে ফিরে যাও"
          >
            ↺ রিসেট (Reset)
          </button>
          <button
            type="button"
            className="tryit-btn tryit-btn-secondary"
            onClick={handleCopy}
            title="কোড কপি করো"
          >
            {copied ? 'কপি হয়েছে ✓' : '📋 কপি (Copy)'}
          </button>
          {onClose && (
            <button
              type="button"
              className="tryit-btn tryit-btn-close"
              onClick={onClose}
              aria-label="Close"
              title="বন্ধ করো"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {language === 'typescript' && (
        <div className="tryit-runtime-notice" role="note">
          এখানে টাইপের ঘোষণা সরিয়ে কোড চলে। টাইপের ভুল খুঁজতে নিজের প্রজেক্টে <code>tsc --noEmit</code> চালাও।
        </div>
      )}

      {runtime === 'node' && (
        <div className="tryit-runtime-notice" role="note">
          নোট: এই উদাহরণটি Node.js পরিবেশের জন্য লেখা — ব্রাউজার স্যান্ডবক্সে Node-নির্দিষ্ট মডিউল
          (যেমন <code>fs</code>, <code>path</code>, <code>process</code>) নাও চলতে পারে।
        </div>
      )}

      <div className="tryit-panes">
        <div className="tryit-pane tryit-editor-pane">
          <div className="tryit-pane-header">
            <span>কোড এডিটর</span>
            <span className="tryit-shortcut-hint">Ctrl+Enter চালাতে</span>
          </div>
          <textarea
            ref={textareaRef}
            className="tryit-editor"
            aria-label="কোড এডিটর"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
          />
        </div>

        <div className="tryit-pane tryit-output-pane">
          <div className="tryit-tabs" role="tablist" aria-label="আউটপুট ভিউ">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'console'}
              className={`tryit-tab ${activeTab === 'console' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('console')}
            >
              Console Output
              {logs.length > 0 && (
                <span className={`tryit-tab-count ${errorCount > 0 ? 'has-error' : ''}`}>
                  {logs.length}
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'dom'}
              className={`tryit-tab ${activeTab === 'dom' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('dom')}
            >
              DOM Preview
            </button>
          </div>

          <div className="tryit-output-body">
            {activeTab === 'console' && (
              <div className="tryit-console" role="log" aria-live="polite">
                {logs.length === 0 ? (
                  <p className="tryit-console-empty">
                    কোনো কনসোল আউটপুট নেই — <code>console.log()</code> ব্যবহার করে দেখো বা DOM
                    Preview ট্যাবে যাও।
                  </p>
                ) : (
                  logs.map((entry) => (
                    <div
                      key={entry.id}
                      className={`tryit-log-line tryit-log-${entry.level}`}
                    >
                      <span className="tryit-log-level">{entry.level}</span>
                      <pre className="tryit-log-text">{entry.text}</pre>
                    </div>
                  ))
                )}
              </div>
            )}

            <iframe
              key={runState.runId}
              sandbox="allow-scripts"
              title="Try it Yourself Output"
              srcDoc={runState.srcDoc}
              className={
                activeTab === 'dom' ? 'tryit-iframe' : 'tryit-iframe tryit-iframe--hidden'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
