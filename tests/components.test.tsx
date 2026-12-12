import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { CodeExampleCard } from '../src/components/CodeExampleCard';
import { Sidebar } from '../src/components/Sidebar';
import { Navbar } from '../src/components/Navbar';
import { BlockRenderer } from '../src/components/BlockRenderer';
import type { ContentBlock, SearchEntry, TocData } from '../src/types/content';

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
});

describe('Sidebar', () => {
  it('renders parts and chapters, avoids duplicating label when label === title, highlights active, and marks completed', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <Sidebar
          toc={sampleToc}
          currentSlug="variables"
          isCompleted={(slug) => slug === 'variables'}
          open={true}
          onClose={onClose}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('পর্ব ১: ভিত্তি')).toBeInTheDocument();
    expect(screen.getByText('পর্ব ২: ডম ও ব্রাউজার')).toBeInTheDocument();

    const activeLink = screen.getByRole('link', { name: /অধ্যায় ১: ভেরিয়েবল ও ডেটা টাইপ/ });
    expect(activeLink).toHaveAttribute('href', '/chapter/variables');
    expect(activeLink).toHaveAttribute('aria-current', 'page');
    expect(activeLink).toHaveTextContent('✓');

    // label === title should render just 'ফাংশন', not 'ফাংশন: ফাংশন'
    const fnLink = screen.getByRole('link', { name: 'ফাংশন' });
    expect(fnLink).toHaveAttribute('href', '/chapter/functions');
    expect(fnLink).not.toHaveTextContent('✓');

    fireEvent.click(fnLink);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('filters chapters by query', () => {
    render(
      <MemoryRouter>
        <Sidebar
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
    expect(resultLink).toHaveAttribute('href', '/chapter/dom-intro');

    fireEvent.keyDown(searchInput, { key: 'Enter' });
    expect(screen.getByTestId('current-path')).toHaveTextContent('/chapter/dom-intro');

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
