import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { CodeExampleCard } from '../src/components/CodeExampleCard';
import { Sidebar } from '../src/components/Sidebar';
import { Navbar } from '../src/components/Navbar';
import { SubjectBar } from '../src/components/SubjectBar';
import { BlockRenderer } from '../src/components/BlockRenderer';
import type { ContentBlock, CourseMeta, SearchEntry, TocData } from '../src/types/content';

const sampleToc: TocData = {
  bookTitle: 'জাদুর শহর JS',
  subtitle: 'বাংলায় জাভাস্ক্রিপ্ট টিউটোরিয়াল',
  author: 'লেখক',
  totalChapters: 3,
  parts: [
    {
      id: 'part-1',
      number: 'পর্ব ১',
      title: 'ভিত্তি',
      summary: 'জাভাস্ক্রিপ্টের মূল ধারণা',
      chapters: [
        {
          id: 'ch-1',
          slug: 'variables',
          partId: 'part-1',
          label: 'অধ্যায় ১',
          title: 'ভেরিয়েবল ও ডেটা টাইপ',
          pageStart: 1,
          pageEnd: 10,
          codeCount: 4,
        },
        {
          id: 'ch-2',
          slug: 'functions',
          partId: 'part-1',
          label: 'ফাংশন',
          title: 'ফাংশন',
          pageStart: 11,
          pageEnd: 20,
          codeCount: 5,
        },
      ],
    },
    {
      id: 'part-2',
      number: 'পর্ব ২',
      title: 'ডম ও ব্রাউজার',
      summary: 'ব্রাউজার এপিআই',
      chapters: [
        {
          id: 'ch-3',
          slug: 'dom-intro',
          partId: 'part-2',
          label: 'অধ্যায় ৩',
          title: 'DOM পরিচিতি',
          pageStart: 21,
          pageEnd: 30,
          codeCount: 3,
        },
      ],
    },
  ],
};

const sampleSearchEntries: SearchEntry[] = [
  {
    courseId: 'js',
    courseShortLabel: 'JavaScript',
    slug: 'variables',
    partTitle: 'ভিত্তি',
    label: 'অধ্যায় ১',
    title: 'ভেরিয়েবল ও ডেটা টাইপ',
    headings: ['let ও const'],
    excerpt: 'জাভাস্ক্রিপ্টে ভেরিয়েবল ঘোষণা',
  },
  {
    courseId: 'js',
    courseShortLabel: 'JavaScript',
    slug: 'dom-intro',
    partTitle: 'ডম ও ব্রাউজার',
    label: 'অধ্যায় ৩',
    title: 'DOM পরিচিতি',
    headings: ['querySelector'],
    excerpt: 'ডকুমেন্ট অবজেক্ট মডেল',
  },
  {
    courseId: 'git-github',
    courseShortLabel: 'Git & GitHub',
    slug: 'ch-01',
    partTitle: 'পর্ব ১: শুরু',
    label: 'অধ্যায় ১',
    title: 'Git পরিচিতি ও কমিট',
    headings: ['git init'],
    excerpt: 'ভার্সন কন্ট্রোল সিস্টেম',
  },
  {
    courseId: 'algorithm',
    courseShortLabel: 'Algorithm',
    slug: 'ch-01',
    partTitle: 'পর্ব ১: ডাকঘর',
    label: 'অধ্যায় ১',
    title: 'বাইনারি সার্চ',
    headings: ['O(log n)'],
    excerpt: 'দ্রুত খোঁজার কৌশল',
  },
];

const sampleCourses: CourseMeta[] = [
  {
    id: 'js',
    shortLabel: 'JavaScript',
    title: 'জাদুর শহর JS',
    subtitle: 'JS কঠিন না',
    author: 'Ifte Samul Ohy',
    icon: '⚡',
    hasRunnableJs: true,
    totalChapters: 48,
    totalParts: 11,
  },
  {
    id: 'algorithm',
    shortLabel: 'Algorithm',
    title: 'ডাকঘরে Algorithm',
    subtitle: 'গল্পে গল্পে অ্যালগরিদম',
    author: 'Ifte Samul Ohy',
    icon: '📮',
    hasRunnableJs: false,
    totalChapters: 14,
    totalParts: 4,
  },
  {
    id: 'git-github',
    shortLabel: 'Git & GitHub',
    title: 'Git ও GitHub: আদি থেকে অন্ত',
    subtitle: 'বাংলায় Git ও GitHub',
    author: 'ইফতে সামউল ওহী',
    icon: '🌿',
    hasRunnableJs: false,
    totalChapters: 30,
    totalParts: 8,
  },
  {
    id: 'git-cheat-sheet',
    shortLabel: 'Git Cheat Sheet',
    title: 'Git ও GitHub চিট শিট',
    subtitle: 'প্রতিদিনের Git কমান্ড',
    author: 'ইফতে সামউল ওহী',
    icon: '📋',
    hasRunnableJs: false,
    totalChapters: 5,
    totalParts: 1,
  },
];

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="current-path">{location.pathname}</div>;
}

describe('CodeExampleCard', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders code, runtime badge, and triggers onTryIt callback with payload', () => {
    const onTryIt = vi.fn();
    render(
      <CodeExampleCard
        code={`const x = 42;\nconsole.log(x);`}
        language="javascript"
        runtime="both"
        onTryIt={onTryIt}
      />
    );

    expect(screen.getByText('উদাহরণ (Example)')).toBeInTheDocument();
    expect(screen.getByText('⚡ Both')).toBeInTheDocument();
    expect(screen.getByText(/console/)).toBeInTheDocument();

    const tryBtn = screen.getByRole('button', { name: /নিজে চালিয়ে দেখো/ });
    fireEvent.click(tryBtn);

    expect(onTryIt).toHaveBeenCalledTimes(1);
    expect(onTryIt).toHaveBeenCalledWith({
      code: `const x = 42;\nconsole.log(x);`,
      language: 'javascript',
      runtime: 'both',
    });
  });

  it('renders browser and node runtime badges and supports copy', async () => {
    const onTryIt = vi.fn();
    const { rerender } = render(
      <CodeExampleCard
        code="document.title = 'Hi';"
        language="javascript"
        runtime="browser"
        onTryIt={onTryIt}
      />
    );
    expect(screen.getByText('🌐 Browser')).toBeInTheDocument();

    rerender(
      <CodeExampleCard
        code="process.exit(0);"
        language="javascript"
        runtime="node"
        title="Node উদাহরণ"
        onTryIt={onTryIt}
      />
    );
    expect(screen.getByText('🟢 Node')).toBeInTheDocument();
    expect(screen.getByText('Node উদাহরণ')).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /কপি/ });
    fireEvent.click(copyBtn);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('process.exit(0);');
    expect(await screen.findByText('✓ কপি হয়েছে')).toBeInTheDocument();
  });

  it('highlights bash code, shows Terminal badge, keeps Copy, and hides Try it Yourself for terminal/bash/text blocks', () => {
    const onTryIt = vi.fn();
    const { container, rerender } = render(
      <CodeExampleCard
        code={`git init\ngit commit -m "first commit"`}
        language="bash"
        runtime="terminal"
        onTryIt={onTryIt}
      />
    );

    expect(screen.getByText('💻 Terminal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /কপি/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /নিজে চালিয়ে দেখো/ })).not.toBeInTheDocument();
    expect(container.querySelector('code.language-bash')).toBeInTheDocument();
    expect(container.querySelector('.token')).toBeInTheDocument();

    // Also hides Try it Yourself for plain text blocks
    rerender(
      <CodeExampleCard
        code="Algorithm pseudocode"
        language="text"
        runtime="both"
        onTryIt={onTryIt}
      />
    );
    expect(screen.queryByRole('button', { name: /নিজে চালিয়ে দেখো/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /কপি/ })).toBeInTheDocument();
  });

  it('highlights typescript code and renders Try it Yourself button calling onTryIt with language typescript', () => {
    const onTryIt = vi.fn();
    const tsCode = 'interface User {\n  name: string;\n}\nconst u: User = { name: "Dhaka" };';
    const { container } = render(
      <CodeExampleCard
        code={tsCode}
        language="typescript"
        runtime="both"
        onTryIt={onTryIt}
      />
    );

    expect(container.querySelector('code.language-typescript')).toBeInTheDocument();
    expect(container.querySelector('.token')).toBeInTheDocument();

    const tryBtn = screen.getByRole('button', { name: /নিজে চালিয়ে দেখো/ });
    expect(tryBtn).toBeInTheDocument();
    fireEvent.click(tryBtn);

    expect(onTryIt).toHaveBeenCalledTimes(1);
    expect(onTryIt).toHaveBeenCalledWith({
      code: tsCode,
      language: 'typescript',
      runtime: 'both',
    });
  });
});

describe('SubjectBar', () => {
  it('renders all 4 courses and Playground link, highlighting active course with aria-current', () => {
    render(
      <MemoryRouter>
        <SubjectBar courses={sampleCourses} activeCourseId="git-github" />
      </MemoryRouter>
    );

    const jsLink = screen.getByRole('link', { name: /JAVASCRIPT/i });
    const algoLink = screen.getByRole('link', { name: /ALGORITHM/i });
    const gitLink = screen.getByRole('link', { name: /GIT & GITHUB/i });
    const cheatLink = screen.getByRole('link', { name: /GIT CHEAT SHEET/i });
    const playgroundLink = screen.getByRole('link', { name: /PLAYGROUND/i });

    expect(jsLink).toHaveAttribute('href', '/course/js');
    expect(algoLink).toHaveAttribute('href', '/course/algorithm');
    expect(gitLink).toHaveAttribute('href', '/course/git-github');
    expect(cheatLink).toHaveAttribute('href', '/course/git-cheat-sheet');
    expect(playgroundLink).toHaveAttribute('href', '/try');

    expect(gitLink).toHaveAttribute('aria-current', 'page');
    expect(gitLink).toHaveClass('active');
    expect(jsLink).not.toHaveAttribute('aria-current');
    expect(playgroundLink).not.toHaveAttribute('aria-current');
  });

  it('highlights Playground when isPlayground is true', () => {
    render(
      <MemoryRouter>
        <SubjectBar courses={sampleCourses} activeCourseId={null} isPlayground={true} />
      </MemoryRouter>
    );

    const playgroundLink = screen.getByRole('link', { name: /PLAYGROUND/i });
    expect(playgroundLink).toHaveAttribute('aria-current', 'page');
    expect(playgroundLink).toHaveClass('active');
  });
});

describe('Sidebar', () => {
  it('renders parts and chapters, avoids duplicating label when label === title, highlights active, and marks completed', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <Sidebar
          toggleComplete={vi.fn()}
          toc={sampleToc}
          currentSlug="variables"
          isCompleted={(slug) => slug === 'variables'}
          open={true}
          onClose={onClose}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('জাদুর শহর JS')).toBeInTheDocument();
    expect(screen.getByText('পর্ব ১: ভিত্তি')).toBeInTheDocument();
    expect(screen.getByText('পর্ব ২: ডম ও ব্রাউজার')).toBeInTheDocument();

    const activeLink = screen.getByRole('link', { name: /অধ্যায় ১: ভেরিয়েবল ও ডেটা টাইপ/ });
    expect(activeLink).toHaveAttribute('href', '/course/js/variables');
    expect(activeLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('checkbox', { name: /ভেরিয়েবল ও ডেটা টাইপ/ })).toBeChecked();

    // label === title should render just 'ফাংশন', not 'ফাংশন: ফাংশন'
    const fnLink = screen.getByRole('link', { name: 'ফাংশন' });
    expect(fnLink).toHaveAttribute('href', '/course/js/functions');
    expect(screen.getByRole('checkbox', { name: /ফাংশন/ })).not.toBeChecked();

    fireEvent.click(fnLink);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('links to course-scoped URLs and renders custom courseTitle header', () => {
    render(
      <MemoryRouter>
        <Sidebar
          toggleComplete={vi.fn()}
          toc={sampleToc}
          courseId="git-github"
          courseTitle="Git ও GitHub"
          currentSlug="variables"
          isCompleted={() => false}
          open={true}
          onClose={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Git ও GitHub')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /অধ্যায় ১: ভেরিয়েবল ও ডেটা টাইপ/ });
    expect(link).toHaveAttribute('href', '/course/git-github/variables');
  });

  it('filters chapters by query', () => {
    render(
      <MemoryRouter>
        <Sidebar
          toggleComplete={vi.fn()}
          toc={sampleToc}
          currentSlug="variables"
          isCompleted={() => false}
          open={true}
          onClose={vi.fn()}
        />
      </MemoryRouter>
    );

    const filterInput = screen.getByPlaceholderText('অধ্যায় ফিল্টার করো...');
    fireEvent.change(filterInput, { target: { value: 'DOM' } });

    expect(screen.getByRole('link', { name: /DOM পরিচিতি/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /ভেরিয়েবল/ })).not.toBeInTheDocument();
    expect(screen.queryByText('পর্ব ১: ভিত্তি')).not.toBeInTheDocument();
  });
});

describe('Navbar', () => {
  it('renders brand, progress pill, playground link, and invokes sidebar and theme toggles', () => {
    const onToggleTheme = vi.fn();
    const onToggleSidebar = vi.fn();

    render(
      <MemoryRouter>
        <Navbar
          searchEntries={sampleSearchEntries}
          completedCount={2}
          totalChapters={10}
          theme="light"
          onToggleTheme={onToggleTheme}
          onToggleSidebar={onToggleSidebar}
          sidebarOpen={false}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /জাদুর শহর/ })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Playground/ })).toHaveAttribute('href', '/try');
    expect(screen.getByText('2/10 সম্পন্ন')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'মেনু টগল করো' }));
    expect(onToggleSidebar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'থিম পরিবর্তন করো' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('shows live search dropdown, navigates on Enter, and clears on Escape', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar
          searchEntries={sampleSearchEntries}
          completedCount={0}
          totalChapters={2}
          theme="dark"
          onToggleTheme={vi.fn()}
          onToggleSidebar={vi.fn()}
          sidebarOpen={false}
        />
        <LocationDisplay />
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText('অধ্যায় বা টপিক খুঁজো...');
    fireEvent.change(searchInput, { target: { value: 'DOM' } });

    const resultLink = screen.getByRole('link', { name: /DOM পরিচিতি/ });
    expect(resultLink).toHaveAttribute('href', '/course/js/dom-intro');
    expect(resultLink).toHaveTextContent('JavaScript');

    fireEvent.keyDown(searchInput, { key: 'Enter' });
    expect(screen.getByTestId('current-path')).toHaveTextContent('/course/js/dom-intro');

    // Cross-course search navigates to /course/${courseId}/${slug} and shows course badge
    fireEvent.change(searchInput, { target: { value: 'Git' } });
    const gitResult = screen.getByRole('link', { name: /Git পরিচিতি ও কমিট/ });
    expect(gitResult).toHaveAttribute('href', '/course/git-github/ch-01');
    expect(gitResult).toHaveTextContent('Git & GitHub');

    fireEvent.keyDown(searchInput, { key: 'Enter' });
    expect(screen.getByTestId('current-path')).toHaveTextContent('/course/git-github/ch-01');

    // Type again and press Escape to close/clear
    fireEvent.change(searchInput, { target: { value: 'ভেরিয়েবল' } });
    expect(screen.getByRole('link', { name: /ভেরিয়েবল ও ডেটা টাইপ/ })).toBeInTheDocument();
    fireEvent.keyDown(searchInput, { key: 'Escape' });
    expect(screen.queryByRole('link', { name: /ভেরিয়েবল ও ডেটা টাইপ/ })).not.toBeInTheDocument();
  });
});

describe('BlockRenderer', () => {
  it('renders all 6 ContentBlock types including inline code and callout variants', () => {
    const onTryIt = vi.fn();
    const blocks: ContentBlock[] = [
      { type: 'heading', id: 'sec-1', level: 2, text: 'প্রথম সেকশন' },
      { type: 'heading', id: 'sec-1-1', level: 3, text: 'উপ-সেকশন' },
      { type: 'paragraph', text: 'এখানে `const` এবং `let` ব্যবহার করা হয়।' },
      { type: 'code', code: 'let a = 1;', language: 'javascript', runtime: 'both' },
      { type: 'callout', variant: 'tip', title: 'টিপস', content: ['সবসময় `const` আগে ভাবো।'] },
      { type: 'callout', variant: 'trap', title: 'ফাঁদ', content: ['var এড়িয়ে চলো।'] },
      { type: 'callout', variant: 'framework', title: 'ফ্রেমওয়ার্ক', content: ['React-এ স্টেট।'] },
      { type: 'callout', variant: 'puzzle', title: 'ধাঁধা', content: ['আউটপুট কী হবে?'] },
      { type: 'list', ordered: false, items: ['আইটেম ১', 'আইটেম `২`'] },
      { type: 'list', ordered: true, items: ['ধাপ ১', 'ধাপ ২'] },
      {
        type: 'table',
        headers: ['কীওয়ার্ড', 'স্কোপ'],
        rows: [
          ['let', 'Block'],
          ['var', 'Function'],
        ],
      },
    ];

    const { container } = render(<BlockRenderer blocks={blocks} onTryIt={onTryIt} />);

    const h2 = screen.getByRole('heading', { level: 2, name: 'প্রথম সেকশন' });
    expect(h2).toHaveAttribute('id', 'sec-1');
    const h3 = screen.getByRole('heading', { level: 3, name: 'উপ-সেকশন' });
    expect(h3).toHaveAttribute('id', 'sec-1-1');

    // Inline code in paragraph
    const inlineCodes = container.querySelectorAll('p code.inline-code');
    expect(inlineCodes.length).toBeGreaterThanOrEqual(2);
    expect(inlineCodes[0].textContent).toBe('const');

    // Callouts
    expect(container.querySelector('.callout-tip')).toBeInTheDocument();
    expect(container.querySelector('.callout-trap')).toBeInTheDocument();
    expect(container.querySelector('.callout-framework')).toBeInTheDocument();
    expect(container.querySelector('.callout-puzzle')).toBeInTheDocument();

    // Lists
    expect(container.querySelector('ul')).toBeInTheDocument();
    expect(container.querySelector('ol')).toBeInTheDocument();

    // Table
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('কীওয়ার্ড')).toBeInTheDocument();
    expect(screen.getByText('Block')).toBeInTheDocument();

    // Code block Try It button
    fireEvent.click(screen.getByRole('button', { name: /নিজে চালিয়ে দেখো/ }));
    expect(onTryIt).toHaveBeenCalledWith({
      code: 'let a = 1;',
      language: 'javascript',
      runtime: 'both',
    });
  });
});
