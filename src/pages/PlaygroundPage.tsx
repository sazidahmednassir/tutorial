import React from 'react';
import { useLocation } from 'react-router-dom';
import { CodeRunner } from '../components/CodeRunner';
import type { CodeLanguage, RuntimeKind } from '../types/content';

interface PlaygroundLocationState {
  code?: string;
  language?: CodeLanguage;
  runtime?: RuntimeKind;
}

const DEFAULT_PLAYGROUND_CODE = `// খাতার দাম বা সংখ্যা বদলে আবার চালাও।
const price = 50;
const count = 2;
const total = price * count;

console.log("মোট দাম", total, "টাকা");
`;

/**
 * Standalone Try it Yourself playground page pre-loaded with a Bengali JS
 * starter example or code passed via React Router location state.
 */
export const PlaygroundPage: React.FC = () => {
  const location = useLocation();
  const state = (location.state ?? null) as PlaygroundLocationState | null;

  const initialCode =
    typeof state?.code === 'string' && state.code.length > 0
      ? state.code
      : DEFAULT_PLAYGROUND_CODE;
  const language: CodeLanguage = state?.language ?? 'javascript';
  const runtime: RuntimeKind = state?.runtime ?? 'both';

  return (
    <div className="playground-container">
      <header className="playground-header">
        <h1>▶ JavaScript Playground — নিজে কোড চালাও</h1>
        <p className="playground-subtitle">
          যেকোনো JavaScript, HTML বা CSS কোড এখানে লিখে সরাসরি চালিয়ে দেখো।
        </p>
      </header>

      <CodeRunner
        standalone
        initialCode={initialCode}
        language={language}
        runtime={runtime}
      />
    </div>
  );
};
