import React, { useState, useEffect } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';

interface DashboardLoaderProps {
  onSessionReady: (hasSession: boolean) => void;
  onFilesReady: (hasFiles: boolean) => void;
}

export function DashboardLoader({ onSessionReady, onFilesReady }: DashboardLoaderProps) {
  const [loadingStage, setLoadingStage] = useState<'session' | 'files' | 'complete'>('session');
  const [message, setMessage] = useState('Signing you in...');

  useEffect(() => {
    const initializeDashboard = async () => {
      console.log('🔄 [DashboardLoader] Starting dashboard initialization');
      
      // Stage 1: Wait for session
      setLoadingStage('session');
      setMessage('Signing you in...');
      
      const supabase = getSupabaseClient();
      
      // Poll for session
      const waitForSession = async (): Promise<boolean> => {
        const maxAttempts = 20; // 5 seconds max
        let attempts = 0;
        
        while (attempts < maxAttempts) {
          attempts++;
          
          const { data: { session }, error } = await supabase.auth.getSession();
          
          if (error) {
            console.error(`❌ [DashboardLoader] Error getting session (attempt ${attempts}/${maxAttempts}):`, error);
          }
          
          if (session?.user) {
            console.log(`✅ [DashboardLoader] Session found after ${attempts * 250}ms:`, {
              email: session.user.email,
              userId: session.user.id
            });
            return true;
          }
          
          console.log(`⏳ [DashboardLoader] No session yet (attempt ${attempts}/${maxAttempts}), waiting 250ms...`);
          await new Promise(resolve => setTimeout(resolve, 250));
        }
        
        console.error('❌ [DashboardLoader] Session timeout after 5 seconds');
        return false;
      };
      
      const sessionFound = await waitForSession();
      onSessionReady(sessionFound);
      
      if (!sessionFound) {
        console.error('❌ [DashboardLoader] No session found, cannot continue');
        return;
      }
      
      // Stage 2: Check for pending files
      setLoadingStage('files');
      setMessage('Preparing your analysis...');
      
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief pause for UX
      
      const pendingFiles = localStorage.getItem('oauthPendingFiles');
      const hasPendingFiles = !!pendingFiles;
      
      console.log('🔍 [DashboardLoader] Pending files check:', { hasPendingFiles });
      
      onFilesReady(hasPendingFiles);
      
      // Stage 3: Complete
      setLoadingStage('complete');
    };
    
    initializeDashboard();
  }, [onSessionReady, onFilesReady]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
      <div className="text-center">
        <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-[#06b6d4] border-r-transparent mb-4"></div>
        <p className="text-white text-lg font-medium">{message}</p>
        {loadingStage === 'session' && (
          <p className="text-slate-400 text-sm mt-2">Authenticating with Google...</p>
        )}
        {loadingStage === 'files' && (
          <p className="text-slate-400 text-sm mt-2">Loading your data...</p>
        )}
      </div>
    </div>
  );
}
