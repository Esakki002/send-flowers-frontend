import React, { Suspense, lazy } from 'react';
import './styles/gift-polish.css';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import Home from './pages/Home';
import { ThemeProvider } from './context/ThemeContext';

const Receiver = lazy(() => import('./pages/Receiver'));
const SampleRose = lazy(() => import('./pages/SampleRose'));
const OccasionLanding = lazy(() => import('./pages/OccasionLanding'));

// Helper component to sync URL language prefix with i18n
const LanguageSync: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  // Expected URL: /en/... or /ta/...
  const match = location.pathname.match(/^\/(en|ta)(\/|$)/);
  const lang = match ? match[1] : 'en';
  React.useEffect(() => {
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang]);

  // Keep search indexing policy correct on client-side navigation as well.
  React.useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    const publicPage = /^\/(?:en|ta)?$/.test(path)
      || /^\/(?:en\/|ta\/)?demo\/rose$/.test(path)
      || /^\/(?:en\/|ta\/)?occasions\/(?:birthday|anniversary|apology|valentine|christmas)$/.test(path);
    let robots = document.getElementById('sf-private-robots') as HTMLMetaElement | null;
    if (publicPage) robots?.remove();
    else {
      if (!robots) {
        robots = document.createElement('meta');
        robots.id = 'sf-private-robots';
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex, nofollow, nosnippet';
    }
  }, [location.pathname]);
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <I18nextProvider i18n={i18n}>
        <Router>
          <LanguageSync>
            <Suspense fallback={<div className="min-h-screen bg-[var(--background)] flex items-center justify-center" />}>
              <Routes>
                {/* Home Landing Pages */}
                <Route path="/" element={<Home />} />
                <Route path="/en" element={<Home />} />
                <Route path="/ta" element={<Home />} />

                {/* Multi-segment sample routes cannot shadow a real single-segment card ID. */}
                <Route path="/demo/rose" element={<SampleRose />} />
                <Route path="/en/demo/rose" element={<SampleRose />} />
                <Route path="/ta/demo/rose" element={<SampleRose />} />

                {/* Static occasion pages have a matching SPA fallback for hosts that rewrite requests. */}
                <Route path="/occasions/:slug" element={<OccasionLanding />} />
                <Route path="/en/occasions/:slug" element={<OccasionLanding />} />
                <Route path="/ta/occasions/:slug" element={<OccasionLanding />} />

                {/* Receiver Pages (both legacy /c/:id and simple /:id, e.g. /sandal) */}
                <Route path="/c/:id" element={<Receiver />} />
                <Route path="/:lang/c/:id" element={<Receiver />} />
                <Route path="/:id" element={<Receiver />} />

                {/* Fallback to redirect unknown routes to / */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </LanguageSync>
        </Router>
      </I18nextProvider>
    </ThemeProvider>
  );
};

export default App;
