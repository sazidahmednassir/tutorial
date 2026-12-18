import React from 'react';
import { PriceDemo } from '../components/PriceDemo';
import { courseGoals } from '../lessons';
import { Link } from 'react-router-dom';
import type { CourseId, CourseMeta } from '../types/content';

export interface HomePageProps {
  courses: CourseMeta[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  lastVisited: { courseId: CourseId; slug: string } | null;
  getCourseCompletedCount: (courseId: CourseId) => number;
  totalCompleted: number;
  totalChapters: number;
}

/**
 * Multi-course W3Schools-style learning hub displaying overall progress,
 * Continue Reading across any course, Playground CTA, and all course cards.
 */
export const HomePage: React.FC<HomePageProps> = ({
  courses,
  loading,
  error,
  onRetry,
  lastVisited,
  getCourseCompletedCount,
  totalCompleted,
  totalChapters,
}) => {
  if (loading && courses.length === 0) {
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

  if (error && courses.length === 0) {
    return (
      <div className="content-container">
        <div className="status-banner status-error" role="alert">
          <p>কোর্সের তালিকা লোড করতে সমস্যা হয়েছে: {error}</p>
          <button type="button" className="w3-btn" onClick={onRetry}>
            আবার চেষ্টা করো (Retry)
          </button>
        </div>
      </div>
    );
  }

  const progressPercent =
    totalChapters > 0 ? Math.min(100, Math.round((totalCompleted / totalChapters) * 100)) : 0;

  const lastVisitedCourse = lastVisited
    ? courses.find((course) => course.id === lastVisited.courseId) ?? null
    : null;

  return (
    <div className="content-container">
      <section className="home-hero">
        <h1 className="home-hero-title">বাংলায় প্রোগ্রামিং টিউটোরিয়াল</h1>
        <p className="home-hero-subtitle">ছোট উদাহরণ দেখে ধাপে ধাপে শেখো।</p>
        <p className="home-hero-author">
          প্রথমে ফলটা অনুমান করো। তারপর উত্তর খুলে কারণটা মিলিয়ে নাও।
        </p>

        <div className="home-hero-actions">
          <Link to="/course/js" className="w3-btn">
            JavaScript শেখা শুরু করো »
          </Link>

          <Link to="/try" className="w3-btn-outline">
            ▶ JS Playground
          </Link>

          {lastVisited && (
            <Link
              to={`/course/${lastVisited.courseId}/${lastVisited.slug}`}
              className="w3-btn-outline"
            >
              যেখান থেকে শেষ করেছিলে (Continue Reading)
              {lastVisitedCourse ? ` — ${lastVisitedCourse.shortLabel}` : ''}
            </Link>
          )}
        </div>

        <div className="home-progress">
          <div className="home-progress-header">
            <span>{totalChapters > 0 && totalCompleted === totalChapters
              ? '✓ সব কোর্স সম্পন্ন' : 'তোমার সামগ্রিক অগ্রগতি'}</span>
            <span>
              {totalCompleted} / {totalChapters} অধ্যায় সম্পন্ন ({progressPercent}%)
            </span>
          </div>
          <div
            className="home-progress-track"
            role="progressbar"
            aria-valuenow={totalCompleted}
            aria-valuemin={0}
            aria-valuemax={totalChapters}
            aria-label="সামগ্রিক পড়ার অগ্রগতি"
          >
            <div className="home-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </section>

      <PriceDemo />

      <section className="home-courses" aria-labelledby="courses-heading">
        <h2 id="courses-heading" className="content-h2">
          কোর্সসমূহ (All Courses)
        </h2>

        <div className="course-grid">
          {courses.map((course) => {
            const done = getCourseCompletedCount(course.id);
            const coursePercent =
              course.totalChapters > 0
                ? Math.min(100, Math.round((done / course.totalChapters) * 100))
                : 0;

            return (
              <article key={course.id} className="course-card">
                <div className="course-card-header">
                  <span className="course-card-icon" aria-hidden="true">
                    {course.icon}
                  </span>
                  <span className="course-card-badge">{course.shortLabel}</span>
                </div>

                <h3 className="course-card-title">
                  <Link to={`/course/${course.id}`}>{course.title}</Link>
                </h3>

                <p className="course-card-subtitle">{courseGoals[course.id]}</p>
                <p className="course-card-author">লেখক: {course.author}</p>

                <div className="course-card-meta">
                  {course.totalChapters} অধ্যায় · {course.totalParts} পর্ব
                </div>

                <div className="course-card-progress">
                  <div className="course-card-progress-header">
                    <span>{done === course.totalChapters ? '✓ কোর্স সম্পন্ন' : 'অগ্রগতি'}</span>
                    <span>
                      {done} / {course.totalChapters} সম্পন্ন
                    </span>
                  </div>
                  <div
                    className="home-progress-track"
                    role="progressbar"
                    aria-valuenow={done}
                    aria-valuemin={0}
                    aria-valuemax={course.totalChapters}
                    aria-label={`${course.shortLabel} অগ্রগতি`}
                  >
                    <div
                      className="home-progress-fill"
                      style={{ width: `${coursePercent}%` }}
                    />
                  </div>
                </div>

                <div className="course-card-footer">
                  <Link to={`/course/${course.id}`} className="w3-btn course-card-cta">
                    {done === course.totalChapters ? 'আবার পড়ো »' : done ? 'শেখা চালিয়ে যাও »' : 'শেখা শুরু করো »'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
