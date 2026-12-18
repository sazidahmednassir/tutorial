import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlockRenderer, renderInlineText } from '../components/BlockRenderer';
import { LessonPreview } from '../components/LessonPreview';
import { Practice } from '../components/Practice';
import { examples } from '../lessons';
import type { TryItPayload } from '../components/CodeExampleCard';
import { useChapterData } from '../hooks/useChapterData';
import { isValidCourseId, type CourseId, type CourseMeta } from '../types/content';

export interface ChapterPageProps {
  courses: CourseMeta[];
  isCompleted: (courseId: CourseId, slug: string) => boolean;
  toggleComplete: (courseId: CourseId, slug: string) => void;
  markVisited: (courseId: CourseId, slug: string) => void;
  onTryIt: (payload: TryItPayload) => void;
}

/**
 * Multi-course tutorial chapter reader (`/course/:courseId/:slug`) with
 * breadcrumb, completion toggle, top & bottom Prev/Next navigation, and BlockRenderer.
 */
export const ChapterPage: React.FC<ChapterPageProps> = ({
  courses,
  isCompleted,
  toggleComplete,
  markVisited,
  onTryIt,
}) => {
  const { courseId, slug } = useParams<{ courseId: string; slug: string }>();
  const validCourseId = isValidCourseId(courseId) ? courseId : undefined;
  const { chapter, loading, error, retry } = useChapterData(validCourseId, slug);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [validCourseId, slug]);

  useEffect(() => {
    if (validCourseId && chapter?.slug) {
      markVisited(validCourseId, chapter.slug);
    }
  }, [validCourseId, chapter?.slug, markVisited]);

  if (!validCourseId) {
    return (
      <div className="content-container">
        <div className="status-banner status-not-found">
          <h1>৪০৪ — কোর্সটি পাওয়া যায়নি</h1>
          <p>তুমি যে কোর্সটি খুঁজছো তা আমাদের তালিকায় নেই।</p>
          <div className="status-actions">
            <Link to="/" className="w3-btn">
              হোম পেজে যাও
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const courseMeta = courses.find((c) => c.id === validCourseId) ?? null;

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
            <Link to={`/course/${validCourseId}`} className="w3-btn-outline">
              কোর্স ম্যাপে ফিরে যাও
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
          <p>তুমি যে অধ্যায়টি খুঁজছো তা এই কোর্সের মানচিত্রে নেই।</p>
          <div className="status-actions">
            <Link to={`/course/${validCourseId}`} className="w3-btn">
              কোর্স ম্যাপে যাও
            </Link>
            <Link to="/" className="w3-btn-outline">
              হোম পেজে যাও
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const example = examples[validCourseId][chapter.slug];
  // Some PDF titles were extracted as two headings above the actual text.
  const [first, second] = chapter.blocks;
  const splitTitle = first?.type === 'heading' && second?.type === 'heading'
    && (first.text + second.text).replace(/\s/g, '') === chapter.title.replace(/\s/g, '');
  const blocks = splitTitle ? chapter.blocks.slice(2) : chapter.blocks;
  const headings = blocks.filter(block => block.type === 'heading');
  const mainHeadings = headings.filter(heading => heading.level === 2);
  const sections = (mainHeadings.length >= 2 ? mainHeadings : headings)
    .filter(heading => !['Example', 'Syntax'].includes(heading.text));

  const completed = isCompleted(validCourseId, chapter.slug);
  const prevTo = chapter.prevSlug
    ? `/course/${validCourseId}/${chapter.prevSlug}`
    : `/course/${validCourseId}`;
  const nextTo = chapter.nextSlug
    ? `/course/${validCourseId}/${chapter.nextSlug}`
    : `/course/${validCourseId}`;

  const navButtons = (
    <nav className="chapter-nav" aria-label="অধ্যায় নেভিগেশন">
      <Link to={prevTo} className="w3-btn">
        {chapter.prevSlug ? '❮ পূর্ববর্তী (Prev)' : '❮ কোর্স ম্যাপ (Overview)'}
      </Link>
      <Link to={nextTo} className="w3-btn">
        {chapter.nextSlug ? 'পরবর্তী (Next) ❯' : 'কোর্স ম্যাপ ❯'}
      </Link>
    </nav>
  );

  return (
    <article className="content-container" key={`${validCourseId}/${chapter.slug}`}>
      <header className="chapter-header">
        <div className="chapter-meta">
          <Link to="/" className="chapter-breadcrumb-link">
            হোম
          </Link>
          {' › '}
          <Link to={`/course/${validCourseId}`} className="chapter-breadcrumb-link">
            {courseMeta?.title ?? validCourseId}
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

        <h1 className="chapter-title">{renderInlineText(chapter.title)}</h1>

        <button
          type="button"
          className={`${completed ? 'w3-btn' : 'w3-btn-outline'} chapter-complete-btn`}
          aria-pressed={completed}
          onClick={() => toggleComplete(validCourseId, chapter.slug)}
        >
          {completed ? 'সম্পন্ন ✓' : 'সম্পন্ন হিসেবে চিহ্নিত করো'}
        </button>
      </header>

      {navButtons}

      {example && <LessonPreview example={example} />}
      <Practice courseId={validCourseId} slug={chapter.slug} />

      {sections.length >= 2 && (
        <details className="lesson-index">
          <summary>এই অধ্যায়ে কী কী আছে</summary>
          <ol>
            {sections.map(section => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{renderInlineText(section.text)}</a>
              </li>
            ))}
          </ol>
        </details>
      )}

      <BlockRenderer
        blocks={blocks}
        onTryIt={onTryIt}
      />

      {navButtons}
    </article>
  );
};
