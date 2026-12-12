import { useCallback, useEffect, useState } from 'react';
import type { ChapterData } from '../types/content';

const chapterCache = new Map<string, ChapterData>();

interface FetchState {
  slug: string | undefined;
  chapter: ChapterData | null;
  loading: boolean;
  error: string | null;
}

/** Clears the in-memory chapter cache (primarily for tests). */
export function clearChapterCache(): void {
  chapterCache.clear();
}

/** Lazily fetches and caches chapter JSON data for the given slug. */
export function useChapterData(slug: string | undefined): {
  chapter: ChapterData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
} {
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<FetchState>(() => {
    const cached = slug ? chapterCache.get(slug) ?? null : null;
    return {
      slug,
      chapter: cached,
      loading: Boolean(slug && !cached),
      error: null,
    };
  });

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!slug || chapterCache.has(slug)) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setState({ slug, chapter: null, loading: true, error: null });

    async function loadChapter(targetSlug: string): Promise<void> {
      try {
        const response = await fetch(`/data/chapters/${encodeURIComponent(targetSlug)}.json`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load chapter (${response.status})`);
        }
        const data = (await response.json()) as ChapterData;
        chapterCache.set(targetSlug, data);
        if (!cancelled && !controller.signal.aborted) {
          setState({ slug: targetSlug, chapter: data, loading: false, error: null });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load chapter';
        setState({ slug: targetSlug, chapter: null, loading: false, error: message });
      }
    }

    void loadChapter(slug);

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [slug, retryCount]);

  if (!slug) {
    return { chapter: null, loading: false, error: null, retry };
  }

  const cached = chapterCache.get(slug);
  if (cached) {
    return { chapter: cached, loading: false, error: null, retry };
  }

  if (state.slug !== slug) {
    return { chapter: null, loading: true, error: null, retry };
  }

  return {
    chapter: state.chapter,
    loading: state.loading,
    error: state.error,
    retry,
  };
}
