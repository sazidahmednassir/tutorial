import React from 'react';
import type { CalloutVariant, ContentBlock, ExampleGuide } from '../types/content';
import { CodeExampleCard, type TryItPayload } from './CodeExampleCard';

const SqlExercise = React.lazy(() => import('./SqlExercise'));

export interface BlockRendererProps {
  blocks: ContentBlock[];
  guide?: ExampleGuide;
  topicCheck?: (id: string) => React.ReactNode;
  onTryIt: (payload: TryItPayload) => void;
}

const CALLOUT_ICONS: Record<CalloutVariant, string> = {
  tip: '💡',
  trap: '⚠️',
  framework: '🧩',
  puzzle: '🧠',
};

/** Render the course authors’ emphasis and code without interpreting HTML. */
export function renderInlineText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{renderInlineText(part.slice(2, -2))}</strong>;
    }
    if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Renders structured chapter ContentBlock arrays into semantic HTML and
 * interactive CodeExampleCard instances.
 */
export const BlockRenderer: React.FC<BlockRendererProps> = ({ blocks, onTryIt, topicCheck, guide }) => {
  return (
    <div className="chapter-blocks" id="lesson-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            // The example card already labels the snippet.
            if (block.text === 'Example' && blocks[index + 1]?.type === 'code') return null;
            const Heading = block.level === 2 ? 'h2' : 'h3';
            const check = topicCheck?.(block.id);
            return (
              <Heading key={`${block.id}-${index}`} id={block.id}
                aria-label={check ? block.text.replaceAll('`', '') : undefined}
                className={`content-h${block.level}${check ? ' topic-heading' : ''}`}>
                {check}
                <span>{renderInlineText(block.text)}</span>
              </Heading>
            );
          }

          case 'paragraph':
            return (
              <p key={index} className="content-p">
                {renderInlineText(block.text)}
              </p>
            );

          case 'sql':
          case 'sql-quiz':
          case 'sql-answer':
            return (
              <React.Suspense key={index} fallback={<p role="status">SQL অনুশীলন খুলছে…</p>}>
                <SqlExercise block={block} />
              </React.Suspense>
            );

          case 'code': {
            const card = (
              <CodeExampleCard
                key={index}
                needsSetup={index === guide?.exampleIndex && !!guide.setup}
                code={block.code}
                language={block.language}
                runtime={block.runtime}
                onTryIt={onTryIt}
              />
            );
            if (index !== guide?.exampleIndex) return card;
            return (
              <section id="explained-example" className="explained-example" key={index}>
                <h3>{guide.title}</h3>
                {guide.setup && <p className="example-setup">{renderInlineText(guide.setup)}</p>}
                {card}
                <p className="example-result"><strong>ফলাফল</strong> {renderInlineText(guide.result)}</p>
                <h4>কোডটি কীভাবে কাজ করে?</h4>
                <ol>
                  {guide.steps.map(step => <li key={step}>{renderInlineText(step)}</li>)}
                </ol>
                <div id="example-question">
                  <h4>নিজে যাচাই করো</h4>
                  <p>{renderInlineText(guide.question)}</p>
                  <details>
                    <summary>উত্তর মিলিয়ে নাও</summary>
                    <p>{renderInlineText(guide.answer)}</p>
                  </details>
                </div>
              </section>
            );
          }

          case 'callout':
            return (
              <aside key={index} className={`callout callout-${block.variant}`}>
                <div className="callout-title">
                  <span className="callout-icon" aria-hidden="true">
                    {CALLOUT_ICONS[block.variant]}
                  </span>
                  <span>{renderInlineText(block.title)}</span>
                </div>
                <div className="callout-body">
                  {block.content.map((line, lineIdx) => (
                    <p key={lineIdx} className="callout-p">
                      {renderInlineText(line)}
                    </p>
                  ))}
                </div>
              </aside>
            );

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag key={index} className="content-list">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInlineText(item)}</li>
                ))}
              </ListTag>
            );
          }

          case 'table':
            return (
              <div key={index} className="table-wrap">
                <table className="content-table">
                  {block.headers.length > 0 && (
                    <thead>
                      <tr>
                        {block.headers.map((header, hIdx) => (
                          <th key={hIdx}>{renderInlineText(header)}</th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{renderInlineText(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
};
