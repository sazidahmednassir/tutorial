import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlockRenderer } from '../components/BlockRenderer';
import type { TryItPayload } from '../components/CodeExampleCard';
import { useChapterData } from '../hooks/useChapterData';

export interface ChapterPageProps {
  isCompleted: (slug: string) => boolean;
  toggleComplete: (slug: string) => void;
  markVisited: (slug: string) => void;
  onTryIt: (payload: TryItPayload) => void;
  firstChapterSlug?: string;
}

/**
 * Tutorial chapter reader with breadcrumb, completion toggle, top & bottom
 * W3Schools Prev/Next navigation, and interactive BlockRenderer content.
 */
export const ChapterPage: React.FC<ChapterPageProps> = ({
  isCompleted,
  toggleComplete,
  markVisited,
  onTryIt,
  firstChapterSlug = 'intro',
}) => {
  const { slug } = useParams<{ slug: string }>();
  const { chapter, loading, error, retry } = useChapterData('js', slug);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [slug]);

  useEffect(() => {
    if (chapter?.slug) {
      markVisited(chapter.slug);
    }
  }, [chapter?.slug, markVisited]);

  if (loading) {
    return (
      <div className="content-container">
        <div className="loading-skeleton" aria-busy="true" aria-label="অধ্যায় লোড হচ্ছে">
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
        </div>
      </div>
    );
  }

  const isNotFound = Boolean(error && error.includes('(404)'));

  if (error && !isNotFound) {
    return (
      <div className="content-container">
        <div className="status-banner status-error" role="alert">
          <h2>অধ্যায় লোড করা যায়নি</h2>
          <p>{error}</p>
          <div className="status-actions">
            <button type="button" className="w3-btn" onClick={retry}>
              আবার চেষ্টা করো (Retry)
            </button>
            <Link to="/" className="w3-btn-outline">
              হোমে ফিরে যাও
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!chapter || isNotFound) {
    return (
      <div className="content-container">
        <div className="status-banner status-not-found">
          <h1>৪০৪ — অধ্যায়টি পাওয়া যায়নি</h1>
          <p>তুমি যে অধ্যায়টি খুঁজছো তা জাদুর শহরের মানচিত্রে নেই।</p>
          <div className="status-actions">
            <Link to="/" className="w3-btn">
              হোম পেজে যাও
            </Link>
            <Link to={`/chapter/${firstChapterSlug}`} className="w3-btn-outline">
              প্রথম অধ্যায় থেকে শুরু করো
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const completed = isCompleted(chapter.slug);
  const prevTo = chapter.prevSlug ? `/chapter/${chapter.prevSlug}` : '/';
  const nextTo = chapter.nextSlug ? `/chapter/${chapter.nextSlug}` : '/';

  const navButtons = (
    <nav className="chapter-nav" aria-label="অধ্যায় নেভিগেশন">
      <Link to={prevTo} className="w3-btn">
        ❮ পূর্ববর্তী (Prev)
      </Link>
      {chapter.nextSlug ? (
        <Link to={nextTo} className="w3-btn">
          পরবর্তী (Next) ❯
        </Link>
      ) : (
        <Link to="/" className="w3-btn">
          হোম (Home) ❯
        </Link>
      )}
    </nav>
  );

  return (
    <article className="content-container">
      <header className="chapter-header">
        <div className="chapter-meta">
          <Link to="/" className="chapter-breadcrumb-link">
            জাদুর শহর JS
          </Link>
          {' › '}
          <span>{chapter.partTitle}</span>
          {chapter.label && chapter.label !== chapter.title && (
            <>
              {' › '}
              <span>{chapter.label}</span>
            </>
          )}
        </div>

        <h1 className="chapter-title">{chapter.title}</h1>

        <button
          type="button"
          className={`${completed ? 'w3-btn' : 'w3-btn-outline'} chapter-complete-btn`}
          aria-pressed={completed}
          onClick={() => toggleComplete(chapter.slug)}
        >
          {completed ? 'সম্পন্ন ✓' : 'সম্পন্ন হিসেবে চিহ্নিত করো'}
        </button>
      </header>

      {navButtons}

      <BlockRenderer key={chapter.slug} blocks={chapter.blocks} onTryIt={onTryIt} />

      {navButtons}
    </article>
  );
};
