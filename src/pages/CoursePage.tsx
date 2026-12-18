import React from 'react';
import { courseGoals, examples } from '../lessons';
import { ProgressCheck } from '../components/ProgressCheck';
import { Link, useParams } from 'react-router-dom';
import { getAllChapters, type CourseId, type CourseMeta, type TocData } from '../types/content';

export interface CoursePageProps {
  courses: CourseMeta[];
  coursesLoading: boolean;
  toc: TocData | null;
  tocLoading: boolean;
  tocError: string | null;
  onRetryToc: () => void;
  toggleComplete: (courseId: CourseId, slug: string) => void;
  getCheckedTopics: (courseId: CourseId, slug: string) => string[];
  isCompleted: (courseId: CourseId, slug: string) => boolean;
  getCourseCompletedCount: (courseId: CourseId) => number;
}

/**
 * Course overview page (`/course/:courseId`) showing the course hero header,
 * course-specific progress bar, and the full Parts & Chapters map.
 */
export const CoursePage: React.FC<CoursePageProps> = ({
  courses,
  coursesLoading,
  toc,
  tocLoading,
  tocError,
  onRetryToc,
  isCompleted,
  toggleComplete,
  getCheckedTopics,
  getCourseCompletedCount,
}) => {
  const { courseId } = useParams<{ courseId: string }>();

  if (coursesLoading && courses.length === 0) {
    return (
      <div className="content-container">
        <div className="loading-skeleton" aria-busy="true" aria-label="কোর্স লোড হচ্ছে">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
        </div>
      </div>
    );
  }

  const course = courses.find((item) => item.id === courseId) ?? null;

  if (!course) {
    return (
      <div className="content-container">
        <div className="status-banner status-not-found">
          <h1>৪০৪ — কোর্সটি পাওয়া যায়নি</h1>
          <p>তুমি যে কোর্সটি খুঁজছো তা আমাদের তালিকায় নেই।</p>
          <div className="status-actions">
            <Link to="/" className="w3-btn">
              হোমে ফিরে যাও
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (tocLoading && !toc) {
    return (
      <div className="content-container">
        <div className="loading-skeleton" aria-busy="true" aria-label="সূচিপত্র লোড হচ্ছে">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
        </div>
      </div>
    );
  }

  if (tocError && !toc) {
    return (
      <div className="content-container">
        <div className="status-banner status-error" role="alert">
          <h2>সূচিপত্র লোড করা যায়নি</h2>
          <p>{tocError}</p>
          <div className="status-actions">
            <button type="button" className="w3-btn" onClick={onRetryToc}>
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

  const allChapters = toc ? getAllChapters(toc) : [];
  const firstSlug = allChapters[0]?.slug ?? 'ch-01';
  const totalChapters = toc?.totalChapters ?? course.totalChapters;
  const completedCount = getCourseCompletedCount(course.id);
  const progressPercent =
    totalChapters > 0 ? Math.min(100, Math.round((completedCount / totalChapters) * 100)) : 0;

  return (
    <div className="content-container">
      <section className="home-hero">
        <div className="chapter-meta">
          <Link to="/" className="chapter-breadcrumb-link">
            হোম
          </Link>
          {' › '}
          <span>{course.shortLabel}</span>
        </div>

        <h1 className="home-hero-title">
          <span aria-hidden="true">{course.icon}</span> {course.title}
        </h1>
        <p className="home-hero-subtitle">{courseGoals[course.id]}</p>
        <p className="home-hero-author">
          {course.id === 'sql' ? (
            <>এই কোর্সের বিষয়গুলো <a href="https://www.w3schools.com/sql/">W3Schools SQL Tutorial</a> অনুসারে সাজানো। অনুশীলনে SQLite ব্যবহার করা হয়েছে।</>
          ) : `লেখক: ${course.author}`}
        </p>

        <div className="home-hero-actions">
          <Link to={`/course/${course.id}/${firstSlug}`} className="w3-btn">
            {completedCount === totalChapters ? 'আবার পড়ো »' : 'প্রথম অধ্যায় শুরু করো »'}
          </Link>

          {course.hasRunnableJs && (
            <Link to="/try" className="w3-btn-outline">
              ▶ JS Playground
            </Link>
          )}
        </div>

        <div className="home-progress">
          <div className="home-progress-header">
            <span>{completedCount === totalChapters ? '✓ কোর্স সম্পন্ন' : 'এই কোর্সে তোমার অগ্রগতি'}</span>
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
            aria-label={`${course.shortLabel} পড়ার অগ্রগতি`}
          >
            <div className="home-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </section>

      <section className="home-city-map" aria-labelledby="course-map-heading">
        <h2 id="course-map-heading" className="content-h2">
          কোর্সের মানচিত্র (Course Map)
        </h2>

        <p className="checklist-help">
          অধ্যায় শেষ হলে পাশের ঘরে টিক দাও। টিক সরাতে আবার চাপো। অগ্রগতি এই ব্রাউজারেই থাকে।
        </p>
        <div className="home-parts-grid">
          {toc?.parts.map((part) => {
            const partCompleted = part.chapters.filter((ch) =>
              isCompleted(course.id, ch.slug)
            ).length;
            const partFirstSlug = part.chapters[0]?.slug ?? firstSlug;

            return (
              <article key={part.id} className="part-card">
                <div className="part-card-header">
                  <span className="part-card-badge">পর্ব {part.number}</span>
                  <span className="part-card-count">
                    {partCompleted === part.chapters.length && '✓ '}{partCompleted}/{part.chapters.length} সম্পন্ন
                  </span>
                </div>

                <h3 className="part-card-title">
                  <Link to={`/course/${course.id}/${partFirstSlug}`}>{part.title}</Link>
                </h3>

                {part.summary && <p className="part-card-summary">{part.summary}</p>}

                <ul className="part-card-chapters">
                  {part.chapters.map((ch) => {
                    const done = isCompleted(course.id, ch.slug);
                    const partial = getCheckedTopics(course.id, ch.slug).length > 0;
                    const question = examples[course.id][ch.slug]?.[0];
                    const displayLabel =
                      ch.label === ch.title ? ch.title : `${ch.label}: ${ch.title}`;

                    return (
                      <li key={ch.id} className="part-card-chapter-item">
                        <ProgressCheck
                          label={`${displayLabel} সম্পন্ন`}
                          checked={done}
                          partial={partial}
                          onToggle={() => toggleComplete(course.id, ch.slug)}
                        />
                        <Link to={`/course/${course.id}/${ch.slug}`}>
                          <span>
                            {displayLabel.replaceAll('`', '')}
                            {question && <small className="chapter-question">{question}</small>}
                          </span>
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
