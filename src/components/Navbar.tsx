import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { SearchEntry } from '../types/content';
import { useSearch } from '../hooks/useSearch';

export interface NavbarProps {
  searchEntries: SearchEntry[];
  completedCount: number;
  totalChapters: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

/**
 * Sticky W3Schools-style dark top navigation bar with live chapter search,
 * Playground link, reading progress pill, and theme toggle.
 */
export const Navbar: React.FC<NavbarProps> = ({
  searchEntries,
  completedCount,
  totalChapters,
  theme,
  onToggleTheme,
  onToggleSidebar,
  sidebarOpen,
}) => {
  const { query, setQuery, results } = useSearch(searchEntries);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const visibleResults = results.slice(0, 10);
  const showDropdown = dropdownOpen && query.trim().length > 0;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setQuery('');
      setDropdownOpen(false);
    } else if (event.key === 'Enter' && visibleResults.length > 0) {
      event.preventDefault();
      const first = visibleResults[0];
      setQuery('');
      setDropdownOpen(false);
      navigate(`/course/${first.courseId}/${first.slug}`);
    }
  };

  const handleSelectResult = () => {
    setQuery('');
    setDropdownOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="icon-btn hamburger-btn"
          aria-label="মেনু টগল করো"
          aria-expanded={sidebarOpen}
          onClick={onToggleSidebar}
        >
          ☰
        </button>
        <Link to="/" className="navbar-brand">
          <span>জাদুর শহর</span>
          <span className="brand-badge">DOCS</span>
        </Link>
      </div>

      <div className="navbar-search" ref={searchRef}>
        <input
          type="search"
          className="navbar-search-input"
          placeholder="অধ্যায় বা টপিক খুঁজো..."
          aria-label="অধ্যায় বা টপিক খুঁজো"
          value={query}
          onFocus={() => setDropdownOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setDropdownOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
        {showDropdown && (
          <div className="search-dropdown" role="listbox" aria-label="সার্চ ফলাফল">
            {visibleResults.length === 0 ? (
              <div className="search-empty">কোনো ফলাফল পাওয়া যায়নি</div>
            ) : (
              visibleResults.map((entry) => (
                <Link
                  key={`${entry.courseId}/${entry.slug}`}
                  to={`/course/${entry.courseId}/${entry.slug}`}
                  className="search-result-item"
                  onClick={handleSelectResult}
                >
                  <div className="search-result-top">
                    <span className="search-result-title">
                      {entry.label === entry.title
                        ? entry.title
                        : `${entry.label}: ${entry.title}`}
                    </span>
                    <span className="search-course-badge">{entry.courseShortLabel}</span>
                  </div>
                  <span className="search-result-part">{entry.partTitle}</span>
                </Link>
              ))
            )}
          </div>
        )}
      </div>

      <nav className="navbar-right" aria-label="প্রধান নেভিগেশন">
        <Link to="/try" className="navbar-link navbar-playground-link">
          ▶ Playground
        </Link>
        <span className="progress-pill" title="সম্পন্ন অধ্যায়">
          {completedCount}/{totalChapters} সম্পন্ন
        </span>
        <button
          type="button"
          className="icon-btn theme-toggle-btn"
          aria-label="থিম পরিবর্তন করো"
          title={theme === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </nav>
    </header>
  );
};
