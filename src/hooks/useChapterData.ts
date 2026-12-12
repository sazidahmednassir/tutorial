import { useCallback, useEffect, useState } from 'react';
import type { ChapterData, CourseId } from '../types/content';
import { makeProgressKey } from './useProgress';

const chapterCache = new Map<string, ChapterData>();

interface FetchState {
  cacheKey: string | undefined;
  chapter: ChapterData | null;
  loading: boolean;
  error: string | null;
}

/** Clears the in-memory chapter cache (primarily for tests). */
export function clearChapterCache(): void {
  chapterCache.clear();
}

/** Lazily fetches and caches chapter JSON data for the given course and slug. */
export function useChapterData(
  courseId: CourseId | undefined,
  slug: string | undefined
): {
  chapter: ChapterData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
} {
  const cacheKey = courseId && slug ? makeProgressKey(courseId, slug) : undefined;
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<FetchState>(() => {
    const cached = cacheKey ? chapterCache.get(cacheKey) ?? null : null;
    return {
      cacheKey,
      chapter: cached,
      loading: Boolean(cacheKey && !cached),
      error: null,
    };
  });

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!courseId || !slug || !cacheKey || chapterCache.has(cacheKey)) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setState({ cacheKey, chapter: null, loading: true, error: null });

    async function loadChapter(
      targetCourseId: CourseId,
      targetSlug: string,
      targetKey: string
    ): Promise<void> {
      try {
        const response = await fetch(
          `/data/courses/${encodeURIComponent(targetCourseId)}/chapters/${encodeURIComponent(targetSlug)}.json`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Failed to load chapter (${response.status})`);
        }
        const data = (await response.json()) as ChapterData;
        if (!cancelled && !controller.signal.aborted) {
          chapterCache.set(targetKey, data);
          setState({ cacheKey: targetKey, chapter: data, loading: false, error: null });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load chapter';
        setState({ cacheKey: targetKey, chapter: null, loading: false, error: message });
      }
    }

    void loadChapter(courseId, slug, cacheKey);

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [courseId, slug, cacheKey, retryCount]);

  if (!cacheKey) {
    return { chapter: null, loading: false, error: null, retry };
  }

  const cached = chapterCache.get(cacheKey);
  if (cached) {
    return { chapter: cached, loading: false, error: null, retry };
  }

  if (state.cacheKey !== cacheKey) {
    return { chapter: null, loading: true, error: null, retry };
  }

  return {
    chapter: state.chapter,
    loading: state.loading,
    error: state.error,
    retry,
  };
}
