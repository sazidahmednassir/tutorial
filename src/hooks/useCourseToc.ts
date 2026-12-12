import { useCallback, useEffect, useState } from 'react';
import type { CourseId, TocData } from '../types/content';

const tocCache = new Map<CourseId, TocData>();

interface FetchState {
  courseId: CourseId | undefined;
  toc: TocData | null;
  loading: boolean;
  error: string | null;
}

/** Clears the in-memory course TOC cache (primarily for tests). */
export function clearCourseTocCache(): void {
  tocCache.clear();
}

/** Lazily fetches and caches the table of contents for the given course. */
export function useCourseToc(courseId: CourseId | undefined): {
  toc: TocData | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
} {
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<FetchState>(() => {
    const cached = courseId ? tocCache.get(courseId) ?? null : null;
    return {
      courseId,
      toc: cached,
      loading: Boolean(courseId && !cached),
      error: null,
    };
  });

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!courseId || tocCache.has(courseId)) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setState({ courseId, toc: null, loading: true, error: null });

    async function loadToc(targetCourseId: CourseId): Promise<void> {
      try {
        const response = await fetch(
          `/data/courses/${encodeURIComponent(targetCourseId)}/toc.json`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Failed to load course TOC (${response.status})`);
        }
        const data = (await response.json()) as TocData;
        if (!cancelled && !controller.signal.aborted) {
          tocCache.set(targetCourseId, data);
          setState({ courseId: targetCourseId, toc: data, loading: false, error: null });
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load course TOC';
        setState({ courseId: targetCourseId, toc: null, loading: false, error: message });
      }
    }

    void loadToc(courseId);

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [courseId, retryCount]);

  if (!courseId) {
    return { toc: null, loading: false, error: null, retry };
  }

  const cached = tocCache.get(courseId);
  if (cached) {
    return { toc: cached, loading: false, error: null, retry };
  }

  if (state.courseId !== courseId) {
    return { toc: null, loading: true, error: null, retry };
  }

  return {
    toc: state.toc,
    loading: state.loading,
    error: state.error,
    retry,
  };
}
