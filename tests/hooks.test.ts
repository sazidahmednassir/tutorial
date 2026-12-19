import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTheme } from '../src/hooks/useTheme';
import {
  useProgress,
  makeProgressKey,
  parseProgressKey,
} from '../src/hooks/useProgress';
import { useSearch } from '../src/hooks/useSearch';
import { useChapterData, clearChapterCache } from '../src/hooks/useChapterData';
import { useCourseToc, clearCourseTocCache } from '../src/hooks/useCourseToc';
import type { ChapterData, SearchEntry, TocData } from '../src/types/content';

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light and toggles to dark while persisting to localStorage', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('jadur-shohor-theme-v1')).toBe('dark');
  });

  it('hydrates stored dark theme from localStorage', () => {
    localStorage.setItem('jadur-shohor-theme-v1', 'dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('falls back safely when localStorage throws', () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');

    getSpy.mockRestore();
    setSpy.mockRestore();
  });
});

describe('useProgress', () => {
  beforeEach(() => localStorage.clear());

  it('restores partial topics, completes the last one, then reopens only the unchecked topic', () => {
    const ids = ['practice', 'explanation', 'exercise'];
    const first = renderHook(() => useProgress());
    act(() => first.result.current.toggleTopic('sql', 'ch-01', 'practice', ids));
    first.unmount();

    const { result } = renderHook(() => useProgress());
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual(['practice']);
    expect(result.current.getCheckedTopics('js', 'ch-01')).toEqual([]);
    expect(result.current.getCourseCompletedCount('sql')).toBe(0);
    act(() => {
      result.current.toggleTopic('sql', 'ch-01', 'explanation', ids);
      result.current.toggleTopic('sql', 'ch-01', 'exercise', ids);
    });
    expect(result.current.isCompleted('sql', 'ch-01')).toBe(true);
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual([]);
    act(() => result.current.toggleTopic('sql', 'ch-01', 'explanation', ids));
    expect(result.current.isCompleted('sql', 'ch-01')).toBe(false);
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual(['practice', 'exercise']);
    act(() => result.current.toggleComplete('sql', 'ch-01'));
    expect(result.current.isCompleted('sql', 'ch-01')).toBe(true);
    act(() => result.current.toggleComplete('sql', 'ch-01'));
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual([]);
    expect(result.current.isCompleted('sql', 'ch-01')).toBe(false);
  });

  it('reflects progress edits and site data clearing from another tab', () => {
    const { result } = renderHook(() => useProgress());
    const key = 'jadur-shohor-progress-v1';
    localStorage.setItem(key, JSON.stringify({
      checkedTopics: { 'sql/ch-01': ['practice', null, 'practice'] },
      completedSlugs: ['ch-01'],
    }));
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key })); });
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual(['practice']);
    expect(result.current.isCompleted('js', 'ch-01')).toBe(true);
    localStorage.clear();
    act(() => { window.dispatchEvent(new StorageEvent('storage')); });
    expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual([]);
    expect(result.current.completedSlugs).toEqual([]);
  });

  it('keeps ticks in memory and reports a storage failure until saving succeeds', () => {
    const { result } = renderHook(() => useProgress());
    const setter = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('storage blocked');
    });
    try {
      act(() => result.current.toggleTopic('sql', 'ch-01', 'one', ['one', 'two']));
      expect(result.current.saveFailed).toBe(true);
      expect(result.current.getCheckedTopics('sql', 'ch-01')).toEqual(['one']);
      act(() => result.current.markVisited('sql', 'ch-01'));
      expect(result.current.saveFailed).toBe(false);
      expect(localStorage.getItem('jadur-shohor-progress-v1')).toContain('"sql/ch-01":["one"]');
    } finally {
      setter.mockRestore();
    }
  });

  it('builds and parses composite progress keys with js fallback for legacy slugs', () => {
    expect(makeProgressKey('js', 'ch-01')).toBe('js/ch-01');
    expect(makeProgressKey('algorithm', 'ch-03')).toBe('algorithm/ch-03');
    expect(parseProgressKey('algorithm/ch-03')).toEqual({
      courseId: 'algorithm',
      slug: 'ch-03',
    });
    expect(parseProgressKey('ch-01')).toEqual({
      courseId: 'js',
      slug: 'ch-01',
    });
  });

  it('migrates legacy unqualified localStorage slugs to js/<slug>', () => {
    localStorage.setItem(
      'jadur-shohor-progress-v1',
      JSON.stringify({
        completedSlugs: ['ch-01', 'algorithm/ch-02', 'ch-01'],
        lastVisitedSlug: 'ch-05',
      })
    );

    const { result } = renderHook(() => useProgress());
    expect(result.current.completedSlugs).toEqual(['js/ch-01', 'algorithm/ch-02']);
    expect(result.current.lastVisitedSlug).toBe('js/ch-05');
    expect(result.current.lastVisited).toEqual({ courseId: 'js', slug: 'ch-05' });
    expect(result.current.isCompleted('js', 'ch-01')).toBe(true);
    expect(result.current.isCompleted('ch-01')).toBe(true);
    expect(result.current.isCompleted('algorithm', 'ch-02')).toBe(true);
  });

  it('tracks multi-course progress, course counts, lastVisited, and legacy 1-arg calls', () => {
    const { result } = renderHook(() => useProgress());
    expect(result.current.lastVisited).toBeNull();

    act(() => result.current.toggleComplete('js', 'ch-01'));
    act(() => result.current.toggleComplete('algorithm', 'ch-01'));
    act(() => result.current.toggleComplete('algorithm', 'ch-02'));
    expect(result.current.isCompleted('js', 'ch-01')).toBe(true);
    expect(result.current.isCompleted('ch-01')).toBe(true);
    expect(result.current.isCompleted('algorithm', 'ch-01')).toBe(true);
    expect(result.current.completedSlugs).toEqual([
      'js/ch-01',
      'algorithm/ch-01',
      'algorithm/ch-02',
    ]);
    expect(result.current.getCourseCompletedCount('js')).toBe(1);
    expect(result.current.getCourseCompletedCount('algorithm')).toBe(2);
    expect(result.current.getCourseCompletedCount('git-github')).toBe(0);

    act(() => result.current.markVisited('git-github', 'ch-04'));
    expect(result.current.lastVisitedSlug).toBe('git-github/ch-04');
    expect(result.current.lastVisited).toEqual({ courseId: 'git-github', slug: 'ch-04' });

    act(() => result.current.markVisited('ch-02'));
    expect(result.current.lastVisitedSlug).toBe('js/ch-02');
    expect(result.current.lastVisited).toEqual({ courseId: 'js', slug: 'ch-02' });

    act(() => result.current.toggleComplete('ch-01'));
    expect(result.current.isCompleted('js', 'ch-01')).toBe(false);
    expect(result.current.getCourseCompletedCount('js')).toBe(0);

    const stored = JSON.parse(localStorage.getItem('jadur-shohor-progress-v1') ?? '{}');
    expect(stored).toEqual({
      completedSlugs: ['algorithm/ch-01', 'algorithm/ch-02'],
      lastVisitedSlug: 'js/ch-02',
    });
  });

  it('recovers gracefully from corrupted or unavailable localStorage', () => {
    localStorage.setItem('jadur-shohor-progress-v1', '{bad json');
    const { result } = renderHook(() => useProgress());
    expect(result.current.completedSlugs).toEqual([]);
    expect(result.current.lastVisitedSlug).toBeNull();
    expect(result.current.lastVisited).toBeNull();
  });
});

describe('useSearch', () => {
  const entries: SearchEntry[] = [
    {
      courseId: 'js',
      courseShortLabel: 'JavaScript',
      slug: 'ch-01',
      partTitle: 'পর্ব ১',
      label: 'অধ্যায় ১',
      title: 'দোকানের প্রথম হিসাব',
      headings: ['JS কী'],
      excerpt: 'JavaScript শুরু',
    },
    {
      courseId: 'js',
      courseShortLabel: 'JavaScript',
      slug: 'ch-15',
      partTitle: 'পর্ব ৪',
      label: 'অধ্যায় ১৫',
      title: 'ক্লোজার (Closure)',
      headings: ['Lexical Scope'],
      excerpt: 'closure memory',
    },
    {
      courseId: 'git-cheat-sheet',
      courseShortLabel: 'Git Cheat Sheet',
      slug: 'branching',
      partTitle: 'কমান্ড',
      label: 'সেকশন ১',
      title: 'ব্রাঞ্চিং',
      headings: ['git switch'],
      excerpt: 'দৈনন্দিন শাখা',
    },
  ];

  it('matches Bengali, English, and courseShortLabel queries case-insensitively', () => {
    const { result } = renderHook(() => useSearch(entries));
    expect(result.current.results).toEqual([]);

    act(() => result.current.setQuery('closure'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-15']);

    act(() => result.current.setQuery('দোকানের প্রথম'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-01']);

    act(() => result.current.setQuery('LEXICAL'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-15']);

    act(() => result.current.setQuery('পর্ব ১'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-01']);

    act(() => result.current.setQuery('cheat sheet'));
    expect(result.current.results.map((r) => `${r.courseId}/${r.slug}`)).toEqual([
      'git-cheat-sheet/branching',
    ]);

    act(() => result.current.setQuery('   '));
    expect(result.current.results).toEqual([]);
  });
});

describe('useCourseToc', () => {
  const sampleToc: TocData = {
    bookTitle: 'সহজ ভাষায় অ্যালগরিদম',
    subtitle: 'অ্যালগরিদম পরিচিতি',
    author: 'Ifte Samul Ohy',
    totalChapters: 1,
    parts: [
      {
        id: 'part-1',
        number: '১',
        title: 'শুরু',
        summary: 'বেসিক',
        chapters: [
          {
            id: 'ch-01',
            slug: 'ch-01',
            partId: 'part-1',
            label: 'অধ্যায় ১',
            title: 'অ্যালগরিদম কী',
            pageStart: 1,
            pageEnd: 5,
            codeCount: 1,
          },
        ],
      },
    ],
  };

  beforeEach(() => {
    clearCourseTocCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches course TOC and serves subsequent requests from cache', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleToc,
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result, unmount } = renderHook(() => useCourseToc('algorithm'));
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.toc).toEqual(sampleToc);
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/data/courses/algorithm/toc.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    unmount();

    const { result: cachedResult } = renderHook(() => useCourseToc('algorithm'));
    expect(cachedResult.current.loading).toBe(false);
    expect(cachedResult.current.toc).toEqual(sampleToc);
    expect(cachedResult.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('exposes error on fetch failure and recovers on retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => sampleToc });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCourseToc('algorithm'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.toc).toBeNull();
    expect(result.current.error).toBeTruthy();

    act(() => result.current.retry());
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.toc).toEqual(sampleToc);
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('handles undefined courseId without fetching', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useCourseToc(undefined));
    expect(result.current.loading).toBe(false);
    expect(result.current.toc).toBeNull();
    expect(result.current.error).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('useChapterData', () => {
  const sampleChapter: ChapterData = {
    id: 'ch-01',
    slug: 'ch-01',
    partId: 'part-1',
    partTitle: 'পর্ব ১',
    label: 'অধ্যায় ১',
    title: 'দোকানের প্রথম হিসাব',
    pageStart: 1,
    pageEnd: 5,
    codeCount: 1,
    prevSlug: null,
    nextSlug: 'ch-02',
    blocks: [{ type: 'paragraph', text: 'শুরু করি' }],
  };

  beforeEach(() => {
    clearChapterCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches chapter data for a course and serves subsequent requests from cache', async () => {
    const algoChapter: ChapterData = {
      ...sampleChapter,
      title: 'অ্যালগরিদম অধ্যায় ১',
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => sampleChapter,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => algoChapter,
      });
    vi.stubGlobal('fetch', fetchMock);

    const { result, unmount } = renderHook(() => useChapterData('js', 'ch-01'));
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toEqual(sampleChapter);
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/data/courses/js/chapters/ch-01.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    unmount();

    // Second hook mount with same courseId + slug should hit the in-memory cache
    const { result: cachedResult } = renderHook(() => useChapterData('js', 'ch-01'));
    expect(cachedResult.current.loading).toBe(false);
    expect(cachedResult.current.chapter).toEqual(sampleChapter);
    expect(cachedResult.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Same slug under a different courseId uses a separate cache key and URL
    const { result: algoResult } = renderHook(() => useChapterData('algorithm', 'ch-01'));
    expect(algoResult.current.loading).toBe(true);
    await waitFor(() => expect(algoResult.current.loading).toBe(false));
    expect(algoResult.current.chapter).toEqual(algoChapter);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/data/courses/algorithm/chapters/ch-01.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it('exposes error on fetch failure and recovers on retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => sampleChapter,
      });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useChapterData('js', 'ch-01'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toBeNull();
    expect(result.current.error).toBeTruthy();

    act(() => result.current.retry());
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toEqual(sampleChapter);
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('handles undefined courseId or slug without fetching', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { result: missingSlug } = renderHook(() => useChapterData('js', undefined));
    expect(missingSlug.current.loading).toBe(false);
    expect(missingSlug.current.chapter).toBeNull();
    expect(missingSlug.current.error).toBeNull();

    const { result: missingCourse } = renderHook(() => useChapterData(undefined, 'ch-01'));
    expect(missingCourse.current.loading).toBe(false);
    expect(missingCourse.current.chapter).toBeNull();
    expect(missingCourse.current.error).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ignores stale responses when slug changes mid-flight', async () => {
    const ch2: ChapterData = { ...sampleChapter, id: 'ch-02', slug: 'ch-02', title: 'অধ্যায় ২' };
    let resolveFirst!: (value: { ok: boolean; json: () => Promise<ChapterData> }) => void;

    const fetchMock = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ch2,
      });
    vi.stubGlobal('fetch', fetchMock);

    const { result, rerender } = renderHook(
      ({ slug }) => useChapterData('js', slug),
      {
        initialProps: { slug: 'ch-01' as string | undefined },
      }
    );

    rerender({ slug: 'ch-02' });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toEqual(ch2);

    // Resolving the earlier request must not overwrite ch-02 or populate cache for aborted ch-01
    await act(async () => {
      resolveFirst({ ok: true, json: async () => sampleChapter });
    });
    expect(result.current.chapter).toEqual(ch2);
  });
});
