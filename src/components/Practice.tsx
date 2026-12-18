import { useState } from 'react';
import type { CourseId } from '../types/content';

const bn = new Intl.NumberFormat('bn-BD').format;
const numbers = [2, 4, 6, 8, 10];
const initialRange = { low: 0, high: numbers.length - 1 };

function BinarySearch() {
  const [target, setTarget] = useState(8);
  const [{ low, high }, setRange] = useState(initialRange);
  const mid = Math.floor((low + high) / 2);
  const value = numbers[mid];
  const found = value === target;
  const smaller = value < target;

  return (
    <section className="practice">
      <h3>অর্ধেক বাদ দিয়ে খুঁজে দেখো</h3>
      <label>
        কোন সংখ্যাটি খুঁজবে?{' '}
        <select value={target} onChange={event => {
          setTarget(Number(event.target.value));
          setRange(initialRange);
        }}>
          {numbers.map(n => <option key={n} value={n}>{bn(n)}</option>)}
        </select>
      </label>
      <ol className="search-numbers">
        {numbers.map((n, i) => (
          <li key={n} aria-current={i === mid ? 'step' : undefined}>
            {i < low || i > high ? <del>{bn(n)}</del> : bn(n)}
          </li>
        ))}
      </ol>
      <p aria-live="polite">
        {found
          ? `মাঝের সংখ্যা ${bn(value)}। পেয়ে গেছ! বাঁ দিক থেকে এটি ${bn(mid + 1)} নম্বর ঘরে।`
          : `মাঝের ${bn(value)}, যা ${bn(target)}-এর চেয়ে ${smaller ? 'ছোট' : 'বড়'}। এবার মাঝেরটি বাদ দিয়ে ${smaller ? 'ডান' : 'বাঁ'} দিকে খোঁজো।`}
      </p>
      <button type="button" className="w3-btn" onClick={() => setRange(
        found ? initialRange : smaller ? { low: mid + 1, high } : { low, high: mid - 1 }
      )}>
        {found ? 'আবার শুরু করো' : 'পরের ধাপ'}
      </button>
    </section>
  );
}

const weights = [128, 64, 32, 16, 8, 4, 2, 1];

function BinaryNumber() {
  const [value, setValue] = useState(10);
  const active = weights.filter(weight => value & weight);

  return (
    <section className="practice">
      <h3>একটি বিট বদলে দেখো</h3>
      <p>ওপরের সংখ্যা ঘরের মান। নিচে ১ থাকলেই সেই ঘরের মান যোগ হয়।</p>
      <div className="bit-row">
        {weights.map(weight => {
          const on = Boolean(value & weight);
          return (
            <label key={weight}>
              {weight}
              <button type="button" aria-label={`${weight} এর ঘর`} aria-pressed={on}
                onClick={() => setValue(value ^ weight)}>
                {on ? 1 : 0}
              </button>
            </label>
          );
        })}
      </div>
      <output>{active.join(' + ') || '0'} = <strong>{value}</strong></output>
    </section>
  );
}

const files = ['a.txt', 'b.txt'];

function Staging() {
  const [staged, setStaged] = useState(['a.txt']);

  return (
    <section className="practice">
      <h3>পরের কমিটে কী রাখবে?</h3>
      <p>দুটি ফাইলেই বদল আছে। টিক দিয়ে বেছে নাও। এখানে শুধু বাছাইয়ের অনুশীলন করছ।</p>
      <div className="staging-demo">
        <fieldset>
          <legend>বদলানো ফাইল</legend>
          {files.map(file => (
            <label key={file}>
              <input type="checkbox" checked={staged.includes(file)}
                onChange={event => setStaged(event.target.checked
                  ? [...staged, file]
                  : staged.filter(name => name !== file))} />
              {file}
            </label>
          ))}
        </fieldset>
        <output>
          <strong>স্টেজে আছে</strong>
          {staged.length ? staged.join(', ') : 'কোনো ফাইল নেই'}
          {staged.length > 0 && <code>git add {staged.join(' ')}</code>}
        </output>
      </div>
    </section>
  );
}

export function Practice({ courseId, slug }: { courseId: CourseId; slug: string }) {
  if (courseId === 'algorithm' && slug === 'ch-04') return <BinarySearch />;
  if (courseId === 'networking' && slug === 'ch-04') return <BinaryNumber />;
  if (courseId === 'git-github' && slug === 'ch-05') return <Staging />;
  return null;
}
