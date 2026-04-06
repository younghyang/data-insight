import React, { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { handleOAuthCallback, storeConnection } from '../utils/google-oauth';
import { toast } from 'sonner@2.0.3';

/**
 * Google OAuth Callback Page
 * 
 * This page handles the redirect from Google after user authentication.
 * It extracts the authorization code and completes the connection setup.
 */
export default function GoogleCallback() {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Connecting to Google Drive...');

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // Extract OAuth response from URL
      const { code, state, error, errorDescription } = handleOAuthCallback();

      // Check for OAuth errors
      if (error) {
        console.error('OAuth error:', error, errorDescription);
        setStatus('error');
        setMessage(errorDescription || 'Authentication failed. Please try again.');
        toast.error('Google authentication failed');
        return;
      }

      // Check if we have the authorization code
      if (!code) {
        setStatus('error');
        setMessage('No authorization code received from Google.');
        toast.error('Invalid OAuth response');
        return;
      }

      const analysisId = state || sessionStorage.getItem('google_oauth_analysis_id') || 'sample';

      setMessage('Exchanging authorization code...');

      // For MVP/Demo: Simulate successful connection
      // In production, you would call your backend here to exchange code for tokens
      await simulateTokenExchange(code, analysisId);

      setStatus('success');
      setMessage('Successfully connected to Google Drive!');
      toast.success('Google Drive connected!', {
        description: 'Your notes will now sync automatically'
      });

      // Redirect back to the main app after 2 seconds
      setTimeout(() => {
        // Clear OAuth params and redirect to root
        window.location.href = window.location.origin;
      }, 2000);

    } catch (error) {
      console.error('Callback handling error:', error);
      setStatus('error');
      setMessage('Failed to complete Google Drive connection.');
      toast.error('Connection failed');
    }
  };

  /**
   * Simulate token exchange for MVP
   * In production, this should call your backend endpoint
   */
  const simulateTokenExchange = async (code: string, analysisId: string) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // For demo purposes, create a mock connection
    // In production, your backend would:
    // 1. Exchange code for access/refresh tokens
    // 2. Get user profile from Google
    // 3. Create/locate Google Doc
    // 4. Return connection details
    
    const connection = {
      connected: true,
      email: 'user@example.com', // Would come from Google API
      documentId: `doc_${Date.now()}`,
      documentName: 'DataInsight Meeting Notes',
      lastSync: new Date().toISOString(),
      autoSync: true,
      accessToken: code, // In production, this would be the actual access token
    };

    // Store connection in localStorage
    storeConnection(analysisId, connection);
  };

  const handleRetry = () => {
    // Redirect back to main app
    window.location.href = window.location.origin;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            {status === 'processing' && (
              <Loader2 className="h-8 w-8 text-white animate-spin" />
            )}
            {status === 'success' && (
              <CheckCircle2 className="h-8 w-8 text-white" />
            )}
            {status === 'error' && (
              <AlertCircle className="h-8 w-8 text-white" />
            )}
          </div>

          <h1 className="text-2xl font-bold mb-2">
            {status === 'processing' && 'Connecting...'}
            {status === 'success' && 'Connected!'}
            {status === 'error' && 'Connection Failed'}
          </h1>

          <p className="text-slate-600 mb-6">
            {message}
          </p>

          {status === 'processing' && (
            <div className="space-y-3 text-sm text-slate-500">
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span>Authenticating with Google</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-75"></div>
                <span>Setting up document access</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse delay-150"></div>
                <span>Configuring auto-sync</span>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Google Drive linked successfully</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <FileText className="h-4 w-4" />
                <span>Meeting notes document created</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Auto-sync enabled</span>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-4">
                <p>Something went wrong during the connection process.</p>
                <p className="mt-2 text-xs">Please try connecting again.</p>
              </div>

              <Button
                onClick={handleRetry}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                Return to Analysis
              </Button>
            </div>
          )}

          {status === 'success' && (
            <div className="mt-4 text-sm text-slate-500">
              Redirecting you back...
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}