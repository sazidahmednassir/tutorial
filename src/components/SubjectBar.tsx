import React from 'react';
import { Link } from 'react-router-dom';
import type { CourseId, CourseMeta } from '../types/content';

export interface SubjectBarProps {
  courses: CourseMeta[];
  activeCourseId?: CourseId | null;
  isPlayground?: boolean;
}

/**
 * Classic W3Schools-style dark horizontal subject bar directly beneath the
 * sticky top navbar for switching between courses and the JS Playground.
 */
export const SubjectBar: React.FC<SubjectBarProps> = ({
  courses,
  activeCourseId = null,
  isPlayground = false,
}) => {
  return (
    <nav className="subject-bar" aria-label="কোর্স নেভিগেশন">
      <div className="subject-bar-inner">
        {courses.map((course) => {
          const isActive = !isPlayground && activeCourseId === course.id;
          return (
            <Link
              key={course.id}
              to={`/course/${course.id}`}
              className={`subject-bar-item${isActive ? ' active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="subject-bar-icon" aria-hidden="true">
                {course.icon}
              </span>{' '}
              <span>{course.shortLabel.toUpperCase()}</span>
            </Link>
          );
        })}

        <Link
          to="/try"
          className={`subject-bar-item subject-bar-playground${isPlayground ? ' active' : ''}`}
          aria-current={isPlayground ? 'page' : undefined}
        >
          <span className="subject-bar-icon" aria-hidden="true">
            ▶
          </span>{' '}
          <span>PLAYGROUND</span>
        </Link>
      </div>
    </nav>
  );
};
