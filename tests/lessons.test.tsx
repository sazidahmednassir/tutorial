import { fireEvent, render, screen } from '@testing-library/react';
import fs from 'node:fs';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BlockRenderer } from '../src/components/BlockRenderer';
import { LessonPreview } from '../src/components/LessonPreview';
import { PriceDemo } from '../src/components/PriceDemo';
import { Practice } from '../src/components/Practice';
import { examples } from '../src/lessons';
import { getAllChapters, VALID_COURSE_IDS, type ChapterData, type SearchEntry, type TocData } from '../src/types/content';

describe('Bengali lesson examples', () => {
  function readJsLesson(slug: string): ChapterData {
    return JSON.parse(fs.readFileSync(`public/data/courses/js/chapters/${slug}.json`, 'utf8'));
  }

  it('connects every numbered JS lesson to an existing example with a Bengali explanation', () => {
    const toc: TocData = JSON.parse(fs.readFileSync('public/data/courses/js/toc.json', 'utf8'));
    const lessons = getAllChapters(toc).filter(ch => ch.slug.startsWith('ch-'));
    expect(lessons).toHaveLength(46);
    for (const { slug } of lessons) {
      const { guide, blocks } = readJsLesson(slug);
      if (!guide) throw new Error(`Missing guide for ${slug}`);
      expect(blocks[guide.exampleIndex].type).toBe('code');
      expect(guide.steps).toHaveLength(2);
      for (const text of [guide.title, guide.introduction, guide.result, ...guide.steps, guide.question, guide.answer]) {
        expect(text, slug).toMatch(/[অ-হ]/);
        expect(text.split('`').length % 2).toBe(1);
      }
      const prose = blocks.filter(b => b.type !== 'code');
      expect(JSON.stringify(prose, (k, v) => k === 'id' ? undefined : v), slug)
        .not.toMatch(/বাক্স|ট্রাংক|চিরকুট|সিন্দুক|কেরানি|পিঠের ব্যাগ/);
    }
  });

  it('runs the original const example and lets the reader reveal the answer', () => {
    const { guide, blocks } = readJsLesson('ch-04');
    const onTryIt = vi.fn();
    const { container } = render(<BlockRenderer blocks={blocks} guide={guide} onTryIt={onTryIt} />);
    expect(container.querySelectorAll('.code-card')).toHaveLength(blocks.filter(b => b.type === 'code').length);
    expect(container.querySelectorAll('#explained-example .code-card')).toHaveLength(1);
    fireEvent.click(container.querySelector('#explained-example .try-it-btn')!);
    expect(onTryIt).toHaveBeenCalledWith(expect.objectContaining({ code: expect.stringContaining('product.dam = 490;') }));
    const answer = screen.getByText(guide!.answer);
    expect(answer).not.toBeVisible();
    fireEvent.click(screen.getByText('উত্তর মিলিয়ে নাও'));
    expect(answer).toBeVisible();
  });

  it('uses the same product example for const and references, keeping the original topic link', () => {
    const chapters = ['04', '05', '16'].map(number => {
      const chapter: ChapterData = JSON.parse(fs.readFileSync(
        `public/data/courses/js/chapters/ch-${number}.json`, 'utf8'
      ));
      const copy = JSON.stringify(chapter.blocks, (key, value) => key === 'id' ? undefined : value);
      expect(copy).not.toMatch(/ট্রাংক|ট্রাঙ্ক|বাক্স|চিরকুট|তালাবদ্ধ/);
      return chapter;
    });
    expect(chapters[0].blocks).toContainEqual(expect.objectContaining({
      type: 'heading', id: 'sec-5-তালা-লেবেলে-ভেতরের-জিনিসে-না', text: 'একই পণ্যের দাম বদলালে কী হয়?',
    }));
    expect(chapters[0].blocks).toContainEqual(expect.objectContaining({
      type: 'code', code: expect.stringContaining('product.dam = 490;'),
    }));
    expect(chapters[1].blocks).toContainEqual(expect.objectContaining({
      type: 'code', code: expect.stringContaining('const sameProduct = product;'),
    }));
  });

  it('keeps the shop lessons, previews, course maps and search results consistent after extraction', () => {
    const index: SearchEntry[] = JSON.parse(fs.readFileSync('public/data/search-index.json', 'utf8'));
    for (const id of ['js', 'git-github', 'git-cheat-sheet'] as const) {
      const base = `public/data/courses/${id}`;
      const toc: TocData = JSON.parse(fs.readFileSync(`${base}/toc.json`, 'utf8'));
      const entries = index.filter(entry => entry.courseId === id);
      const oldTheme = /জাদু|মন্ত্র|jadu|pasher-shohor|ঘড়িঘর/i;
      expect(JSON.stringify([toc, entries, examples[id]])).not.toMatch(oldTheme);
      for (const { slug, title } of getAllChapters(toc)) {
        const chapter: ChapterData = JSON.parse(fs.readFileSync(`${base}/chapters/${slug}.json`, 'utf8'));
        expect(chapter.title).toBe(title);
        // Heading IDs are also saved browser keys and must survive changes to visible copy.
        const copy = JSON.stringify(chapter.blocks, (key, value) => key === 'id' ? undefined : value);
        expect(copy, `${id}/${slug}`).not.toMatch(oldTheme);
        expect(entries.find(entry => entry.slug === slug)?.title).toBe(title);
      }
    }
  });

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

  it('shows when a new price reaches the file, index, local history and GitHub', () => {
    render(<Practice courseId="git-github" slug="ch-02" />);
    const stages = screen.getAllByRole('listitem');
    for (let step = 0; step <= 4; step++) {
      stages.forEach((item, index) => {
        expect(item).toHaveTextContent(index < step ? '৬০ টাকা' : '৫০ টাকা');
      });
      fireEvent.click(screen.getByRole('button'));
    }
    expect(screen.getAllByText('৫০ টাকা')).toHaveLength(4);
  });

  it('only stages selected files', () => {
    render(<Practice courseId="git-github" slug="ch-05" />);
    fireEvent.click(screen.getByLabelText('prices.txt'));
    expect(screen.getByRole('status')).toHaveTextContent('কোনো ফাইল নেই');
    fireEvent.click(screen.getByLabelText('address.txt'));
    expect(screen.getByRole('status')).toHaveTextContent('git add address.txt');
    expect(screen.getByRole('status')).not.toHaveTextContent('prices.txt');
  });
});
