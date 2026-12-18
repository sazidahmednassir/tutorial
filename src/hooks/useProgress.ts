import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isValidCourseId, type CourseId } from '../types/content';

const PROGRESS_STORAGE_KEY = 'jadur-shohor-progress-v1';

interface ProgressState {
  completedSlugs: string[];
  lastVisitedSlug: string | null;
  // Only unfinished chapters need individual topic IDs.
  checkedTopics?: Record<string, string[]>;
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

function validKey(key: string) {
  const { courseId, slug } = parseProgressKey(key);
  return isValidCourseId(courseId) && !!slug && !slug.includes('/');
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
    const completedSlugs = Array.from(new Set(rawCompleted.map(normalizeProgressKey).filter(validKey)));

    const lastVisitedSlug =
      typeof record.lastVisitedSlug === 'string' && validKey(record.lastVisitedSlug)
        ? normalizeProgressKey(record.lastVisitedSlug)
        : null;

    const checkedTopics: Record<string, string[]> = {};
    if (record.checkedTopics && typeof record.checkedTopics === 'object') {
      for (const [key, ids] of Object.entries(record.checkedTopics)) {
        const normalized = normalizeProgressKey(key);
        if (!validKey(normalized) || !Array.isArray(ids) || completedSlugs.includes(normalized)) continue;
        const unique = new Set(ids.filter((id): id is string => typeof id === 'string' && !!id));
        if (unique.size) checkedTopics[normalized] = [...unique];
      }
    }
    return { completedSlugs, lastVisitedSlug, checkedTopics };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function updateChapter(prev: ProgressState, key: string, complete: boolean, topics: string[] = []): ProgressState {
  const checkedTopics = { ...prev.checkedTopics };
  if (topics.length) checkedTopics[key] = topics;
  else delete checkedTopics[key];

  const completedSlugs = prev.completedSlugs.filter(slug => slug !== key);
  if (complete) completedSlugs.push(key);
  return {
    ...prev,
    completedSlugs,
    checkedTopics: Object.keys(checkedTopics).length ? checkedTopics : undefined,
  };
}

export function useProgress() {
  const [progress, setProgress] = useState(readStoredProgress);
  const current = useRef(progress);
  const [saveFailed, setSaveFailed] = useState(false);

  // Persist a local edit immediately. Receiving a storage event must never echo a write.
  const edit = useCallback((change: (prev: ProgressState) => ProgressState) => {
    const next = change(current.current);
    if (next === current.current) return;
    current.current = next;
    setProgress(next);
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, []);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== PROGRESS_STORAGE_KEY && event.key !== null) return;
      current.current = readStoredProgress();
      setProgress(current.current);
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const isCompleted = useCallback(
    (courseIdOrSlug: string, slug?: string) => {
      const key = resolveProgressKey(courseIdOrSlug, slug);
      return progress.completedSlugs.includes(key);
    },
    [progress.completedSlugs]
  );

  const toggleComplete = useCallback((courseIdOrSlug: string, slug?: string) => {
    const key = resolveProgressKey(courseIdOrSlug, slug);
    edit(prev => updateChapter(prev, key, !prev.completedSlugs.includes(key)));
  }, [edit]);

  const getCheckedTopics = useCallback((courseId: CourseId, slug: string) =>
    progress.checkedTopics?.[makeProgressKey(courseId, slug)] ?? [], [progress.checkedTopics]);

  const toggleTopic = useCallback((courseId: CourseId, slug: string, id: string, topicIds: string[]) => {
    if (!topicIds.includes(id)) return;
    const key = makeProgressKey(courseId, slug);
    edit(prev => {
      const complete = prev.completedSlugs.includes(key);
      const checked = new Set(complete ? topicIds : prev.checkedTopics?.[key]);
      if (checked.has(id)) checked.delete(id);
      else checked.add(id);
      const remaining = topicIds.filter(topic => checked.has(topic));
      return remaining.length === topicIds.length
        ? updateChapter(prev, key, true)
        : updateChapter(prev, key, false, remaining);
    });
  }, [edit]);

  const markVisited = useCallback((courseIdOrSlug: string, slug?: string) => {
    const key = resolveProgressKey(courseIdOrSlug, slug);
    edit(prev => prev.lastVisitedSlug === key ? prev : { ...prev, lastVisitedSlug: key });
  }, [edit]);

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
    getCheckedTopics,
    toggleTopic,
    saveFailed,
    markVisited,
    getCourseCompletedCount,
  };
}
