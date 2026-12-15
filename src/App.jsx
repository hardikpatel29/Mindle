import React, { useState, useCallback, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastList, ConfirmationModal } from './components/UI';
import { INITIAL_USER } from './data/mockData';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { DailyExperimentPage } from './pages/DailyExperimentPage';
import { ResultsPage } from './pages/ResultsPage';
import { ArchivePage } from './pages/ArchivePage';
import { ProfilePage } from './pages/ProfilePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';
import { AboutPage, PrivacyPage, TermsPage, ContactPage } from './pages/LegalPages';
import { initGA, pageview } from './utils/analytics';

const HASH_ROUTES = new Set(['admin', 'about', 'privacy', 'terms', 'contact', 'how-it-works']);

function getInitialPage() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return HASH_ROUTES.has(hash) ? hash : 'landing';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasEnteredName, setHasEnteredName] = useState(false);
  const [user, setUser] = useState(INITIAL_USER);
  const [todaySubmission, setTodaySubmission] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [infoModal, setInfoModal] = useState(null);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((page) => {
    setCurrentPage(page);
    if (HASH_ROUTES.has(page)) {
      window.history.replaceState(null, '', `#${page}`);
    } else if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_title: `Mindle - ${page}`,
        page_path: HASH_ROUTES.has(page) ? `/#${page}` : `/${page === 'landing' ? '' : page}`,
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (HASH_ROUTES.has(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = 'Mindle';
  }, [currentPage]);

  // Initialize Google Analytics once on mount.
  useEffect(() => {
    initGA();
  }, []);

  // Track virtual page views on client-side navigation.
  useEffect(() => {
    const path = currentPage === 'landing' ? '/' : `#${currentPage}`;
    const title = `Mindle · ${currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}`;
    pageview(path, title);
  }, [currentPage]);

  const handleAuthSuccess = ({ name, email }) => {
    setUser((prev) => ({ ...prev, name, email }));
    setIsAuthenticated(true);
    navigate('dashboard');
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    addToast('Signed out.');
    navigate('landing');
  };

  const handleDeleteAccount = () => {
    setIsAuthenticated(false);
    setTodaySubmission(null);
    setUser(INITIAL_USER);
    addToast('Your account has been deleted.');
    navigate('landing');
  };

  const handleCompleteExperiment = (submission) => {
    setTodaySubmission(submission);
    addToast('Today’s experiment submitted!');
  };

  const handleViewDiscovery = (label) => {
    setUser((prev) => ({
      ...prev,
      viewedDiscoveries: prev.viewedDiscoveries.includes(label)
        ? prev.viewedDiscoveries
        : [label, ...prev.viewedDiscoveries],
    }));
  };

  const handleShowInfo = (title) => {
    const copy = {
      'About Mindle':
        'Mindle is a daily social thinking experiment exploring how similar—and surprisingly different—human minds can be.',
      'Privacy Policy':
        'Your answers are aggregated anonymously to surface shared patterns and unexpected outliers. No personal identifiers are shown publicly.',
      'Terms of Use':
        'Mindle is designed for personal curiosity and respectful participation. Please keep submitted thoughts appropriate.',
      Contact: 'Have a word suggestion or feedback? Reach out at hello@mindle.app.',
    };
    setInfoModal({ title, description: copy[title] || '' });
  };

  const isLandingMinimal = currentPage === 'landing';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isLandingMinimal && (
        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          isAuthenticated={isAuthenticated}
          user={user}
          onSignOut={handleSignOut}
        />
      )}

      <main style={{ flex: 1 }}>
        {currentPage === 'landing' && (
          <LandingPage
            onNavigate={navigate}
            onShowInfo={handleShowInfo}
            todaySubmission={todaySubmission}
            initialName={hasEnteredName || isAuthenticated ? user.name : ''}
            onStartWithName={(playerName) => {
              setHasEnteredName(true);
              setUser((prev) => ({ ...prev, name: playerName }));
            }}
          />
        )}
        {currentPage === 'auth' && <AuthPage onAuthSuccess={handleAuthSuccess} onToast={addToast} />}
        {currentPage === 'dashboard' && (
          <DashboardPage user={user} todaySubmission={todaySubmission} onNavigate={navigate} />
        )}
        {currentPage === 'experiment' && (
          <DailyExperimentPage
            playerName={user.name}
            hasEnteredName={hasEnteredName || isAuthenticated}
            onSetPlayerName={(playerName) => {
              setHasEnteredName(true);
              setUser((prev) => ({ ...prev, name: playerName }));
            }}
            todaySubmission={todaySubmission}
            onCompleteExperiment={handleCompleteExperiment}
            onNavigate={navigate}
            onToast={addToast}
          />
        )}
        {currentPage === 'results' && (
          <ResultsPage todaySubmission={todaySubmission} onNavigate={navigate} />
        )}
        {currentPage === 'archive' && (
          <ArchivePage todaySubmission={todaySubmission} onNavigate={navigate} />
        )}
        {currentPage === 'profile' && (
          <ProfilePage user={user} todaySubmission={todaySubmission} onNavigate={navigate} />
        )}
        {currentPage === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {currentPage === 'settings' && (
          <SettingsPage
            user={user}
            onUpdateUser={(updates) => setUser((prev) => ({ ...prev, ...updates }))}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
            onToast={addToast}
          />
        )}
        {currentPage === 'admin' && (
          <AdminPage onNavigate={navigate} onToast={addToast} />
        )}
        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
        {currentPage === 'privacy' && <PrivacyPage onNavigate={navigate} />}
        {currentPage === 'terms' && <TermsPage onNavigate={navigate} />}
        {currentPage === 'contact' && <ContactPage onNavigate={navigate} onToast={addToast} />}
      </main>

      {!isLandingMinimal && <Footer onNavigate={navigate} onShowInfo={handleShowInfo} />}

      <ToastList toasts={toasts} onDismiss={dismissToast} />

      <ConfirmationModal
        open={Boolean(infoModal)}
        title={infoModal?.title || ''}
        description={infoModal?.description || ''}
        confirmLabel="Close"
        cancelLabel="Dismiss"
        onConfirm={() => setInfoModal(null)}
        onCancel={() => setInfoModal(null)}
      />
    </div>
  );
}
