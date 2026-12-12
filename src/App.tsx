import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useMatch } from 'react-router-dom';
import type { TryItPayload } from './components/CodeExampleCard';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { TryItRunner } from './components/TryItRunner';
import { useProgress } from './hooks/useProgress';
import { useTheme } from './hooks/useTheme';
import { ChapterPage } from './pages/ChapterPage';
import { HomePage } from './pages/HomePage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { getAllChapters, type SearchEntry, type TocData } from './types/content';

/**
 * Router-agnostic application shell containing Navbar, Sidebar, page routes,
 * and the global TryItRunner modal. Exported separately for testing with MemoryRouter.
 */
export const AppContent: React.FC = () => {
  const [toc, setToc] = useState<TocData | null>(null);
  const [searchEntries, setSearchEntries] = useState<SearchEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tryItPayload, setTryItPayload] = useState<TryItPayload | null>(null);

  const { theme, toggleTheme } = useTheme();
  const { completedSlugs, lastVisitedSlug, isCompleted, toggleComplete, markVisited } =
    useProgress();

  const chapterMatch = useMatch('/chapter/:slug');
  const currentSlug = chapterMatch?.params.slug;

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
        const [tocRes, searchRes] = await Promise.all([
          fetch('/data/toc.json', { signal: controller.signal }),
          fetch('/data/search-index.json', { signal: controller.signal }),
        ]);

        if (!tocRes.ok) {
          throw new Error(`Failed to load table of contents (${tocRes.status})`);
        }

        const tocData = (await tocRes.json()) as TocData;
        const searchData = searchRes.ok ? ((await searchRes.json()) as SearchEntry[]) : [];

        if (!cancelled && !controller.signal.aborted) {
          setToc(tocData);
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

  const allChapters = toc ? getAllChapters(toc) : [];
  const firstChapterSlug = allChapters[0]?.slug ?? 'intro';
  const totalChapters = toc?.totalChapters ?? allChapters.length;

  return (
    <div className="app-shell">
      <Navbar
        searchEntries={searchEntries}
        completedCount={completedSlugs.length}
        totalChapters={totalChapters}
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        sidebarOpen={sidebarOpen}
      />

      <div className="app-body">
        <Sidebar
          toc={toc}
          currentSlug={currentSlug}
          isCompleted={isCompleted}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  toc={toc}
                  loading={dataLoading}
                  error={dataError}
                  onRetry={handleRetryData}
                  completedSlugs={completedSlugs}
                  lastVisitedSlug={lastVisitedSlug}
                  isCompleted={isCompleted}
                />
              }
            />
            <Route
              path="/chapter/:slug"
              element={
                <ChapterPage
                  isCompleted={isCompleted}
                  toggleComplete={toggleComplete}
                  markVisited={markVisited}
                  onTryIt={setTryItPayload}
                  firstChapterSlug={firstChapterSlug}
                />
              }
            />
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
            <TryItRunner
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
