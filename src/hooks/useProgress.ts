import { useCallback, useEffect, useState } from 'react';

const PROGRESS_STORAGE_KEY = 'jadur-shohor-progress-v1';

interface ProgressState {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
}

const DEFAULT_PROGRESS: ProgressState = {
  completedSlugs: [],
  lastVisitedSlug: null,
};

function readStoredProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_PROGRESS;

    const record = parsed as Record<string, unknown>;
    const completedSlugs = Array.isArray(record.completedSlugs)
      ? record.completedSlugs.filter((item): item is string => typeof item === 'string')
      : [];
    const lastVisitedSlug =
      typeof record.lastVisitedSlug === 'string' ? record.lastVisitedSlug : null;

    return { completedSlugs, lastVisitedSlug };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/** Tracks completed chapter slugs and the last visited chapter in localStorage. */
export function useProgress(): {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
  isCompleted: (slug: string) => boolean;
  toggleComplete: (slug: string) => void;
  markVisited: (slug: string) => void;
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
    (slug: string) => progress.completedSlugs.includes(slug),
    [progress.completedSlugs]
  );

  const toggleComplete = useCallback((slug: string) => {
    setProgress((prev) => {
      const exists = prev.completedSlugs.includes(slug);
      const completedSlugs = exists
        ? prev.completedSlugs.filter((s) => s !== slug)
        : [...prev.completedSlugs, slug];
      return { ...prev, completedSlugs };
    });
  }, []);

  const markVisited = useCallback((slug: string) => {
    setProgress((prev) =>
      prev.lastVisitedSlug === slug ? prev : { ...prev, lastVisitedSlug: slug }
    );
  }, []);

  return {
    completedSlugs: progress.completedSlugs,
    lastVisitedSlug: progress.lastVisitedSlug,
    isCompleted,
    toggleComplete,
    markVisited,
  };
}
