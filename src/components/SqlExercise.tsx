import { useEffect, useRef, useState } from 'react';
import type { SqlBlock, SqlQuestion, SqlResult } from '../types/content';
import tables from '../sql/tables.json';
import './SqlExercise.css';

const bn = new Intl.NumberFormat('bn-BD').format;

function Results({ results }: { results: SqlResult[] }) {
  if (!results.length) return <p>নির্দেশ চলেছে। ফল দেখতে একই ঘরে শেষে SELECT যোগ করে আবার চালাও।</p>;

  return results.map(({ columns, rows }, index) => (
    <div className="table-wrap" key={index}>
      <table className="content-table">
        <caption>
          {results.length > 1 && `ফল ${bn(index + 1)} · `}
          {rows.length ? `${bn(rows.length)}টি সারি` : 'কোনো সারি মেলেনি'}
        </caption>
        <thead>
          <tr>{columns.map((column, col) => <th scope="col" key={col}>{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((value, col) => (
                <td key={col}>{value === null ? <em>NULL</em> : value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ));
}

function SampleTables() {
  const [selected, setSelected] = useState(tables[0]);
  return (
    <details className="sql-tables">
      <summary>দোকানের তিনটি টেবিল দেখো</summary>
      <div className="sql-actions">
        {tables.map(table => (
          <button key={table.name} className="copy-btn" type="button"
            aria-pressed={table === selected} onClick={() => setSelected(table)}>
            {table.name}
          </button>
        ))}
      </div>
      <Results results={[selected]} />
    </details>
  );
}

type Reply = { results: SqlResult[]; error?: never } | { error: string; results?: never };

function errorHint(message: string) {
  if (message.includes('no such column')) return 'কলামের বানান দেখো। লেখা খুঁজতে একক উদ্ধৃতি ব্যবহার করো।';
  if (message.includes('no such table')) return 'ওপরে টেবিলের তালিকা খুলে নামটি মিলিয়ে নাও।';
  if (message.includes('UNIQUE constraint')) return 'এই মানটি আগে থেকেই আছে। অন্য একটি মান দাও।';
  if (message.includes('FOREIGN KEY constraint')) return 'যে সারির সঙ্গে সম্পর্ক তৈরি করছ, তার id মিলিয়ে দেখো।';
  if (message.includes('CHECK constraint')) return 'মানটি টেবিলের CHECK শর্ত পূরণ করছে কি না দেখো।';
  if (message.includes('syntax error')) return 'কমা, বন্ধনী আর SQL শব্দের ক্রম মিলিয়ে দেখো।';
  return 'কুয়েরিটি পরীক্ষা করো।';
}

function SqlEditor({ query, parameter, exampleResults }: Extract<SqlBlock, { type: 'sql' }>) {
  const [code, setCode] = useState(query);
  const [city, setCity] = useState(parameter);
  const [reply, setReply] = useState<Reply>();
  const [running, setRunning] = useState(false);
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);

  function reset() {
    cancel.current();
    setRunning(false);
    setCode(query);
    setCity(parameter);
    setReply(undefined);
  }

  function run() {
    if (running) return;
    setReply(undefined);
    setRunning(true);
    const worker = new Worker(new URL('../sql/worker.ts', import.meta.url), { type: 'module' });
    function finish(response: Reply) {
      cancel.current();
      setRunning(false);
      setReply(response);
    }
    const timer = window.setTimeout(() => finish({
      error: 'অনেক সময় লাগছে। কুয়েরি ছোট করে আবার চেষ্টা করো।',
    }), 10000);
    cancel.current = () => {
      worker.terminate();
      window.clearTimeout(timer);
    };
    worker.onmessage = (event: MessageEvent<Reply>) => finish(event.data);
    worker.onerror = () => finish({ error: 'SQLite চালু করা যায়নি। পাতা আবার খুলে চেষ্টা করো।' });
    worker.postMessage({ query: code, parameter: city });
  }

  const example = !running && !reply && query === code && parameter === city;
  return (
    <section className="sql-editor" aria-label="SQL অনুশীলন">
      <SampleTables />
      <label className="sql-label">
        <span>SQL লিখে দেখো</span>
        <textarea
          value={code} rows={Math.min(14, Math.max(4, code.split('\n').length + 1))}
          disabled={running} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          onChange={event => { setCode(event.target.value); setReply(undefined); }}
          onKeyDown={event => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
              event.preventDefault();
              run();
            }
          }}
        />
      </label>
      {city !== undefined && (
        <label className="sql-label">
          শহরের নাম (:city)
          <input value={city} disabled={running}
            onChange={event => { setCity(event.target.value); setReply(undefined); }} />
        </label>
      )}
      <div className="sql-actions">
        <button className="w3-btn" type="button" onClick={run} disabled={running || !code.trim()}>
          {running ? 'চলছে…' : '▶ SQL চালাও'}
        </button>
        <button className="w3-btn-outline" type="button" onClick={reset}>মূল উদাহরণে ফিরো</button>
      </div>
      <p className="sql-note">প্রতিবার চালালে একই নমুনা তথ্য দিয়ে শুরু হবে। একসঙ্গে একাধিক নির্দেশ লিখলে মাঝে সেমিকোলন দাও।</p>
      {reply?.error && <p role="alert">{errorHint(reply.error)} <code>{reply.error}</code></p>}
      <div aria-live="polite" aria-busy={running}>
        {example && <><strong>নমুনা ফল</strong><Results results={exampleResults} /></>}
        {reply?.results && <><strong>তোমার ফল</strong><Results results={reply.results} /></>}
      </div>
    </section>
  );
}

function QuizQuestion({ item }: { item: SqlQuestion }) {
  const [choice, setChoice] = useState<number>();
  return (
    <fieldset className="sql-question">
      <legend>{item.question}</legend>
      {item.choices.map((option, index) => (
        <label key={option}>
          <input type="radio" name={item.question} checked={choice === index}
            onChange={() => setChoice(index)} />
          <code>{option}</code>
        </label>
      ))}
      <div aria-live="polite">
        {choice !== undefined && (
          <p><strong>{choice === item.correct ? 'ঠিক বলেছ।' : 'আবার চেষ্টা করো।'}</strong> {item.why}</p>
        )}
      </div>
    </fieldset>
  );
}

export default function SqlExercise({ block }: { block: SqlBlock }) {
  if (block.type === 'sql-quiz') {
    return block.questions.map(item => <QuizQuestion key={item.question} item={item} />);
  }
  if (block.type === 'sql') return <SqlEditor {...block} />;
  return (
    <div className="sql-answer">
      <a href="#practice">উপরে গিয়ে চেষ্টা করো ↑</a>
      <details>
        <summary>সমাধান ও ফল মিলিয়ে দেখো</summary>
        <pre><code>{block.solution}</code></pre>
        <Results results={block.solutionResults} />
      </details>
    </div>
  );
}
