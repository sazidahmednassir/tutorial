import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppContent } from '../src/App';
import { clearChapterCache } from '../src/hooks/useChapterData';
import type { ChapterData, SearchEntry, TocData } from '../src/types/content';

const mockToc: TocData = {
  bookTitle: 'জাদুর শহর JS',
  subtitle: 'JS কঠিন না, শুধু শহরটা চেনা হয়নি।',
  author: 'Ifte Samul Ohy',
  totalChapters: 2,
  parts: [
    {
      id: 'part-1',
      number: '১',
      title: 'শহরের দরজা',
      summary: 'JS কী, কোথায় চলে, প্রথম program',
      chapters: [
        {
          id: 'ch-01',
          slug: 'ch-01',
          partId: 'part-1',
          label: 'অধ্যায় ১',
          title: 'জাদুর শহরে স্বাগতম',
          pageStart: 7,
          pageEnd: 12,
          codeCount: 1,
        },
        {
          id: 'ch-02',
          slug: 'ch-02',
          partId: 'part-1',
          label: 'অধ্যায় ২',
          title: 'প্রথম মন্ত্র',
          pageStart: 13,
          pageEnd: 21,
          codeCount: 2,
        },
      ],
    },
  ],
};

const mockSearchIndex: SearchEntry[] = [
  {
    courseId: 'js',
    courseShortLabel: 'JavaScript',
    slug: 'ch-01',
    partTitle: 'পর্ব ১: শহরের দরজা',
    label: 'অধ্যায় ১',
    title: 'জাদুর শহরে স্বাগতম',
    headings: ['JavaScript কী?'],
    excerpt: 'জাদুর শহরে স্বাগতম।',
  },
  {
    courseId: 'js',
    courseShortLabel: 'JavaScript',
    slug: 'ch-02',
    partTitle: 'পর্ব ১: শহরের দরজা',
    label: 'অধ্যায় ২',
    title: 'প্রথম মন্ত্র',
    headings: ['console.log'],
    excerpt: 'তোমার প্রথম JavaScript কোড।',
  },
];

const mockChapter1: ChapterData = {
  id: 'ch-01',
  slug: 'ch-01',
  partId: 'part-1',
  partTitle: 'পর্ব ১: শহরের দরজা',
  label: 'অধ্যায় ১',
  title: 'জাদুর শহরে স্বাগতম',
  pageStart: 7,
  pageEnd: 12,
  codeCount: 1,
  prevSlug: null,
  nextSlug: 'ch-02',
  blocks: [
    { type: 'heading', id: 'js-ki', level: 2, text: 'JavaScript কী?' },
    { type: 'paragraph', text: 'জাভাস্ক্রিপ্ট হলো ওয়েবের প্রাণ।' },
    {
      type: 'code',
      code: 'console.log("স্বাগতম জাদুর শহরে!");',
      language: 'javascript',
      runtime: 'both',
    },
  ],
};

function createFetchMock() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.endsWith('/data/toc.json')) {
      return new Response(JSON.stringify(mockToc), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.endsWith('/data/search-index.json')) {
      return new Response(JSON.stringify(mockSearchIndex), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.endsWith('/data/courses/js/chapters/ch-01.json')) {
      return new Response(JSON.stringify(mockChapter1), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not Found', { status: 404 });
  });
}

describe('App integration', () => {
  beforeEach(() => {
    clearChapterCache();
    window.localStorage.clear();
    vi.stubGlobal('fetch', createFetchMock());
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders HomePage with book title and City Map parts', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { level: 1, name: /জাদুর শহর JS/ })).toBeInTheDocument();
    expect(screen.getByText(/JS কঠিন না, শুধু শহরটা চেনা হয়নি।/)).toBeInTheDocument();
    expect(screen.getByText(/Ifte Samul Ohy/)).toBeInTheDocument();
    expect(screen.getByText(/শহরের মানচিত্র/)).toBeInTheDocument();
    expect(screen.getByText(/JS কী, কোথায় চলে, প্রথম program/)).toBeInTheDocument();
  });

  it('navigates to /chapter/ch-01 when clicking a chapter and renders its title and code block', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent />
      </MemoryRouter>
    );

    const startLink = await screen.findByRole('link', { name: /শেখা শুরু করো/ });
    fireEvent.click(startLink);

    expect(await screen.findByRole('heading', { level: 1, name: /জাদুর শহরে স্বাগতম/ })).toBeInTheDocument();
    expect(screen.getByText(/জাভাস্ক্রিপ্ট হলো ওয়েবের প্রাণ।/)).toBeInTheDocument();
    expect(screen.getByText(/স্বাগতম জাদুর শহরে!/)).toBeInTheDocument();
  });

  it('opens TryItRunner modal when clicking "নিজে চালিয়ে দেখো" and dismisses it on close', async () => {
    render(
      <MemoryRouter initialEntries={['/chapter/ch-01']}>
        <AppContent />
      </MemoryRouter>
    );

    const tryItBtn = await screen.findByRole('button', { name: /নিজে চালিয়ে দেখো/ });
    fireEvent.click(tryItBtn);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'কোড এডিটর' })).toHaveValue(
      'console.log("স্বাগতম জাদুর শহরে!");'
    );

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('updates the navbar progress pill when toggling Mark Complete on a chapter', async () => {
    render(
      <MemoryRouter initialEntries={['/chapter/ch-01']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(await screen.findByText('0/2 সম্পন্ন')).toBeInTheDocument();

    const completeBtn = await screen.findByRole('button', { name: /সম্পন্ন হিসেবে চিহ্নিত করো/ });
    fireEvent.click(completeBtn);

    expect(screen.getByText('1/2 সম্পন্ন')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /সম্পন্ন ✓/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /সম্পন্ন ✓/ }));
    expect(screen.getByText('0/2 সম্পন্ন')).toBeInTheDocument();
  });
});
