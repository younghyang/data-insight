import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { getSupabaseClient } from '../utils/supabase/client';
import { projectId } from '../utils/supabase/info';

// 🔍 PERSISTENT LOGGING
const logToPersistentStorage = (message: string, data?: any) => {
  const logs = JSON.parse(sessionStorage.getItem('auth_debug_logs') || '[]');
  logs.push({
    timestamp: new Date().toISOString(),
    message,
    data
  });
  if (logs.length > 50) logs.shift();
  sessionStorage.setItem('auth_debug_logs', JSON.stringify(logs));
  console.log(message, data || '');
};

interface GoogleSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignInComplete: (user: { id: string; name: string; email: string; photoUrl?: string }) => void;
  onSkip: () => void;
}

export function GoogleSignInModal({ isOpen, onClose, onSignInComplete, onSkip }: GoogleSignInModalProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemoInput, setShowDemoInput] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');

  // CRITICAL: Check if user is already signed in when modal opens
  useEffect(() => {
    if (!isOpen) return;
    
    logToPersistentStorage('🔍 [TRIGGER 1] GoogleSignInModal opened - checking existing session');
    
    const checkExistingSession = async () => {
      const supabase = getSupabaseClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        logToPersistentStorage('✅ [TRIGGER 1] User already signed in, auto-completing:', { email: session.user.email });
        // User is already signed in - complete immediately without showing modal
        onSignInComplete({
          id: session.user.id,
          name: session.user.user_metadata?.full_name || session.user.email || 'User',
          email: session.user.email || '',
          photoUrl: session.user.user_metadata?.avatar_url,
        });
      } else {
        logToPersistentStorage('❌ [TRIGGER 1] No session found, modal will stay open');
      }
    };
    
    checkExistingSession();
  }, [isOpen, onSignInComplete]);

  const handleGoogleSignIn = async () => {
    logToPersistentStorage('🔍 [TRIGGER 2] handleGoogleSignIn called - User clicked sign-in button');
    
    setIsSigningIn(true);
    setError(null);

    try {
      // Create Supabase client
      const supabase = getSupabaseClient();

      // First, check if already signed in
      const { data: { session } } = await supabase.auth.getSession();
      
      logToPersistentStorage('🔍 [TRIGGER 2] Session check result:', {
        hasSession: !!session,
        email: session?.user?.email
      });
      
      if (session?.user) {
        logToPersistentStorage('✅ [TRIGGER 2] Already signed in, using existing session - NOT calling signInWithOAuth');
        // User is already signed in, use the existing session
        onSignInComplete({
          id: session.user.id,
          name: session.user.user_metadata?.full_name || session.user.email || 'User',
          email: session.user.email || '',
          photoUrl: session.user.user_metadata?.avatar_url,
        });
        return;
      }

      // Not signed in, initiate OAuth
      logToPersistentStorage('🚨 [TRIGGER 2] No session found - CALLING signInWithOAuth()');
      
      // ✅ CRITICAL FIX: Redirect to /dashboard after OAuth (not /upload)
      // User has already uploaded files, we just need to sign them in and analyze
      sessionStorage.setItem('redirectAfterAuth', 'dashboard');
      sessionStorage.setItem('oauthInitiatedFrom', 'upload');
      
      logToPersistentStorage('📋 Flags saved:', {
        redirectAfterAuth: 'dashboard',
        oauthInitiatedFrom: 'upload'
      });
      
      // ⚠️ Add small delay to ensure storage is flushed before redirect
      await new Promise(resolve => setTimeout(resolve, 100));

      // 🔐 CRITICAL: Redirect back to /dashboard after Google OAuth with files in localStorage
      // Flow: Sign in → Return to /dashboard → OAuthFileProcessor uploads files → Dashboard shows analysis
      // 
      // ⚠️ IMPORTANT: Supabase OAuth flow:
      // 1. User → Google OAuth
      // 2. Google → Supabase callback (https://lijoluypkugpsjouhugy.supabase.co/auth/v1/callback)
      // 3. Supabase creates session and redirects to our redirectTo URL with session params
      // 4. Our app detects session via detectSessionInUrl: true
      const redirectUrl = `${window.location.origin}/dashboard`;
      logToPersistentStorage('🔄 [TRIGGER 2] Starting OAuth flow with redirectTo:', redirectUrl);

      console.log('🔍 [OAUTH DEBUG] Full OAuth configuration:', {
        provider: 'google',
        redirectTo: redirectUrl,
        currentOrigin: window.location.origin,
        expectedCallbackUrl: `https://${projectId}.supabase.co/auth/v1/callback`,
        supabaseProjectId: projectId
      });
      
      // Initiate Google OAuth flow
      const { data, error: signInError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });
      
      logToPersistentStorage('🔄 [TRIGGER 2] signInWithOAuth result:', { data, error: signInError });

      if (signInError) {
        logToPersistentStorage('[TRIGGER 2] Google sign-in error:', signInError);
        
        // Check if it's the "Provider not enabled" error
        if (signInError.message?.includes('not enabled')) {
          setError(
            'Google sign-in is not yet configured. Please enable Google OAuth in your Supabase dashboard under Authentication > Providers > Google. Or click "Skip for now" to continue without signing in.'
          );
        } else {
          setError('Failed to initiate Google sign-in. Please try again or skip for now.');
        }
        setIsSigningIn(false);
      }
      // User will be redirected to Google, so we don't need to handle success here
    } catch (err) {
      logToPersistentStorage('Unexpected error during Google sign-in:', err);
      setError('An unexpected error occurred. Using demo mode instead.');
      setTimeout(() => {
        setError(null);
        setShowDemoInput(true);
        setIsSigningIn(false);
      }, 1000);
    }
  };

  const handleDemoSubmit = () => {
    if (!demoName || !demoEmail) return;
    
    const user = {
      id: `google-${Date.now()}`,
      name: demoName,
      email: demoEmail,
      photoUrl: undefined
    };
    
    onSignInComplete(user);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Content */}
        <div className="text-center">
          {/* Icon */}
          <div className="w-16 h-16 bg-[#3B82F6] rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-slate-900 mb-3">
            Sign in to Continue
          </h2>

          {/* Description */}
          <p className="text-slate-600 mb-8">
            Sign in with Google to collaborate with your team and save your analysis progress.
          </p>

          {!showDemoInput ? (
            <>
              {/* Google Sign In Button */}
              <Button
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full bg-white hover:bg-gray-50 text-slate-700 border border-slate-300 shadow-sm mb-4 py-6 text-base font-medium"
              >
                {isSigningIn ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                    Redirecting to Google...
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Continue with Google
                  </>
                )}
              </Button>

              {/* Skip Button */}
              <Button
                onClick={onSkip}
                variant="ghost"
                className="w-full text-slate-500 hover:text-slate-700"
              >
                Skip for now
              </Button>

              {/* Error Message */}
              {error && (
                <p className="text-sm text-red-500 mt-4">
                  {error}
                </p>
              )}
              
              {/* Note */}
              <p className="text-xs text-slate-400 mt-6">
                Demo mode available - Enter your info after clicking the button
              </p>
            </>
          ) : (
            <>
              {/* Demo Input Form */}
              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent outline-none"
                  />
                </div>
                
                <Button
                  onClick={handleDemoSubmit}
                  disabled={!demoName || !demoEmail}
                  className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white py-3 font-medium"
                >
                  Continue
                </Button>
                
                <Button
                  onClick={onSkip}
                  variant="ghost"
                  className="w-full text-slate-500 hover:text-slate-700"
                >
                  Skip for now
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}