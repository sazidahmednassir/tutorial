import React from 'react';
import { useLocation } from 'react-router-dom';
import { TryItRunner } from '../components/TryItRunner';
import type { CodeLanguage, RuntimeKind } from '../types/content';

interface PlaygroundLocationState {
  code?: string;
  language?: CodeLanguage;
  runtime?: RuntimeKind;
}

const DEFAULT_PLAYGROUND_CODE = `// জাদুর শহর JS — Interactive Playground
const shohortarNaam = "জাদুর শহর JS";
const jatri = "তুমি";

function swagatam(naam) {
  return \`স্বাগতম \${naam}! \${shohortarNaam}-এ তোমার যাত্রা শুরু হলো।\`;
}

console.log(swagatam(jatri));

const shongkha = [1, 2, 3, 4, 5];
const digun = shongkha.map((n) => n * 2);
console.log("দ্বিগুণ সংখ্যা:", digun);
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
        <h1>▶ জাদুর শহর JS — Try it Yourself Playground</h1>
        <p className="playground-subtitle">
          যেকোনো JavaScript, HTML বা CSS কোড এখানে লিখে সরাসরি চালিয়ে দেখো।
        </p>
      </header>

      <TryItRunner
        standalone
        initialCode={initialCode}
        language={language}
        runtime={runtime}
      />
    </div>
  );
};
