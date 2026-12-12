import React from 'react';
import { Link } from 'react-router-dom';
import { getAllChapters, type TocData } from '../types/content';

export interface HomePageProps {
  toc: TocData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  completedSlugs: string[];
  lastVisitedSlug: string | null;
  isCompleted: (slug: string) => boolean;
}

/**
 * Classic W3Schools-style JS Tutorial Home landing page with hero box,
 * reading progress tracker, and interactive "City Map" of all book parts.
 */
export const HomePage: React.FC<HomePageProps> = ({
  toc,
  loading,
  error,
  onRetry,
  completedSlugs,
  lastVisitedSlug,
  isCompleted,
}) => {
  if (loading && !toc) {
    return (
      <div className="content-container">
        <div className="loading-skeleton" aria-busy="true" aria-label="লোড হচ্ছে">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
        </div>
      </div>
    );
  }

  if (error && !toc) {
    return (
      <div className="content-container">
        <div className="status-banner status-error" role="alert">
          <p>সূচিপত্র লোড করতে সমস্যা হয়েছে: {error}</p>
          <button type="button" className="w3-btn" onClick={onRetry}>
            আবার চেষ্টা করো (Retry)
          </button>
        </div>
      </div>
    );
  }

  const allChapters = toc ? getAllChapters(toc) : [];
  const firstChapterSlug = allChapters[0]?.slug ?? 'intro';
  const totalChapters = toc?.totalChapters ?? allChapters.length;
  const completedCount = completedSlugs.length;
  const progressPercent =
    totalChapters > 0 ? Math.min(100, Math.round((completedCount / totalChapters) * 100)) : 0;

  const lastVisitedChapter = lastVisitedSlug
    ? allChapters.find((ch) => ch.slug === lastVisitedSlug) ?? null
    : null;

  return (
    <div className="content-container">
      <section className="home-hero">
        <h1 className="home-hero-title">{toc?.bookTitle ?? 'জাদুর শহর JS'}</h1>
        <p className="home-hero-subtitle">
          {toc?.subtitle ?? 'JS কঠিন না, শুধু শহরটা চেনা হয়নি।'}
        </p>
        <p className="home-hero-author">লেখক: {toc?.author ?? 'Ifte Samul Ohy'}</p>

        <div className="home-hero-actions">
          <Link to={`/chapter/${firstChapterSlug}`} className="w3-btn">
            শেখা শুরু করো (Start Learning) »
          </Link>

          {lastVisitedSlug && (
            <Link to={`/chapter/${lastVisitedSlug}`} className="w3-btn-outline">
              যেখান থেকে শেষ করেছিলে (Continue Reading)
              {lastVisitedChapter ? `: ${lastVisitedChapter.title}` : ''}
            </Link>
          )}

          <Link to="/try" className="w3-btn-outline">
            ▶ Try it Yourself Playground
          </Link>
        </div>

        <div className="home-progress">
          <div className="home-progress-header">
            <span>তোমার অগ্রগতি</span>
            <span>
              {completedCount} / {totalChapters} অধ্যায় সম্পন্ন ({progressPercent}%)
            </span>
          </div>
          <div
            className="home-progress-track"
            role="progressbar"
            aria-valuenow={completedCount}
            aria-valuemin={0}
            aria-valuemax={totalChapters}
            aria-label="পড়ার অগ্রগতি"
          >
            <div
              className="home-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      <section className="home-city-map" aria-labelledby="city-map-heading">
        <h2 id="city-map-heading" className="content-h2">
          শহরের মানচিত্র (City Map)
        </h2>

        <div className="home-parts-grid">
          {toc?.parts.map((part) => {
            const partCompleted = part.chapters.filter((ch) => isCompleted(ch.slug)).length;
            const partFirstSlug = part.chapters[0]?.slug ?? firstChapterSlug;

            return (
              <article key={part.id} className="part-card">
                <div className="part-card-header">
                  <span className="part-card-badge">পর্ব {part.number}</span>
                  <span className="part-card-count">
                    {partCompleted}/{part.chapters.length} সম্পন্ন
                  </span>
                </div>

                <h3 className="part-card-title">
                  <Link to={`/chapter/${partFirstSlug}`}>{part.title}</Link>
                </h3>

                {part.summary && <p className="part-card-summary">{part.summary}</p>}

                <ul className="part-card-chapters">
                  {part.chapters.map((ch) => {
                    const done = isCompleted(ch.slug);
                    const displayLabel =
                      ch.label === ch.title ? ch.title : `${ch.label}: ${ch.title}`;

                    return (
                      <li key={ch.id} className="part-card-chapter-item">
                        <Link to={`/chapter/${ch.slug}`}>
                          <span>{displayLabel}</span>
                          {done && (
                            <span className="sidebar-check" aria-label="সম্পন্ন">
                              ✓
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
