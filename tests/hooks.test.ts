import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTheme } from '../src/hooks/useTheme';
import { useProgress } from '../src/hooks/useProgress';
import { useSearch } from '../src/hooks/useSearch';
import { useChapterData, clearChapterCache } from '../src/hooks/useChapterData';
import type { ChapterData, SearchEntry } from '../src/types/content';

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

  it('toggles completed chapters and remembers last visited slug', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.toggleComplete('ch-01'));
    expect(result.current.isCompleted('ch-01')).toBe(true);
    expect(result.current.completedSlugs).toEqual(['ch-01']);

    act(() => result.current.markVisited('ch-02'));
    expect(result.current.lastVisitedSlug).toBe('ch-02');

    act(() => result.current.toggleComplete('ch-01'));
    expect(result.current.isCompleted('ch-01')).toBe(false);
    expect(result.current.completedSlugs).toEqual([]);

    const stored = JSON.parse(localStorage.getItem('jadur-shohor-progress-v1') ?? '{}');
    expect(stored).toEqual({ completedSlugs: [], lastVisitedSlug: 'ch-02' });
  });

  it('recovers gracefully from corrupted or unavailable localStorage', () => {
    localStorage.setItem('jadur-shohor-progress-v1', '{bad json');
    const { result } = renderHook(() => useProgress());
    expect(result.current.completedSlugs).toEqual([]);
    expect(result.current.lastVisitedSlug).toBeNull();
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
      title: 'জাদুর শহরে স্বাগতম',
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
  ];

  it('matches Bengali and English queries case-insensitively', () => {
    const { result } = renderHook(() => useSearch(entries));
    expect(result.current.results).toEqual([]);

    act(() => result.current.setQuery('closure'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-15']);

    act(() => result.current.setQuery('স্বাগতম'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-01']);

    act(() => result.current.setQuery('LEXICAL'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-15']);

    act(() => result.current.setQuery('পর্ব ১'));
    expect(result.current.results.map((r) => r.slug)).toEqual(['ch-01']);

    act(() => result.current.setQuery('   '));
    expect(result.current.results).toEqual([]);
  });
});

describe('useChapterData', () => {
  const sampleChapter: ChapterData = {
    id: 'ch-01',
    slug: 'ch-01',
    partId: 'part-1',
    partTitle: 'পর্ব ১',
    label: 'অধ্যায় ১',
    title: 'জাদুর শহরে স্বাগতম',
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

  it('fetches chapter data and serves subsequent requests from cache', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleChapter,
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result, unmount } = renderHook(() => useChapterData('ch-01'));
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toEqual(sampleChapter);
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/data/chapters/ch-01.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    unmount();

    // Second hook mount with same slug should hit the in-memory cache without fetching
    const { result: cachedResult } = renderHook(() => useChapterData('ch-01'));
    expect(cachedResult.current.loading).toBe(false);
    expect(cachedResult.current.chapter).toEqual(sampleChapter);
    expect(cachedResult.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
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

    const { result } = renderHook(() => useChapterData('ch-01'));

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

  it('handles undefined slug without fetching', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useChapterData(undefined));
    expect(result.current.loading).toBe(false);
    expect(result.current.chapter).toBeNull();
    expect(result.current.error).toBeNull();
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

    const { result, rerender } = renderHook(({ slug }) => useChapterData(slug), {
      initialProps: { slug: 'ch-01' as string | undefined },
    });

    rerender({ slug: 'ch-02' });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.chapter).toEqual(ch2);

    // Resolving the earlier request must not overwrite ch-02
    await act(async () => {
      resolveFirst({ ok: true, json: async () => sampleChapter });
    });
    expect(result.current.chapter).toEqual(ch2);
  });
});
