import React, { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BlockRenderer, renderInlineText } from '../components/BlockRenderer';
import { LessonPreview } from '../components/LessonPreview';
import { ProgressCheck } from '../components/ProgressCheck';
import { Practice } from '../components/Practice';
import { examples } from '../lessons';
import type { TryItPayload } from '../components/CodeExampleCard';
import { useChapterData } from '../hooks/useChapterData';
import { isValidCourseId, type CourseId, type CourseMeta } from '../types/content';

export interface ChapterPageProps {
  courses: CourseMeta[];
  isCompleted: (courseId: CourseId, slug: string) => boolean;
  toggleComplete: (courseId: CourseId, slug: string) => void;
  getCheckedTopics: (courseId: CourseId, slug: string) => string[];
  toggleTopic: (courseId: CourseId, slug: string, id: string, topicIds: string[]) => void;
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
  getCheckedTopics,
  toggleTopic,
  onTryIt,
}) => {
  const checklist = useRef<HTMLDetailsElement>(null);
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
  const splitTitle = !chapter.guide && first?.type === 'heading' && second?.type === 'heading'
    && (first.text + second.text).replace(/\s/g, '') === chapter.title.replace(/\s/g, '');
  const blocks = splitTitle ? chapter.blocks.slice(2) : chapter.blocks;
  const headings = blocks.filter(block => block.type === 'heading');
  const topics = headings.filter(heading => !['Example', 'Syntax'].includes(heading.text));
  const sections = topics.length ? topics : [
    ...(example ? [{ id: 'lesson-preview', text: 'শুরুর উদাহরণ' }] : []),
    { id: 'lesson-body', text: 'মূল পাঠ' },
  ];
  const topicIds = sections.map(section => section.id);
  const completed = isCompleted(validCourseId, chapter.slug);
  const checked = new Set(completed ? topicIds : getCheckedTopics(validCourseId, chapter.slug));
  const count = topicIds.filter(id => checked.has(id)).length;
  const progressLabel = `${count.toLocaleString('bn-BD')}/${topicIds.length.toLocaleString('bn-BD')}`;
  const checkTopic = (id: string, inList = false) => {
    const topic = sections.find(section => section.id === id);
    if (!topic) return null;
    return (
      <ProgressCheck
        label={`${inList ? 'চেকলিস্টে ' : ''}${topic.text} সম্পন্ন`}
        checked={checked.has(id)}
        onToggle={() => toggleTopic(validCourseId, chapter.slug, id, topicIds)}
      />
    );
  };
  const toggleChapter = () => toggleComplete(validCourseId, chapter.slug);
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
          onClick={toggleChapter}
        >
          {completed ? 'সম্পন্ন ✓' : 'সম্পন্ন হিসেবে চিহ্নিত করো'}
        </button>
      </header>

      {navButtons}

      {chapter.guide && (
        <div className="lesson-introduction">
          <p>{renderInlineText(chapter.guide.introduction)}</p>
          <a href="#explained-example">উদাহরণ দেখো ↓</a>
          <a href="#example-question">নিজে যাচাই করো ↓</a>
        </div>
      )}

      <details className="lesson-index" id="checklist" ref={checklist} open={!topics.length || undefined}>
        <summary>
          অধ্যায়ের চেকলিস্ট
          <span className="topic-count" aria-live="polite">
            {completed && '✓ '}{progressLabel} সম্পন্ন
          </span>
        </summary>
        <p className="checklist-help">
          বিষয় পড়া শেষ হলে ঘরে টিক দাও। সব ঘরে টিক দিলে অধ্যায় সম্পন্ন হবে। টিকগুলো এই ব্রাউজারেই থাকে।
        </p>
        <ul>
          {sections.map(section => (
            <li key={section.id}>
              {checkTopic(section.id, true)}
              <a href={`#${section.id}`}>{renderInlineText(section.text)}</a>
            </li>
          ))}
        </ul>
      </details>

      {example && !chapter.guide && <LessonPreview example={example} />}
      <Practice courseId={validCourseId} slug={chapter.slug} />

      <BlockRenderer
        blocks={blocks}
        guide={chapter.guide}
        topicCheck={checkTopic}
        onTryIt={onTryIt}
      />

      {example && chapter.guide && <LessonPreview example={example} />}
      <footer className="chapter-finish">
        <a href="#checklist" onClick={() => {
          if (checklist.current) checklist.current.open = true;
        }}>চেকলিস্ট ↑ · {progressLabel}</a>
        <button type="button" className="w3-btn" aria-pressed={completed} onClick={toggleChapter}>
          {completed ? '✓ টিক সরাও' : 'অধ্যায় শেষ করেছি'}
        </button>
      </footer>
      {navButtons}
    </article>
  );
};
