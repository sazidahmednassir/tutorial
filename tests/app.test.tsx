import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppContent } from '../src/App';
import { clearChapterCache } from '../src/hooks/useChapterData';
import { clearCourseTocCache } from '../src/hooks/useCourseToc';
import type {
  ChapterData,
  CoursesManifest,
  SearchEntry,
  TocData,
} from '../src/types/content';

const mockCoursesManifest: CoursesManifest = {
  courses: [
    {
      id: 'js',
      shortLabel: 'JavaScript',
      title: 'সহজ JavaScript',
      subtitle: 'খাতার দাম থেকে শুরু করে নিজের ওয়েব অ্যাপ বানাও।',
      author: 'Ifte Samul Ohy',
      icon: '⚡',
      hasRunnableJs: true,
      totalChapters: 2,
      totalParts: 1,
    },
    {
      id: 'algorithm',
      shortLabel: 'Algorithm',
      title: 'ডাকঘরে Algorithm',
      subtitle: 'গল্পে গল্পে ডেটা স্ট্রাকচার ও অ্যালগরিদম',
      author: 'Ifte Samul Ohy',
      icon: '📮',
      hasRunnableJs: false,
      totalChapters: 2,
      totalParts: 1,
    },
    {
      id: 'git-github',
      shortLabel: 'Git & GitHub',
      title: 'সহজ Git ও GitHub',
      subtitle: 'প্রথম commit থেকে team-এ কাজ পর্যন্ত',
      author: 'ইফতে সামউল ওহী',
      icon: '🌿',
      hasRunnableJs: false,
      totalChapters: 2,
      totalParts: 1,
    },
    {
      id: 'git-cheat-sheet',
      shortLabel: 'Git Cheat Sheet',
      title: 'Git ও GitHub চিট শিট',
      subtitle: 'প্রতিদিনের Git ও GitHub command এক জায়গায়',
      author: 'ইফতে সামউল ওহী',
      icon: '📋',
      hasRunnableJs: false,
      totalChapters: 1,
      totalParts: 1,
    },
  ],
};

const mockJsToc: TocData = {
  bookTitle: 'সহজ JavaScript',
  subtitle: 'খাতার দাম থেকে শুরু করে নিজের ওয়েব অ্যাপ বানাও।',
  author: 'Ifte Samul Ohy',
  totalChapters: 2,
  parts: [
    {
      id: 'part-1',
      number: '১',
      title: 'প্রথম প্রোগ্রাম',
      summary: 'JS কী, কোথায় চলে, প্রথম program',
      chapters: [
        {
          id: 'ch-01',
          slug: 'ch-01',
          partId: 'part-1',
          label: 'অধ্যায় ১',
          title: 'দোকানের প্রথম হিসাব',
          pageStart: 7,
          pageEnd: 12,
          codeCount: 1,
        },
        {
          id: 'ch-02',
          slug: 'ch-02',
          partId: 'part-1',
          label: 'অধ্যায় ২',
          title: 'প্রথম কোড চালাও',
          pageStart: 13,
          pageEnd: 21,
          codeCount: 2,
        },
      ],
    },
  ],
};

const mockGitToc: TocData = {
  bookTitle: 'সহজ Git ও GitHub',
  subtitle: 'প্রথম commit থেকে team-এ কাজ পর্যন্ত',
  author: 'ইফতে সামউল ওহী',
  totalChapters: 2,
  parts: [
    {
      id: 'part-1',
      number: '১',
      title: 'Git-এর হাতেখড়ি',
      summary: 'Version control ও প্রথম repository',
      chapters: [
        {
          id: 'ch-01',
          slug: 'ch-01',
          partId: 'part-1',
          label: 'অধ্যায় ১',
          title: 'Git কী এবং কেন?',
          pageStart: 1,
          pageEnd: 8,
          codeCount: 1,
        },
        {
          id: 'ch-02',
          slug: 'ch-02',
          partId: 'part-1',
          label: 'অধ্যায় ২',
          title: 'প্রথম Commit',
          pageStart: 9,
          pageEnd: 16,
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
    partTitle: 'পর্ব ১: প্রথম প্রোগ্রাম',
    label: 'অধ্যায় ১',
    title: 'দোকানের প্রথম হিসাব',
    headings: ['JavaScript কী?'],
    excerpt: 'দোকানের প্রথম হিসাব।',
  },
  {
    courseId: 'git-github',
    courseShortLabel: 'Git & GitHub',
    slug: 'ch-01',
    partTitle: 'পর্ব ১: Git-এর হাতেখড়ি',
    label: 'অধ্যায় ১',
    title: 'Git কী এবং কেন?',
    headings: ['Version Control'],
    excerpt: 'Git হলো একটি distributed version control system।',
  },
];

const mockJsChapter1: ChapterData = {
  id: 'ch-01',
  slug: 'ch-01',
  partId: 'part-1',
  partTitle: 'পর্ব ১: প্রথম প্রোগ্রাম',
  label: 'অধ্যায় ১',
  title: 'দোকানের প্রথম হিসাব',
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
      code: 'console.log("দোকানে স্বাগতম!");',
      language: 'javascript',
      runtime: 'both',
    },
  ],
};

const mockGitChapter1: ChapterData = {
  id: 'ch-01',
  slug: 'ch-01',
  partId: 'part-1',
  partTitle: 'পর্ব ১: Git-এর হাতেখড়ি',
  label: 'অধ্যায় ১',
  title: 'Git কী এবং কেন?',
  pageStart: 1,
  pageEnd: 8,
  codeCount: 1,
  prevSlug: null,
  nextSlug: 'ch-02',
  blocks: [
    { type: 'heading', id: 'git-ki', level: 2, text: 'Version Control কী?' },
    { type: 'paragraph', text: 'Git হলো একটি distributed version control system।' },
    {
      type: 'code',
      code: 'git init',
      language: 'bash',
      runtime: 'terminal',
    },
  ],
};

function createFetchMock() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.endsWith('/data/courses.json')) {
      return new Response(JSON.stringify(mockCoursesManifest), {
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

    if (url.endsWith('/data/courses/js/toc.json')) {
      return new Response(JSON.stringify(mockJsToc), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.endsWith('/data/courses/js/chapters/ch-01.json')) {
      return new Response(JSON.stringify(mockJsChapter1), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.endsWith('/data/courses/git-github/toc.json')) {
      return new Response(JSON.stringify(mockGitToc), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.endsWith('/data/courses/git-github/chapters/ch-01.json')) {
      return new Response(JSON.stringify(mockGitChapter1), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not Found', { status: 404 });
  });
}

describe('App multi-course integration', () => {
  beforeEach(() => {
    clearChapterCache();
    clearCourseTocCache();
    window.localStorage.clear();
    vi.stubGlobal('fetch', createFetchMock());
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders HomePage with all 4 course cards', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /বাংলায় প্রোগ্রামিং টিউটোরিয়াল/ })
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: /সহজ JavaScript/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /ডাকঘরে Algorithm/ })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /সহজ Git ও GitHub/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /Git ও GitHub চিট শিট/ })
    ).toBeInTheDocument();
  });

  it('navigates to /course/git-github CoursePage when clicking a course in SubjectBar', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent />
      </MemoryRouter>
    );

    const gitTab = await screen.findByRole('link', { name: /GIT & GITHUB/i });
    fireEvent.click(gitTab);

    expect(
      await screen.findByRole('heading', { level: 1, name: /সহজ Git ও GitHub/ })
    ).toBeInTheDocument();
    expect(await screen.findByText(/Version control ও প্রথম repository/)).toBeInTheDocument();
    expect(gitTab).toHaveAttribute('aria-current', 'page');
  });

  it('lets readers toggle the same topic from its heading and checklist without leaving the lesson', async () => {
    render(<MemoryRouter initialEntries={['/course/js/ch-01']}><AppContent /></MemoryRouter>);
    const topic = await screen.findByRole('checkbox', { name: 'JavaScript কী? সম্পন্ন' });
    fireEvent.click(topic);
    expect(topic).toBeChecked();
    expect(screen.getByRole('heading', { name: 'JavaScript কী?' })).toBeInTheDocument();
    expect(screen.getByText('1/7 সম্পন্ন')).toBeInTheDocument();
    fireEvent.click(screen.getByText('অধ্যায়ের চেকলিস্ট'));
    const checklist = screen.getByRole('checkbox', { name: 'চেকলিস্টে JavaScript কী? সম্পন্ন' });
    expect(checklist).toBeChecked();
    expect(screen.getByRole('link', { name: 'JavaScript কী?' })).toHaveAttribute('href', '#js-ki');
    fireEvent.click(checklist);
    expect(topic).not.toBeChecked();
    expect(screen.getByText('0/7 সম্পন্ন')).toBeInTheDocument();
  });

  it('keeps course and sidebar checkboxes in sync without opening a chapter', async () => {
    render(<MemoryRouter initialEntries={['/course/js']}><AppContent /></MemoryRouter>);
    const first = await screen.findByRole('checkbox', { name: /^অধ্যায় ১: দোকানের প্রথম হিসাব সম্পন্ন/ });
    const menu = screen.getByRole('checkbox', { name: /^মেনুতে অধ্যায় ১: দোকানের প্রথম হিসাব সম্পন্ন/ });
    fireEvent.click(first);
    expect(menu).toBeChecked();
    fireEvent.click(screen.getByRole('checkbox', { name: /^অধ্যায় ২: প্রথম কোড চালাও সম্পন্ন/ }));
    expect(screen.getByText('✓ কোর্স সম্পন্ন')).toBeInTheDocument();
    fireEvent.click(menu);
    expect(first).not.toBeChecked();
    expect(screen.queryByText('✓ কোর্স সম্পন্ন')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /সহজ JavaScript/ })).toBeInTheDocument();
  });

  it('renders /course/js/ch-01, updates progress pill on Mark Complete, and opens/closes Try-it modal', async () => {
    render(
      <MemoryRouter initialEntries={['/course/js/ch-01']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /দোকানের প্রথম হিসাব/ })
    ).toBeInTheDocument();
    expect(screen.getByText(/জাভাস্ক্রিপ্ট হলো ওয়েবের প্রাণ।/)).toBeInTheDocument();

    // Total chapters across 4 courses = 2 + 2 + 2 + 1 = 7
    expect(await screen.findByText('0/7 সম্পন্ন')).toBeInTheDocument();

    const completeBtn = screen.getByRole('button', { name: /সম্পন্ন হিসেবে চিহ্নিত করো/ });
    fireEvent.click(completeBtn);

    expect(screen.getByText('1/7 সম্পন্ন')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /সম্পন্ন ✓/ })).toBeInTheDocument();

    const tryItBtn = screen.getByRole('button', { name: /নিজে চালিয়ে দেখো/ });
    fireEvent.click(tryItBtn);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(await screen.findByRole('textbox', { name: 'কোড এডিটর' })).toHaveValue(
      'console.log("দোকানে স্বাগতম!");'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('redirects legacy /chapter/ch-01 cleanly to /course/js/ch-01', async () => {
    render(
      <MemoryRouter initialEntries={['/chapter/ch-01']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /দোকানের প্রথম হিসাব/ })
    ).toBeInTheDocument();
    expect(screen.getByText(/জাভাস্ক্রিপ্ট হলো ওয়েবের প্রাণ।/)).toBeInTheDocument();
  });

  it('renders PlaygroundPage at /try and 404 on unknown route', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/try']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /JavaScript Playground/ })
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <AppContent />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: /৪০৪ — পেজটি পাওয়া যায়নি/ })
    ).toBeInTheDocument();
  });

  it('collapses and expands the desktop sidebar when clicking the hamburger button', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppContent />
      </MemoryRouter>
    );

    const sidebar = await screen.findByLabelText('অধ্যায় তালিকা');
    const toggleBtn = screen.getByRole('button', { name: 'মেনু টগল করো' });

    expect(sidebar).not.toHaveClass('sidebar-collapsed');
    fireEvent.click(toggleBtn);
    expect(sidebar).toHaveClass('sidebar-collapsed');
    fireEvent.click(toggleBtn);
    expect(sidebar).not.toHaveClass('sidebar-collapsed');
  });
});
