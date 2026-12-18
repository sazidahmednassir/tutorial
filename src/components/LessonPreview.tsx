import { useId, useState } from 'react';
import type { LessonExample } from '../lessons/types';
import { renderInlineText } from './BlockRenderer';

export function LessonPreview({ example }: { example: LessonExample }) {
  const [question, start, action, result, explanation] = example;
  const [revealed, setRevealed] = useState(false);
  const id = useId();

  return (
    <section id="lesson-preview" className="lesson-preview" aria-labelledby={id}>
      <span className="lesson-kicker">একটু ভেবে দেখো</span>
      <h2 id={id}>{question}</h2>
      <ol className="lesson-flow">
        <li>
          <span>১ · শুরু</span>
          <div>{renderInlineText(start)}</div>
        </li>
        <li>
          <span>২ · এবার</span>
          <div>{renderInlineText(action)}</div>
        </li>
        <li className="lesson-result">
          <span>৩ · ফলাফল</span>
          <button
            type="button"
            aria-expanded={revealed}
            aria-controls={id + '-answer'}
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? 'উত্তর লুকাও' : 'উত্তর দেখো'}
          </button>
          <div aria-live="polite">{revealed && renderInlineText(result)}</div>
        </li>
      </ol>
      <p id={id + '-answer'} hidden={!revealed}>{renderInlineText(explanation)}</p>
    </section>
  );
}
