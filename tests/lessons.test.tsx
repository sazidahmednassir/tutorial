import { fireEvent, render, screen } from '@testing-library/react';
import fs from 'node:fs';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LessonPreview } from '../src/components/LessonPreview';
import { PriceDemo } from '../src/components/PriceDemo';
import { Practice } from '../src/components/Practice';
import { examples } from '../src/lessons';
import { getAllChapters, VALID_COURSE_IDS, type TocData } from '../src/types/content';

describe('Bengali lesson examples', () => {
  it.each(VALID_COURSE_IDS)('covers every chapter in %s with an individual example', id => {
    const toc: TocData = JSON.parse(fs.readFileSync(`public/data/courses/${id}/toc.json`, 'utf8'));
    const chapters = getAllChapters(toc);
    expect(Object.keys(examples[id]).sort()).toEqual(chapters.map(ch => ch.slug).sort());
    const questions = new Set<string>();

    for (const { slug } of chapters) {
      const example = examples[id][slug];
      const [question, , , , explanation] = example;
      expect(example.every(text => text.trim().length > 0)).toBe(true);
      expect(example.every(text => text.split('`').length % 2 === 1)).toBe(true);
      expect(question).toMatch(/[অ-হ].*\?$/);
      expect(explanation).toMatch(/[অ-হ]/);
      questions.add(question);
    }
    expect(questions.size).toBe(chapters.length);
  });

  it('lets the reader predict the result, reveal the reason and retry', () => {
    const example = examples.js['ch-04'];
    render(<LessonPreview example={example} />);
    const button = screen.getByRole('button', { name: 'উত্তর দেখো' });
    expect(screen.queryByText(example[3])).not.toBeInTheDocument();
    expect(screen.getByText(example[4])).not.toBeVisible();
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(example[3])).toBeVisible();
    expect(screen.getByText(example[4])).toBeVisible();
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(example[3])).not.toBeInTheDocument();
  });

  it('uses the selected quantity in both the price illustration and the playground code', () => {
    function Code() {
      return <pre>{useLocation().state.code}</pre>;
    }
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<PriceDemo />} />
          <Route path="/try" element={<Code />} />
        </Routes>
      </MemoryRouter>
    );
    const less = screen.getByRole('button', { name: 'একটি খাতা কমাও' });
    const more = screen.getByRole('button', { name: 'একটি খাতা বাড়াও' });
    fireEvent.click(less);
    expect(less).toBeDisabled();
    for (let i = 0; i < 4; i++) fireEvent.click(more);
    expect(more).toBeDisabled();
    expect(screen.getByText('২৫০ টাকা')).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: /হিসাবের কোড চালাও/ }));
    expect(screen.getByText(/const count = 5/)).toBeVisible();
  });
});

describe('interactive chapter practice', () => {
  it('narrows the range until the selected number is found', () => {
    render(<Practice courseId="algorithm" slug="ch-04" />);
    fireEvent.click(screen.getByRole('button', { name: 'পরের ধাপ' }));
    expect(screen.getByText(/পেয়ে গেছ/)).toHaveTextContent('৪ নম্বর ঘরে');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'পরের ধাপ' }));
    fireEvent.click(screen.getByRole('button', { name: 'পরের ধাপ' }));
    expect(screen.getByText(/পেয়ে গেছ/)).toHaveTextContent('২ নম্বর ঘরে');
  });

  it('adds and removes a bit weight from the live sum', () => {
    render(<Practice courseId="networking" slug="ch-04" />);
    const bit = screen.getByRole('button', { name: '128 এর ঘর' });
    fireEvent.click(bit);
    expect(screen.getByRole('status')).toHaveTextContent('128 + 8 + 2 = 138');
    fireEvent.click(bit);
    expect(screen.getByRole('status')).toHaveTextContent('8 + 2 = 10');
  });

  it('only stages selected files', () => {
    render(<Practice courseId="git-github" slug="ch-05" />);
    fireEvent.click(screen.getByLabelText('a.txt'));
    expect(screen.getByRole('status')).toHaveTextContent('কোনো ফাইল নেই');
    fireEvent.click(screen.getByLabelText('b.txt'));
    expect(screen.getByRole('status')).toHaveTextContent('git add b.txt');
    expect(screen.getByRole('status')).not.toHaveTextContent('a.txt');
  });
});
