import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CourseId } from '../types/content';

const PROGRESS_STORAGE_KEY = 'jadur-shohor-progress-v1';

interface ProgressState {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
}

const DEFAULT_PROGRESS: ProgressState = {
  completedSlugs: [],
  lastVisitedSlug: null,
};

/** Builds a composite `<courseId>/<slug>` progress key. */
export function makeProgressKey(courseId: CourseId, slug: string): string {
  return `${courseId}/${slug}`;
}

/** Parses a composite progress key, defaulting unqualified legacy keys to `'js'`. */
export function parseProgressKey(key: string): { courseId: CourseId; slug: string } {
  const slashIndex = key.indexOf('/');
  if (slashIndex === -1) {
    return { courseId: 'js', slug: key };
  }
  return {
    courseId: key.slice(0, slashIndex) as CourseId,
    slug: key.slice(slashIndex + 1),
  };
}

function normalizeProgressKey(key: string): string {
  return key.includes('/') ? key : makeProgressKey('js', key);
}

function resolveProgressKey(courseIdOrSlug: string, slug?: string): string {
  if (slug !== undefined) {
    return makeProgressKey(courseIdOrSlug as CourseId, slug);
  }
  return normalizeProgressKey(courseIdOrSlug);
}

function readStoredProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_PROGRESS;

    const record = parsed as Record<string, unknown>;
    const rawCompleted = Array.isArray(record.completedSlugs)
      ? record.completedSlugs.filter((item): item is string => typeof item === 'string')
      : [];
    const completedSlugs = Array.from(new Set(rawCompleted.map(normalizeProgressKey)));

    const lastVisitedSlug =
      typeof record.lastVisitedSlug === 'string'
        ? normalizeProgressKey(record.lastVisitedSlug)
        : null;

    return { completedSlugs, lastVisitedSlug };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/** Tracks completed chapter keys (`<courseId>/<slug>`) and last visited chapter in localStorage. */
export function useProgress(): {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
  lastVisited: { courseId: CourseId; slug: string } | null;
  isCompleted: (courseIdOrSlug: string, slug?: string) => boolean;
  toggleComplete: (courseIdOrSlug: string, slug?: string) => void;
  markVisited: (courseIdOrSlug: string, slug?: string) => void;
  getCourseCompletedCount: (courseId: CourseId) => number;
} {
  const [progress, setProgress] = useState<ProgressState>(readStoredProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage failures in restricted browsing modes.
    }
  }, [progress]);

  const isCompleted = useCallback(
    (courseIdOrSlug: string, slug?: string) => {
      const key = resolveProgressKey(courseIdOrSlug, slug);
      return progress.completedSlugs.includes(key);
    },
    [progress.completedSlugs]
  );

  const toggleComplete = useCallback((courseIdOrSlug: string, slug?: string) => {
    const key = resolveProgressKey(courseIdOrSlug, slug);
    setProgress((prev) => {
      const exists = prev.completedSlugs.includes(key);
      const completedSlugs = exists
        ? prev.completedSlugs.filter((s) => s !== key)
        : [...prev.completedSlugs, key];
      return { ...prev, completedSlugs };
    });
  }, []);

  const markVisited = useCallback((courseIdOrSlug: string, slug?: string) => {
    const key = resolveProgressKey(courseIdOrSlug, slug);
    setProgress((prev) =>
      prev.lastVisitedSlug === key ? prev : { ...prev, lastVisitedSlug: key }
    );
  }, []);

  const getCourseCompletedCount = useCallback(
    (courseId: CourseId) => {
      const prefix = `${courseId}/`;
      return progress.completedSlugs.filter((key) => key.startsWith(prefix)).length;
    },
    [progress.completedSlugs]
  );

  const lastVisited = useMemo(
    () => (progress.lastVisitedSlug ? parseProgressKey(progress.lastVisitedSlug) : null),
    [progress.lastVisitedSlug]
  );

  return {
    completedSlugs: progress.completedSlugs,
    lastVisitedSlug: progress.lastVisitedSlug,
    lastVisited,
    isCompleted,
    toggleComplete,
    markVisited,
    getCourseCompletedCount,
  };
}
