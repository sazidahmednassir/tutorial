import React, { useEffect, useMemo, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-bash';
import type { CodeLanguage, RuntimeKind } from '../types/content';

export interface TryItPayload {
  code: string;
  language: CodeLanguage;
  runtime: RuntimeKind;
}

export interface CodeExampleCardProps {
  code: string;
  language: CodeLanguage;
  runtime: RuntimeKind;
  title?: string;
  needsSetup?: boolean;
  onTryIt: (payload: TryItPayload) => void;
}

const RUNTIME_BADGES: Record<RuntimeKind, { label: string; className: string }> = {
  browser: { label: '🌐 Browser', className: 'runtime-browser' },
  node: { label: '🟢 Node', className: 'runtime-node' },
  both: { label: '⚡ Both', className: 'runtime-both' },
  terminal: { label: '💻 Terminal', className: 'runtime-terminal runtime-badge--terminal' },
};

const RUNNABLE_LANGUAGES: ReadonlySet<CodeLanguage> = new Set([
  'javascript',
  'typescript',
  'html',
  'css',
]);

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getPrismLanguage(language: CodeLanguage): string {
  if (language === 'html') return 'markup';
  if (language === 'css') return 'css';
  if (language === 'javascript') return 'javascript';
  if (language === 'typescript') return 'typescript';
  if (language === 'bash') return 'bash';
  return 'text';
}

/**
 * Classic W3Schools-style example card with Prism syntax highlighting,
 * runtime indicator badge, Copy button, and "Try it Yourself" action button.
 */
export const CodeExampleCard: React.FC<CodeExampleCardProps> = ({
  code,
  language,
  runtime,
  title = 'উদাহরণ (Example)',
  needsSetup,
  onTryIt,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const prismLang = getPrismLanguage(language);
  const highlightedHtml = useMemo(() => {
    const grammar = prismLang !== 'text' ? Prism.languages[prismLang] : undefined;
    if (!grammar) {
      return escapeHtml(code);
    }
    return Prism.highlight(code, grammar, prismLang);
  }, [code, prismLang]);

  const isTerminal = runtime === 'terminal' || language === 'bash';
  const badge = language === 'text'
    ? { label: 'নমুনা', className: 'runtime-text' }
    : isTerminal && language === 'typescript'
      ? { label: 'TypeScript · প্রজেক্টে চালাও', className: 'runtime-terminal' }
      : isTerminal ? RUNTIME_BADGES.terminal : RUNTIME_BADGES[runtime];
  const isRunnable = runtime !== 'terminal' && RUNNABLE_LANGUAGES.has(language);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="code-card">
      <div className="code-card-header">
        <h4 className="code-card-title">{title}</h4>
        <div className="code-card-actions">
          <span className={`runtime-badge ${badge.className}`}>{badge.label}</span>
          <button
            type="button"
            className="copy-btn"
            onClick={handleCopy}
          >
            {copied ? '✓ কপি হয়েছে' : '📋 কপি (Copy)'}
          </button>
        </div>
      </div>

      <div className="code-card-body">
        <pre className={`code-pre language-${prismLang}`}>
          <code
            className={`language-${prismLang}`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        </pre>
      </div>

      {isRunnable && (
        <div className="code-card-footer">
          <button
            type="button"
            className="w3-btn try-it-btn"
            onClick={() => onTryIt({ code, language, runtime })}
          >
            {needsSetup ? 'কোডটি এডিটরে দেখো »' : 'নিজে চালিয়ে দেখো (Try it Yourself) »'}
          </button>
        </div>
      )}
    </section>
  );
};
