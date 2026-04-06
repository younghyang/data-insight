import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { UploadInterface } from './components/UploadInterface';
import { PerformanceReport } from './components/PerformanceReportUpdated';
import AuthCallback from './pages/auth-callback';
import { GoogleOAuthSetup } from './components/GoogleOAuthSetup';
import { Toaster } from './components/ui/sonner';
import { OverlayComponentsDemo } from './components/OverlayComponentsDemo';
import { DesignShowcase } from './components/DesignShowcase';
import { AdminPanel } from './components/AdminPanel';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { Settings } from './components/Settings';
import { TermsOfService } from './components/TermsOfService';
import { HowItWorks } from './components/HowItWorks';
import { GoogleTagManager } from './components/GoogleTagManager';
import { OAuthFileProcessor } from './components/OAuthFileProcessor';
import { DashboardLoader } from './components/DashboardLoader';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { isMobile } from './utils/mobile';
import { NotificationProvider } from './contexts/NotificationContext';
import { CollaborationProvider } from './contexts/CollaborationContext';
import { getSupabaseClient } from './utils/supabase/client';
import type { User } from '@supabase/supabase-js';
import faviconImage from 'figma:asset/a87437693c8bbc16b9c48fc17d93f37f9a4decd3.png';

// App v1.20.1 - AUTH LOOP AUDIT: Comprehensive logging to track all sign-in triggers
// Build timestamp: 2026-03-16

// 🔍 PERSISTENT LOGGING - Survives page reloads
const logToPersistentStorage = (message: string, data?: any) => {
  const logs = JSON.parse(sessionStorage.getItem('auth_debug_logs') || '[]');
  logs.push({
    timestamp: new Date().toISOString(),
    message,
    data
  });
  // Keep only last 50 logs
  if (logs.length > 50) logs.shift();
  sessionStorage.setItem('auth_debug_logs', JSON.stringify(logs));
  console.log(message, data || '');
};

// 🔍 View persistent logs
(window as any).viewAuthLogs = () => {
  const logs = JSON.parse(sessionStorage.getItem('auth_debug_logs') || '[]');
  console.table(logs);
  return logs;
};

(window as any).clearAuthLogs = () => {
  sessionStorage.removeItem('auth_debug_logs');
  console.log('✅ Auth logs cleared');
};

console.log('🔍 To view persistent logs: viewAuthLogs()');
console.log('🔍 To clear logs: clearAuthLogs()');

logToPersistentStorage('🔄 [PAGE LOAD] App.tsx loaded', {
  pathname: window.location.pathname,
  search: window.location.search,
  hash: window.location.hash
});

// 🚨 CRITICAL: Restore OAuth flags SYNCHRONOUSLY before React renders
// This runs IMMEDIATELY when the module loads, before any React code
const restoreOAuthFlags = () => {
  const localStorageBackup = localStorage.getItem('oauth_redirect_flags');
  
  if (localStorageBackup) {
    try {
      const flags = JSON.parse(localStorageBackup);
      const age = Date.now() - flags.timestamp;
      const fiveMinutes = 5 * 60 * 1000;
      
      // Only restore flags if they're less than 5 minutes old
      if (age < fiveMinutes) {
        // Restore to sessionStorage
        sessionStorage.setItem('redirectAfterAuth', flags.redirectAfterAuth);
        sessionStorage.setItem('proceedWithAnalysisAfterAuth', flags.proceedWithAnalysisAfterAuth);
        sessionStorage.setItem('oauthInitiatedFrom', flags.oauthInitiatedFrom);
        
        console.log('🔄 [SYNC] Restored OAuth flags from localStorage backup (age: ' + Math.round(age/1000) + 's)', flags);
      } else {
        console.log('⏰ [SYNC] OAuth flags expired (age: ' + Math.round(age/1000) + 's), clearing');
      }
    } catch (e) {
      console.error('❌ [SYNC] Failed to parse oauth_redirect_flags:', e);
    }
    
    // Always clean up localStorage after checking
    localStorage.removeItem('oauth_redirect_flags');
  }
};

// 🚨 RUN THIS IMMEDIATELY
restoreOAuthFlags();

// 🔍 CAPTURE THE EXACT URL WE LANDED ON (before any processing)
const captureOriginalUrl = () => {
  const originalUrl = {
    href: window.location.href,
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
    timestamp: new Date().toISOString()
  };
  
  // Store in sessionStorage so we can review it later
  if (!sessionStorage.getItem('oauth_landing_url')) {
    sessionStorage.setItem('oauth_landing_url', JSON.stringify(originalUrl));
    console.log('📸 [CAPTURE] Original landing URL captured:', originalUrl);
  }
  
  return originalUrl;
};

// Capture immediately
const landingUrl = captureOriginalUrl();

// 🚨 DIAGNOSTIC: Log URL details to see what Google OAuth is returning
console.log('🔍 [App Load] URL Details:', {
  pathname: window.location.pathname,
  search: window.location.search,
  hash: window.location.hash,
  fullURL: window.location.href
});

//  Diagnostic tools for debugging OAuth flow
(window as any).checkOAuthFlags = () => {
  const sessionFlags = {
    redirectAfterAuth: sessionStorage.getItem('redirectAfterAuth'),
    proceedWithAnalysisAfterAuth: sessionStorage.getItem('proceedWithAnalysisAfterAuth'),
    oauthInitiatedFrom: sessionStorage.getItem('oauthInitiatedFrom')
  };
  
  const localStorageBackup = localStorage.getItem('oauth_redirect_flags');
  const localFlags = localStorageBackup ? JSON.parse(localStorageBackup) : null;
  
  console.log('📋 OAuth Flags Status:');
  console.log('  SessionStorage:', sessionFlags);
  console.log('  LocalStorage Backup:', localFlags);
  
  return { sessionFlags, localFlags };
};

(window as any).viewLandingUrl = () => {
  const landingUrl = sessionStorage.getItem('oauth_landing_url');
  if (landingUrl) {
    const parsed = JSON.parse(landingUrl);
    console.log('📸 Original Landing URL:', parsed);
    return parsed;
  } else {
    console.log('ℹ️ No landing URL captured');
    return null;
  }
};

console.log('🔍 DIAGNOSTIC: To check OAuth flags, run: checkOAuthFlags()');
console.log('🔍 DIAGNOSTIC: To view landing URL, run: viewLandingUrl()');
console.log('🔐 Admin Panel: Press Ctrl+Shift+A (Cmd+Shift+A on Mac) or navigate to /admin');

type AppState = 'landing' | 'upload' | 'results' | 'sample' | 'google-callback' | 'overlay-demo' | 'design-showcase' | 'admin' | 'privacy' | 'settings' | 'terms' | 'dashboard' | 'auth-callback' | 'oauth-processing' | 'how-it-works';

export default function App() {
  // Set document title and favicon
  React.useEffect(() => {
    // Set the page title
    document.title = 'DataInsight - Meeting Prep';

    // Remove any existing favicons first
    const existingFavicons = document.querySelectorAll("link[rel*='icon']");
    existingFavicons.forEach(icon => icon.remove());

    // Create a larger favicon by upscaling the image using canvas
    const img = new Image();
    img.onload = () => {
      // Create canvas for different sizes
      const createFavicon = (size: number) => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Use high-quality image smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          // Draw the image scaled up to fill the canvas
          ctx.drawImage(img, 0, 0, size, size);
        }
        return canvas.toDataURL('image/png');
      };

      // Create multiple sizes
      const favicon16 = createFavicon(16);
      const favicon32 = createFavicon(32);
      const favicon48 = createFavicon(48);
      const favicon96 = createFavicon(96);
      const favicon180 = createFavicon(180);

      // Standard favicons
      const link16 = document.createElement('link');
      link16.rel = 'icon';
      link16.type = 'image/png';
      link16.sizes = '16x16';
      link16.href = favicon16;
      
      const link32 = document.createElement('link');
      link32.rel = 'icon';
      link32.type = 'image/png';
      link32.sizes = '32x32';
      link32.href = favicon32;
      
      const link48 = document.createElement('link');
      link48.rel = 'icon';
      link48.type = 'image/png';
      link48.sizes = '48x48';
      link48.href = favicon48;

      const link96 = document.createElement('link');
      link96.rel = 'icon';
      link96.type = 'image/png';
      link96.sizes = '96x96';
      link96.href = favicon96;
      
      // Apple touch icon (shows up larger in some contexts)
      const appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      appleIcon.sizes = '180x180';
      appleIcon.href = favicon180;
      
      // Default favicon (use the largest size for best quality)
      const linkDefault = document.createElement('link');
      linkDefault.rel = 'icon';
      linkDefault.type = 'image/png';
      linkDefault.href = favicon96;
      
      document.getElementsByTagName('head')[0].appendChild(link16);
      document.getElementsByTagName('head')[0].appendChild(link32);
      document.getElementsByTagName('head')[0].appendChild(link48);
      document.getElementsByTagName('head')[0].appendChild(link96);
      document.getElementsByTagName('head')[0].appendChild(appleIcon);
      document.getElementsByTagName('head')[0].appendChild(linkDefault);
      
      console.log('✅ Document title and enlarged favicon updated');
    };
    
    img.src = faviconImage;
  }, []);

  const [currentState, setCurrentState] = useState<AppState>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pathname = window.location.pathname;
    
    console.log('🔍 [App.tsx] Initial state detection - pathname:', pathname);
    
    // 🚨 CRITICAL: If OAuth params detected on /dashboard, show processing state immediately
    const hasOAuthCode = window.location.search.includes('code=');
    const hasAccessToken = window.location.hash.includes('access_token');
    
    if ((hasOAuthCode || hasAccessToken) && pathname === '/dashboard') {
      console.log('✅ [App.tsx] OAuth params detected on /dashboard - initial state: oauth-processing');
      return 'oauth-processing';
    }
    
    // Check if we're accessing a shared report link (/report/{slug})
    if (pathname.startsWith('/report/')) {
      console.log('✅ [App.tsx] Initial state: dashboard (shared link)');
      return 'dashboard';
    }
    // Check if we're showing dashboard
    if (pathname === '/dashboard') {
      console.log('✅ [App.tsx] Initial state: dashboard');
      return 'dashboard';
    }
    // Check if we're showing upload page
    if (pathname === '/upload') {
      console.log('✅ [App.tsx] Initial state: upload');
      return 'upload';
    }
    // Check if we're showing admin panel
    if (pathname === '/admin') {
      console.log('✅ [App.tsx] Initial state: admin');
      return 'admin';
    }
    // Check if we're showing settings
    if (pathname === '/settings') {
      console.log('✅ [App.tsx] Initial state: settings');
      return 'settings';
    }
    // Check if we're showing privacy policy
    if (pathname === '/privacy') {
      console.log('✅ [App.tsx] Initial state: privacy');
      return 'privacy';
    }
    // Check if we're showing terms of service
    if (pathname === '/terms') {
      console.log('✅ [App.tsx] Initial state: terms');
      return 'terms';
    }
    // Check if we're showing design showcase
    if (pathname === '/designs') {
      console.log('✅ [App.tsx] Initial state: design-showcase');
      return 'design-showcase';
    }
    // Check if we're showing How It Works page
    if (pathname === '/how-it-works') {
      console.log('✅ [App.tsx] Initial state: how-it-works');
      return 'how-it-works';
    }
    // Check if we're showing overlay demo
    if (pathname === '/overlay-demo') {
      console.log('✅ [App.tsx] Initial state: overlay-demo')
      return 'overlay-demo';
    }
    // Check if we're on the OAuth callback page
    if (pathname === '/auth/callback') {
      console.log('✅ [App.tsx] Initial state: auth-callback');
      return 'auth-callback';
    }
    // Check if we're returning from Google OAuth to a different callback page
    if (pathname === '/google-callback' || (hasOAuthCode && pathname !== '/upload')) {
      console.log('✅ [App.tsx] Initial state: google-callback');
      return 'google-callback';
    }
    
    console.log('✅ [App.tsx] Initial state: landing (default)');
    return 'landing';
  });
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  // 🔐 GLOBAL AUTH STATE - Fix authentication loop
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 🔐 Initialize auth state on mount and subscribe to changes
  useEffect(() => {
    const supabase = getSupabaseClient();
    
    console.log('🔐 [App.tsx] Initializing global auth state...');
    console.log('🔍 [OAUTH DEBUG] Current URL on auth init:', {
      href: window.location.href,
      pathname: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
      hasCode: window.location.search.includes('code='),
      hasAccessToken: window.location.hash.includes('access_token')
    });
    
    // 🔍 CHECK LOCALSTORAGE FOR SESSION
    const storageKey = `sb-lijoluypkugpsjouhugy-auth-token`;
    const storedSession = localStorage.getItem(storageKey);
    console.log('🔍 [OAUTH DEBUG] LocalStorage session:', {
      key: storageKey,
      hasSession: !!storedSession,
      sessionPreview: storedSession ? storedSession.substring(0, 100) + '...' : null
    });
    
    // Get initial session
    const initAuth = async () => {
      try {
        console.log('🔍 [OAUTH DEBUG] Calling getSession()...');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        console.log('🔍 [OAUTH DEBUG] getSession() result:', {
          hasSession: !!session,
          hasUser: !!session?.user,
          email: session?.user?.email,
          error: error?.message
        });
        
        if (error) {
          console.error('❌ [App.tsx] Error getting initial session:', error);
          setUser(null);
          setAuthLoading(false);
          return;
        }
        
        if (session?.user) {
          console.log('✅ [App.tsx] Initial session found:', {
            email: session.user.email,
            userId: session.user.id
          });
          logToPersistentStorage('✅ [INITIAL_SESSION] Session found on page load', {
            email: session.user.email,
            userId: session.user.id,
            pathname: window.location.pathname
          });
          setUser(session.user);
        } else {
          console.log('ℹ️ [App.tsx] No initial session found');
          logToPersistentStorage('❌ [INITIAL_SESSION] No session found on page load', {
            pathname: window.location.pathname,
            hasOAuthParams: window.location.search.includes('code=') || window.location.hash.includes('access_token'),
            hasStoredSession: !!storedSession
          });
          setUser(null);
        }
        
        setAuthLoading(false);
      } catch (error) {
        console.error('❌ [App.tsx] Exception in initAuth:', error);
        setUser(null);
        setAuthLoading(false);
      }
    };
    
    initAuth();
    
    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 [App.tsx] Global auth state change:', {
        event,
        hasUser: !!session?.user,
        email: session?.user?.email
      });
      
      logToPersistentStorage(`🔐 [AUTH_EVENT] ${event}`, {
        hasUser: !!session?.user,
        email: session?.user?.email,
        pathname: window.location.pathname
      });
      
      setUser(session?.user ?? null);
      setAuthLoading(false);
      
      // Handle redirect after successful authentication
      if (event === 'SIGNED_IN' && session?.user) {
        const redirectPath = sessionStorage.getItem('redirectAfterAuth');
        if (redirectPath) {
          console.log('🔗 [REDIRECT] Redirecting after auth to:', redirectPath);
          sessionStorage.removeItem('redirectAfterAuth');
          
          // If it's a report link, navigate to it and load the analysis
          if (redirectPath.startsWith('/report/')) {
            const slug = redirectPath.split('/report/')[1];
            const intendedId = sessionStorage.getItem('intended_analysis_id');
            
            // Load the analysis ID
            if (intendedId) {
              setAnalysisId(intendedId);
              setFileName('Shared Report');
              sessionStorage.removeItem('intended_analysis_id');
            }
            
            window.history.pushState({}, '', redirectPath);
            setCurrentState('dashboard');
          } else if (redirectPath === '/dashboard') {
            const intendedId = sessionStorage.getItem('intended_analysis_id');
            const intendedFile = sessionStorage.getItem('intended_file_name');
            
            if (intendedId) {
              setAnalysisId(intendedId);
              if (intendedFile) {
                setFileName(intendedFile);
              }
              sessionStorage.removeItem('intended_analysis_id');
              sessionStorage.removeItem('intended_file_name');
            }
            
            window.history.pushState({}, '', redirectPath);
            setCurrentState('dashboard');
          }
        }
      }
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleGetStarted = () => {
    console.log('📍 [NAV] handleGetStarted called - navigating to /upload');
    console.log('  → authLoading:', authLoading);
    console.log('  → user:', user?.email || null);
    setCurrentState('upload');
    window.history.pushState({}, '', '/upload');
  };

  const handleViewSample = () => {
    setCurrentState('sample');
    setAnalysisId(null); // Clear any previous analysis ID
    setFileName(null); // Clear any previous file name
  };

  const handleFileUpload = (id: string, name: string) => {
    setAnalysisId(id);
    setFileName(name);
    setCurrentState('dashboard');
    // Update URL with analysis ID and file name for sharing
    window.history.pushState({}, '', `/dashboard?id=${id}&file=${encodeURIComponent(name)}`);
  };

  const handleStartOver = () => {
    setCurrentState('landing');
    setAnalysisId(null);
    setFileName(null);
    window.history.pushState({}, '', '/');
  };

  // 🔐 Admin panel keyboard shortcut: Ctrl+Shift+A (or Cmd+Shift+A on Mac)
  React.useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        console.log('🔐 Admin shortcut activated!');
        setCurrentState('admin');
        // Update URL without full page reload
        window.history.pushState({}, '', '/admin');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // 📜 Scroll to top when navigating to a new page
  React.useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [currentState]);

  // 🚨 CRITICAL: Track when dashboard renders and what triggers it
  React.useEffect(() => {
    if (currentState === 'dashboard') {
      logToPersistentStorage('🎯 [DASHBOARD MOUNT] Dashboard state active', {
        pathname: window.location.pathname,
        authLoading,
        hasUser: !!user,
        email: user?.email,
        hasAnalysisId: !!analysisId,
        hasPendingFiles: !!localStorage.getItem('oauthPendingFiles')
      });
    }
  }, [currentState, authLoading, user]);

  // 🔗 Handle shared dashboard links with custom slugs (/report/{slug})
  useEffect(() => {
    const pathname = window.location.pathname;
    
    if (!authLoading && currentState === 'dashboard' && pathname.startsWith('/report/')) {
      const slug = pathname.split('/report/')[1];
      
      if (slug && !analysisId) {
        console.log('🔗 [SHARED LINK] Loading dashboard from custom slug:', slug);
        
        // Fetch the analysis ID from the slug
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/get-analysis-from-slug/${slug}`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        })
          .then(res => res.json())
          .then(data => {
            if (data.analysisId) {
              console.log('✅ [SHARED LINK] Found analysis ID:', data.analysisId);
              
              // Check if user is authenticated
              if (!user) {
                console.log('🔒 [SHARED LINK] User not authenticated, redirecting to login');
                sessionStorage.setItem('redirectAfterAuth', `/report/${slug}`);
                sessionStorage.setItem('intended_analysis_id', data.analysisId);
                setCurrentState('upload');
                window.history.replaceState({}, '', '/upload');
                return;
              }
              
              // Load the dashboard with the analysis ID
              setAnalysisId(data.analysisId);
              setFileName('Shared Report'); // We can fetch the actual filename from the analysis data if needed
            } else {
              console.error('❌ [SHARED LINK] Analysis not found for slug:', slug);
              alert('This link is not valid or has expired.');
              setCurrentState('landing');
              window.history.replaceState({}, '', '/');
            }
          })
          .catch(error => {
            console.error('❌ [SHARED LINK] Error fetching analysis from slug:', error);
            alert('Failed to load the shared report. Please try again.');
            setCurrentState('landing');
            window.history.replaceState({}, '', '/');
          });
      }
    }
  }, [authLoading, currentState, analysisId, projectId, publicAnonKey, user]);

  // 🔗 Handle shared dashboard links with query parameters
  useEffect(() => {
    if (!authLoading && currentState === 'dashboard') {
      const urlParams = new URLSearchParams(window.location.search);
      const sharedId = urlParams.get('id');
      const sharedFile = urlParams.get('file');
      
      // If URL has ID but we don't have it in state, load it
      if (sharedId && sharedFile && (!analysisId || analysisId !== sharedId)) {
        console.log('🔗 [SHARED LINK] Loading dashboard from URL params:', { sharedId, sharedFile });
        
        // Check if user is authenticated
        if (!user) {
          console.log('🔒 [SHARED LINK] User not authenticated, redirecting to login');
          sessionStorage.setItem('redirectAfterAuth', `/dashboard?id=${sharedId}&file=${encodeURIComponent(sharedFile)}`);
          sessionStorage.setItem('intended_analysis_id', sharedId);
          sessionStorage.setItem('intended_file_name', sharedFile);
          setCurrentState('upload');
          window.history.replaceState({}, '', '/upload');
          return;
        }
        
        // User is authenticated, load the dashboard
        setAnalysisId(sharedId);
        setFileName(sharedFile);
      }
    }
  }, [authLoading, currentState, user, analysisId]);

  // Handle page navigation with URLs (forward/back buttons)
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      logToPersistentStorage('🔙 [POPSTATE] Browser navigation detected', {
        pathname,
        authLoading,
        hasUser: !!user
      });
      
      if (pathname.startsWith('/report/')) {
        // Handle shared report links
        setCurrentState('dashboard');
      } else if (pathname === '/dashboard') {
        // Check authentication before allowing dashboard access
        if (!authLoading && !user) {
          console.log('🔒 [AUTH] Not authenticated, redirecting to login from dashboard');
          // Store the intended destination
          sessionStorage.setItem('redirectAfterAuth', '/dashboard');
          sessionStorage.setItem('intended_analysis_id', new URLSearchParams(window.location.search).get('id') || '');
          sessionStorage.setItem('intended_file_name', new URLSearchParams(window.location.search).get('file') || '');
          setCurrentState('upload'); // This will show login/signup
          window.history.replaceState({}, '', '/upload');
          return;
        }
        setCurrentState('dashboard');
      } else if (pathname === '/upload') {
        setCurrentState('upload');
      } else if (pathname === '/admin') {
        setCurrentState('admin');
      } else if (pathname === '/settings') {
        setCurrentState('settings');
      } else if (pathname === '/privacy') {
        setCurrentState('privacy');
      } else if (pathname === '/terms') {
        setCurrentState('terms');
      } else if (pathname === '/designs') {
        setCurrentState('design-showcase');
      } else if (pathname === '/how-it-works') {
        setCurrentState('how-it-works');
      } else if (pathname === '/overlay-demo') {
        setCurrentState('overlay-demo');
      } else if (pathname === '/auth/callback') {
        setCurrentState('auth-callback');
      } else {
        setCurrentState('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [authLoading, user]);

  return (
    <NotificationProvider>
      <GoogleTagManager />
      <div className="min-h-screen bg-background" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
        {currentState === 'landing' && (
          <LandingPage 
            onGetStarted={handleGetStarted} 
            onViewSample={handleViewSample}
            onViewDesigns={() => setCurrentState('design-showcase')}
            onPrivacyPolicy={() => setCurrentState('privacy')}
            onTermsOfService={() => setCurrentState('terms')}
            onSettings={() => setCurrentState('settings')}
          />
        )}
        
        {currentState === 'upload' && (
          <UploadInterface 
            user={user}
            authLoading={authLoading}
            onFileUpload={handleFileUpload}
            onBack={() => {
              setCurrentState('landing');
              window.history.pushState({}, '', '/');
            }}
          />
        )}
        
        {currentState === 'sample' && (
          <CollaborationProvider analysisId="sample" user={null}>
            <PerformanceReport 
              key="sample-view"
              analysisId="sample"
              fileName="Sample Marketing Data.csv"
              onStartOver={handleStartOver}
              user={null} // No user for sample view - features work in demo mode
            />
          </CollaborationProvider>
        )}

        {currentState === 'dashboard' && analysisId && fileName && (
          <CollaborationProvider analysisId={analysisId} user={user}>
            <PerformanceReport 
              key={`dashboard-${analysisId}`}
              analysisId={analysisId}
              fileName={fileName}
              onStartOver={handleStartOver}
              user={user} // Pass current user to auto-populate participants
            />
          </CollaborationProvider>
        )}

        {currentState === 'dashboard' && !analysisId && localStorage.getItem('oauthPendingFiles') && (
          <OAuthFileProcessor 
            onComplete={handleFileUpload}
            onError={() => {
              console.error('Failed to process OAuth files, redirecting to upload');
              setCurrentState('upload');
              window.history.pushState({}, '', '/upload');
            }}
          />
        )}
        
        {currentState === 'dashboard' && !analysisId && !localStorage.getItem('oauthPendingFiles') && (() => {
          // Don't redirect if we're loading a shared link
          const pathname = window.location.pathname;
          if (pathname.startsWith('/report/')) {
            console.log('🔍 [Dashboard] Loading shared report, please wait...');
            return (
              <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
                  <p className="text-slate-400">Loading shared report...</p>
                </div>
              </div>
            );
          }
          
          // Redirect to upload page instead of showing "No Analysis Yet"
          console.log('🔍 [Dashboard] No analysis found, redirecting to upload page');
          setTimeout(() => {
            setCurrentState('upload');
            window.history.pushState({}, '', '/upload');
          }, 0);
          return null;
        })()}
        
        {currentState === 'oauth-processing' && (
          <DashboardLoader
            onSessionReady={(hasSession) => {
              console.log('🔍 [App.tsx] Session ready callback:', { hasSession });
              
              if (!hasSession) {
                // No session found - show error and redirect
                alert('Google sign-in failed. Please try again.');
                localStorage.removeItem('oauthPendingFiles');
                setCurrentState('upload');
                window.history.pushState({}, '', '/upload');
              }
            }}
            onFilesReady={(hasFiles) => {
              console.log('🔍 [App.tsx] Files ready callback:', { hasFiles });
              
              // Clear OAuth params from URL
              window.history.replaceState({}, '', '/dashboard');
              
              if (hasFiles) {
                // Has pending files - stay in oauth-processing, OAuthFileProcessor will render next
                console.log('✅ [App.tsx] Pending files found, transitioning to dashboard with file processing');
                setCurrentState('dashboard');
              } else {
                // No pending files - show signed-in empty dashboard
                console.log('✅ [App.tsx] No pending files, showing empty dashboard');
                setCurrentState('dashboard');
              }
            }}
          />
        )}
        
        {currentState === 'google-callback' && (
          <AuthCallback />
        )}
        
        {currentState === 'auth-callback' && (
          <AuthCallback />
        )}
        
        {/* <GoogleOAuthSetup /> */}
        {/* Mobile-Optimized Toast Notifications */}
        <Toaster 
          position={isMobile() ? "top-center" : "top-right"}
          toastOptions={{
            style: {
              maxWidth: isMobile() ? '90vw' : '420px',
              margin: isMobile() ? '8px' : '0',
            },
            className: 'mobile-toast',
          }}
        />
        {currentState === 'overlay-demo' && (
          <OverlayComponentsDemo />
        )}
        {currentState === 'design-showcase' && (
          <DesignShowcase 
            onGetStarted={handleGetStarted}
            onViewSample={handleViewSample}
            onBack={() => setCurrentState('landing')}
          />
        )}
        {currentState === 'admin' && (
          <AdminPanel />
        )}
        {currentState === 'privacy' && (
          <PrivacyPolicy 
            onGetStarted={handleGetStarted}
            onLogoClick={() => setCurrentState('landing')}
            onManageEmailPreferences={() => setCurrentState('settings')}
            onTermsOfService={() => setCurrentState('terms')}
          />
        )}
        {currentState === 'settings' && (
          <Settings 
            onBack={() => setCurrentState('privacy')}
            onLogoClick={() => setCurrentState('landing')}
          />
        )}
        {currentState === 'terms' && (
          <TermsOfService 
            onGetStarted={handleGetStarted}
            onLogoClick={() => setCurrentState('landing')}
            onPrivacyPolicy={() => setCurrentState('privacy')}
          />
        )}
        {currentState === 'how-it-works' && (
          <HowItWorks 
            onGetStarted={handleGetStarted}
            onClose={() => {
              setCurrentState('landing');
              window.history.pushState({}, '', '/');
            }}
          />
        )}
      </div>
    </NotificationProvider>
  );
}