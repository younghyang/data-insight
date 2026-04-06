import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { getSupabaseClient } from '../utils/supabase/client';

/**
 * OAuth Callback Handler
 * 
 * This page handles the OAuth redirect from Google.
 * Supabase automatically processes the OAuth tokens with detectSessionInUrl: true.
 * We just wait briefly, then check if a session was established.
 */
export function AuthCallback() {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleOAuthCallback = async () => {
      console.log('🔐 [AuthCallback] Starting OAuth callback processing...');
      console.log('🔍 [AuthCallback] Current URL:', window.location.href);
      
      try {
        const supabase = getSupabaseClient();
        
        // ✅ CRITICAL: Do NOT call exchangeCodeForSession - that's for PKCE flow
        // Supabase browser OAuth automatically processes the callback with detectSessionInUrl: true
        // Just wait briefly for Supabase to process the OAuth tokens, then check session
        
        console.log('⏳ [AuthCallback] Waiting for Supabase to process OAuth callback...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Step 1: Check if session was established
        console.log('🔍 [AuthCallback] Checking session...');
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('❌ [AuthCallback] Session check failed:', sessionError);
          setError(sessionError.message);
          setStatus('error');
          
          // Redirect to home after 3 seconds
          setTimeout(() => {
            window.location.href = '/';
          }, 3000);
          return;
        }
        
        console.log('🔍 [AuthCallback] Session check result:', {
          hasSession: !!session,
          user: session?.user?.email
        });
        
        // Step 2: Redirect based on session status
        if (session?.user) {
          console.log('✅ [AuthCallback] Session established! Redirecting to /upload');
          setStatus('success');
          
          // Check if we should proceed with analysis
          const proceedWithAnalysis = sessionStorage.getItem('proceedWithAnalysisAfterAuth');
          console.log('📋 [AuthCallback] proceedWithAnalysisAfterAuth flag:', proceedWithAnalysis);
          
          // Small delay for user to see success message
          setTimeout(() => {
            window.location.href = '/upload';
          }, 500);
        } else {
          console.warn('⚠️ [AuthCallback] No session found after OAuth callback');
          setStatus('error');
          setError('Sign in was not completed. Please try again.');
          
          // Redirect to home after 3 seconds
          setTimeout(() => {
            window.location.href = '/';
          }, 3000);
        }
      } catch (err) {
        console.error('❌ [AuthCallback] Unexpected error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setStatus('error');
        
        // Redirect to home after 3 seconds
        setTimeout(() => {
          window.location.href = '/';
        }, 3000);
      }
    };
    
    handleOAuthCallback();
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md px-4">
        {status === 'processing' && (
          <>
            <Loader2 className="w-12 h-12 text-[#06b6d4] animate-spin mx-auto" />
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Completing Sign In...
              </h2>
              <p className="text-slate-400">
                Please wait while we set up your account
              </p>
            </div>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Sign In Successful!
              </h2>
              <p className="text-slate-400">
                Redirecting you to the upload page...
              </p>
            </div>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Sign In Failed
              </h2>
              <p className="text-slate-400 mb-4">
                {error || 'An error occurred during sign in'}
              </p>
              <p className="text-sm text-slate-500">
                Redirecting to home page...
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthCallback;