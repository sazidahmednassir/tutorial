import React, { useMemo, useState } from 'react';
import { examples } from '../lessons';
import { ProgressCheck } from './ProgressCheck';
import { Link } from 'react-router-dom';
import type { CourseId, TocData } from '../types/content';

export interface SidebarProps {
  toc: TocData | null;
  courseId?: CourseId;
  courseTitle?: string;
  currentSlug?: string;
  isCompleted: (slug: string) => boolean;
  isPartial?: (slug: string) => boolean;
  toggleComplete: (slug: string) => void;
  open: boolean;
  collapsed?: boolean;
  onClose: () => void;
}

/**
 * Collapsible W3Schools-style left tutorial sidebar grouped by book Parts,
 * with instant chapter filtering, active state highlight, and completion checkmarks.
 */
export const Sidebar: React.FC<SidebarProps> = ({
  toc,
  courseId = 'js',
  courseTitle,
  currentSlug,
  isCompleted,
  isPartial,
  toggleComplete,
  open,
  collapsed = false,
  onClose,
}) => {
  const [filter, setFilter] = useState('');
  const activeCourseTitle = courseTitle ?? toc?.bookTitle;

  const filteredParts = useMemo(() => {
    if (!toc) return [];
    const normalized = filter.trim().toLowerCase();
    if (!normalized) return toc.parts;

    return toc.parts
      .map((part) => {
        const partMatches =
          part.title.toLowerCase().includes(normalized) ||
          part.number.toLowerCase().includes(normalized);
        const chapters = partMatches
          ? part.chapters
          : part.chapters.filter(
              (ch) =>
                ch.title.toLowerCase().includes(normalized) ||
                ch.label.toLowerCase().includes(normalized) ||
                ch.slug.toLowerCase().includes(normalized) ||
                examples[courseId][ch.slug]?.[0].toLowerCase().includes(normalized)
            );
        return { ...part, chapters };
      })
      .filter((part) => part.chapters.length > 0);
  }, [toc, courseId, filter]);

  return (
    <>
      {open && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onClose}
        />
      )}
      <aside
        className={`sidebar${open ? ' sidebar-open' : ''}${collapsed ? ' sidebar-collapsed' : ''}`}
        aria-label="অধ্যায় তালিকা"
      >
        {activeCourseTitle && (
          <div className="sidebar-course-header">
            <span className="sidebar-course-title">{activeCourseTitle}</span>
          </div>
        )}
        <div className="sidebar-filter-wrap">
          <input
            type="search"
            className="sidebar-filter"
            placeholder="অধ্যায় ফিল্টার করো..."
            aria-label="অধ্যায় ফিল্টার করো"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        <nav className="sidebar-nav">
          {!toc ? (
            <div className="sidebar-empty">অধ্যায় লোড হচ্ছে...</div>
          ) : filteredParts.length === 0 ? (
            <div className="sidebar-empty">কোনো অধ্যায় মেলেনি</div>
          ) : (
            filteredParts.map((part) => (
              <div key={part.id} className="sidebar-part">
                <div className="sidebar-part-title">
                  {part.number}: {part.title}
                </div>
                <ul className="sidebar-chapter-list">
                  {part.chapters.map((ch) => {
                    const isActive = ch.slug === currentSlug;
                    const completed = isCompleted(ch.slug);
                    const displayLabel =
                      ch.label === ch.title ? ch.title : `${ch.label}: ${ch.title}`;

                    return (
                      <li key={ch.id} className="sidebar-chapter">
                        <ProgressCheck
                          label={`মেনুতে ${displayLabel} সম্পন্ন`}
                          checked={completed}
                          partial={isPartial?.(ch.slug)}
                          onToggle={() => toggleComplete(ch.slug)}
                        />
                        <Link
                          to={`/course/${courseId}/${ch.slug}`}
                          className={`sidebar-link${isActive ? ' active' : ''}`}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={onClose}
                        >
                          <span className="sidebar-link-text">{displayLabel.replaceAll('`', '')}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </nav>
      </aside>
    </>
  );
};
