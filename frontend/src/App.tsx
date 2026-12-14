import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { AppWorkspace } from './components/AppWorkspace';
import { LegalPage, LegalPageType } from './components/LegalPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { ManagementLoginPage } from './components/admin/ManagementLoginPage';
import { ProfileSettingsPage } from './components/ProfileSettingsPage';
import { DocsPage } from './components/DocsPage';
import { getSupabase, getOrCreateGuestId } from './lib/supabase';
import { UserProfile } from './types';

export type AppView = 'landing' | 'app' | 'docs' | 'manage' | 'manage-login' | 'settings' | LegalPageType;

const getInitialView = (): AppView => {
  if (typeof window === 'undefined') return 'landing';
  const path = window.location.pathname;
  const hash = window.location.hash;
  const search = window.location.search;

  // Auto-detect OAuth redirect (access_token, refresh_token, or code)
  if (
    hash.includes('access_token=') ||
    hash.includes('refresh_token=') ||
    hash.includes('type=recovery') ||
    search.includes('code=')
  ) {
    return 'app';
  }

  if (path === '/management-login' || path === '/management-login/' || path === '/admin-login') {
    return 'manage-login';
  }
  if (path === '/manage' || path.startsWith('/manage/') || path === '/admin' || path.startsWith('/admin/')) {
    return 'manage';
  }
  if (path === '/settings' || path === '/profile') {
    return 'settings';
  }
  if (path === '/app' || path === '/chat' || path.startsWith('/app/')) {
    return 'app';
  }
  if (path === '/docs' || path.startsWith('/docs/')) {
    return 'docs';
  }
  if (path === '/privacy') return 'privacy';
  if (path === '/terms') return 'terms';
  if (path === '/security') return 'security';

  // Root '/' and any unmatched path strictly renders the marketing Landing Page
  return 'landing';
};

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(getInitialView);
  const [user, setUser] = useState<UserProfile>({
    id: getOrCreateGuestId(),
    email: null,
    isGuest: true,
  });

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      if (p === '/management-login' || p === '/management-login/' || p === '/admin-login') {
        setCurrentView('manage-login');
      } else if (p === '/manage' || p.startsWith('/manage/') || p === '/admin' || p.startsWith('/admin/')) {
        setCurrentView('manage');
      } else if (p === '/settings' || p === '/profile') {
        setCurrentView('settings');
      } else if (p === '/app' || p === '/chat' || p.startsWith('/app/')) {
        setCurrentView('app');
      } else if (p === '/docs' || p.startsWith('/docs/')) {
        setCurrentView('docs');
      } else if (p === '/privacy') {
        setCurrentView('privacy');
      } else if (p === '/terms') {
        setCurrentView('terms');
      } else if (p === '/security') {
        setCurrentView('security');
      } else {
        setCurrentView('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Sync active session user & handle OAuth code exchange
    const supabase = getSupabase();
    let authSub: { unsubscribe: () => void } | null = null;
    if (supabase) {
      // Explicitly exchange OAuth code if present in URL
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      if (code) {
        supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
          if (!error && data?.session?.user) {
            setUser({
              id: data.session.user.id,
              email: data.session.user.email || null,
              isGuest: false,
            });
            window.history.replaceState({}, '', '/app');
            setCurrentView('app');
          }
        }).catch(() => {
          // Handled by onAuthStateChange fallback
        });
      }

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || null,
            isGuest: false,
          });
        }
      });

      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || null,
            isGuest: false,
          });
          // Clean up OAuth query parameters/hash and switch to /app
          if (
            window.location.hash.includes('access_token=') ||
            window.location.hash.includes('refresh_token=') ||
            window.location.search.includes('code=')
          ) {
            window.history.replaceState({}, '', '/app');
            setCurrentView('app');
          }
        } else if (event === 'SIGNED_OUT') {
          setUser({
            id: getOrCreateGuestId(),
            email: null,
            isGuest: true,
          });
        }
      });
      authSub = data.subscription;
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (authSub) authSub.unsubscribe();
    };
  }, []);

  const navigateToApp = () => {
    window.history.pushState({}, '', '/app');
    setCurrentView('app');
  };

  const navigateToSettings = () => {
    window.history.pushState({}, '', '/settings');
    setCurrentView('settings');
  };

  const navigateToManage = () => {
    window.history.pushState({}, '', '/manage');
    setCurrentView('manage');
  };

  const navigateToManageLogin = () => {
    window.history.pushState({}, '', '/management-login');
    setCurrentView('manage-login');
  };

  const navigateToLanding = () => {
    sessionStorage.setItem('zorvik_visited_session', 'true');
    window.history.pushState({}, '', '/');
    setCurrentView('landing');
  };

  const navigateToLegal = (type: LegalPageType) => {
    window.history.pushState({}, '', `/${type}`);
    setCurrentView(type);
  };

  const navigateToDocs = () => {
    window.history.pushState({}, '', '/docs');
    setCurrentView('docs');
  };

  if (currentView === 'manage-login') {
    return (
      <ManagementLoginPage
        onLoginSuccess={(_token, _email) => {
          navigateToManage();
        }}
        onNavigateHome={navigateToLanding}
      />
    );
  }

  if (currentView === 'manage') {
    return (
      <AdminLayout
        onNavigateHome={navigateToLanding}
        onNavigateApp={navigateToApp}
        onNavigateLogin={navigateToManageLogin}
      />
    );
  }

  if (currentView === 'settings') {
    return (
      <ProfileSettingsPage
        user={user}
        onNavigateBack={navigateToApp}
        onNavigateHome={navigateToLanding}
      />
    );
  }

  if (currentView === 'app') {
    return (
      <AppWorkspace
        onNavigateHome={navigateToLanding}
        onNavigateSettings={navigateToSettings}
      />
    );
  }

  if (currentView === 'privacy' || currentView === 'terms' || currentView === 'security') {
    return (
      <LegalPage
        type={currentView}
        onNavigateHome={navigateToLanding}
        onLaunchApp={navigateToApp}
        onNavigateLegal={navigateToLegal}
      />
    );
  }

  if (currentView === 'docs') {
    return (
      <DocsPage
        onNavigateHome={navigateToLanding}
        onLaunchApp={navigateToApp}
      />
    );
  }

  return (
    <LandingPage
      onLaunchApp={navigateToApp}
      onNavigateDocs={navigateToDocs}
      onNavigateLegal={navigateToLegal}
      onNavigateAdmin={navigateToManage}
    />
  );
};

export default App;
