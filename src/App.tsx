import React, { useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useMatch,
  useParams,
} from 'react-router-dom';
import type { TryItPayload } from './components/CodeExampleCard';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { SubjectBar } from './components/SubjectBar';
import { CodeRunner } from './components/CodeRunner';
import { useCourseToc } from './hooks/useCourseToc';
import { useProgress } from './hooks/useProgress';
import { useTheme } from './hooks/useTheme';
import { ChapterPage } from './pages/ChapterPage';
import { CoursePage } from './pages/CoursePage';
import { HomePage } from './pages/HomePage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import {
  isValidCourseId,
  type CourseId,
  type CourseMeta,
  type CoursesManifest,
  type SearchEntry,
} from './types/content';

const LegacyChapterRedirect: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/course/js/${slug ?? ''}`} replace />;
};

/**
 * Router-agnostic multi-course application shell containing Navbar, SubjectBar,
 * Sidebar, page routes, and the global CodeRunner modal. Exported separately
 * for testing with MemoryRouter.
 */
export const AppContent: React.FC = () => {
  const [courses, setCourses] = useState<CourseMeta[]>([]);
  const [searchEntries, setSearchEntries] = useState<SearchEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tryItPayload, setTryItPayload] = useState<TryItPayload | null>(null);

  const handleToggleSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setSidebarOpen((open) => !open);
    } else {
      setSidebarCollapsed((collapsed) => !collapsed);
    }
  }, []);

  const { theme, toggleTheme } = useTheme();
  const {
    completedSlugs,
    lastVisited,
    isCompleted,
    toggleComplete,
    getCheckedTopics,
    toggleTopic,
    saveFailed,
    markVisited,
    getCourseCompletedCount,
  } = useProgress();

  const courseMatch = useMatch('/course/:courseId');
  const courseChapterMatch = useMatch('/course/:courseId/:slug');
  const legacyChapterMatch = useMatch('/chapter/:slug');
  const playgroundMatch = useMatch('/try');

  const rawRouteCourseId =
    courseChapterMatch?.params.courseId ?? courseMatch?.params.courseId;
  const routeCourseId: CourseId | null = isValidCourseId(rawRouteCourseId)
    ? rawRouteCourseId
    : null;
  const isPlayground = Boolean(playgroundMatch);
  const routeSlug =
    courseChapterMatch?.params.slug ?? legacyChapterMatch?.params.slug;

  const sidebarCourseId: CourseId =
    routeCourseId ?? (legacyChapterMatch ? 'js' : lastVisited?.courseId ?? 'js');

  const {
    toc,
    loading: tocLoading,
    error: tocError,
    retry: retryToc,
  } = useCourseToc(sidebarCourseId);

  const handleRetryData = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function loadAppData(): Promise<void> {
      setDataLoading(true);
      setDataError(null);

      try {
        const [coursesRes, searchRes] = await Promise.all([
          fetch('/data/courses.json', { signal: controller.signal }),
          fetch('/data/search-index.json', { signal: controller.signal }),
        ]);

        if (!coursesRes.ok) {
          throw new Error(`Failed to load courses manifest (${coursesRes.status})`);
        }

        const manifest = (await coursesRes.json()) as CoursesManifest;
        const searchData = searchRes.ok
          ? ((await searchRes.json()) as SearchEntry[])
          : [];

        if (!cancelled && !controller.signal.aborted) {
          setCourses(manifest.courses ?? []);
          setSearchEntries(searchData);
          setDataLoading(false);
        }
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        if (err instanceof Error && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Failed to load site data';
        setDataError(message);
        setDataLoading(false);
      }
    }

    void loadAppData();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryCount]);

  useEffect(() => {
    if (!tryItPayload) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTryItPayload(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tryItPayload]);

  const totalChapters = courses.reduce((sum, course) => sum + course.totalChapters, 0);
  const totalCompleted = completedSlugs.length;
  const activeCourseMeta = courses.find((course) => course.id === sidebarCourseId);

  return (
    <div className="app-shell">
      <Navbar
        searchEntries={searchEntries}
        completedCount={totalCompleted}
        totalChapters={totalChapters}
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleSidebar={handleToggleSidebar}
        sidebarOpen={
          typeof window !== 'undefined' && window.innerWidth <= 900
            ? sidebarOpen
            : !sidebarCollapsed
        }
      />

      <SubjectBar
        courses={courses}
        activeCourseId={routeCourseId}
        isPlayground={isPlayground}
      />

      <div className="app-body">
        <Sidebar
          key={sidebarCourseId}
          courseId={sidebarCourseId}
          courseTitle={activeCourseMeta?.title}
          toc={toc}
          currentSlug={routeSlug}
          isCompleted={(slug) => isCompleted(sidebarCourseId, slug)}
          isPartial={(slug) => getCheckedTopics(sidebarCourseId, slug).length > 0}
          toggleComplete={(slug) => toggleComplete(sidebarCourseId, slug)}
          open={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="main-content">
          {saveFailed && (
            <p className="content-container progress-warning" role="alert">
              এই ব্রাউজারে অগ্রগতি সেভ করা যাচ্ছে না। পাতা আবার খুললে নতুন টিকগুলো হারিয়ে যেতে পারে।
            </p>
          )}
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  courses={courses}
                  loading={dataLoading}
                  error={dataError}
                  onRetry={handleRetryData}
                  lastVisited={lastVisited}
                  getCourseCompletedCount={getCourseCompletedCount}
                  totalCompleted={totalCompleted}
                  totalChapters={totalChapters}
                />
              }
            />
            <Route
              path="/course/:courseId"
              element={
                <CoursePage
                  courses={courses}
                  coursesLoading={dataLoading}
                  toc={toc}
                  tocLoading={tocLoading}
                  tocError={tocError}
                  onRetryToc={retryToc}
                  isCompleted={isCompleted}
                  toggleComplete={toggleComplete}
                  getCheckedTopics={getCheckedTopics}
                  getCourseCompletedCount={getCourseCompletedCount}
                />
              }
            />
            <Route
              path="/course/:courseId/:slug"
              element={
                <ChapterPage
                  courses={courses}
                  isCompleted={isCompleted}
                  toggleComplete={toggleComplete}
                  getCheckedTopics={getCheckedTopics}
                  toggleTopic={toggleTopic}
                  markVisited={markVisited}
                  onTryIt={setTryItPayload}
                />
              }
            />
            <Route path="/chapter/:slug" element={<LegacyChapterRedirect />} />
            <Route path="/try" element={<PlaygroundPage />} />
            <Route
              path="*"
              element={
                <div className="content-container">
                  <div className="status-banner status-not-found">
                    <h1>৪০৪ — পেজটি পাওয়া যায়নি</h1>
                    <p>তুমি যে ঠিকানায় এসেছো তা জাদুর শহরে খুঁজে পাওয়া যায়নি।</p>
                    <div className="status-actions">
                      <Link to="/" className="w3-btn">
                        হোমে ফিরে যাও
                      </Link>
                    </div>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>
      </div>

      {tryItPayload && (
        <div
          className="tryit-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Try it Yourself"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setTryItPayload(null);
            }
          }}
        >
          <div className="tryit-modal-dialog">
            <CodeRunner
              initialCode={tryItPayload.code}
              language={tryItPayload.language}
              runtime={tryItPayload.runtime}
              onClose={() => setTryItPayload(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <AppContent />
  </BrowserRouter>
);

export default App;
