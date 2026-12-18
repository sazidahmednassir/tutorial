import { examples } from '../lessons';
import { useMemo, useState } from 'react';
import type { SearchEntry } from '../types/content';

/** Filters chapter search entries across metadata, headings, and excerpts. */
export function useSearch(entries: SearchEntry[]): {
  query: string;
  setQuery: (q: string) => void;
  results: SearchEntry[];
} {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];

    return entries.filter((entry) =>
      [
        entry.courseShortLabel,
        entry.title,
        entry.label,
        entry.partTitle,
        entry.excerpt,
        ...(examples[entry.courseId][entry.slug] ?? []),
        ...entry.headings,
      ].some((text) => text.toLowerCase().includes(normalized))
    );
  }, [entries, query]);

  return { query, setQuery, results };
}
