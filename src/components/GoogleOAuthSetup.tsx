import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle2, AlertCircle, ExternalLink, Copy, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function GoogleOAuthSetup() {
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState('');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const currentOrigin = window.location.origin;

  useEffect(() => {
    // Check if client ID is already configured
    const stored = localStorage.getItem('google_oauth_client_id');
    if (stored && stored !== 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
      setSaved(true);
      setClientId(stored);
    } else {
      // Show setup dialog on first load if not configured
      const hasSeenSetup = sessionStorage.getItem('has_seen_oauth_setup');
      if (!hasSeenSetup) {
        setOpen(true);
        sessionStorage.setItem('has_seen_oauth_setup', 'true');
      }
    }
  }, []);

  const handleSave = () => {
    if (!clientId || clientId.length < 10) {
      toast.error('Please enter a valid Google Client ID');
      return;
    }

    localStorage.setItem('google_oauth_client_id', clientId);
    setSaved(true);
    setOpen(false);
    toast.success('Google OAuth configured successfully!', {
      description: 'You can now connect to Google Drive'
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSkip = () => {
    setOpen(false);
    toast.info('You can configure Google OAuth later from the Save button dropdown');
  };

  return (
    <>
      {/* Setup Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/>
                </svg>
              </div>
              Set Up Google Drive Integration
            </DialogTitle>
            <DialogDescription>
              Connect your app to Google Drive to automatically sync meeting notes to Google Docs
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Step 1: Create Google Cloud Project */}
            <Card className="p-4 border-blue-200 bg-blue-50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2">Create Google Cloud Project</h3>
                  <ol className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-start gap-2">
                      <span className="font-medium">a.</span>
                      <div>
                        Go to{' '}
                        <a 
                          href="https://console.cloud.google.com" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-700 inline-flex items-center gap-1"
                        >
                          Google Cloud Console
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">b.</span>
                      <span>Click "Select a project" → "New Project"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">c.</span>
                      <span>Name it "DataInsight CSV Analyzer" → Click "Create"</span>
                    </li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Step 2: Enable APIs */}
            <Card className="p-4 border-purple-200 bg-purple-50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-purple-900 mb-2">Enable Required APIs</h3>
                  <ol className="space-y-2 text-sm text-purple-800">
                    <li className="flex items-start gap-2">
                      <span className="font-medium">a.</span>
                      <span>Go to "APIs & Services" → "Library"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">b.</span>
                      <span>Search and enable <strong>"Google Docs API"</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">c.</span>
                      <span>Search and enable <strong>"Google Drive API"</strong></span>
                    </li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Step 3: Create OAuth Credentials */}
            <Card className="p-4 border-green-200 bg-green-50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-green-900 mb-2">Create OAuth Client ID</h3>
                  <ol className="space-y-2 text-sm text-green-800">
                    <li className="flex items-start gap-2">
                      <span className="font-medium">a.</span>
                      <span>Go to "APIs & Services" → "Credentials"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">b.</span>
                      <span>Click "Create Credentials" → "OAuth client ID"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">c.</span>
                      <span>If prompted, configure OAuth consent screen (External, add your email)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">d.</span>
                      <span>Application type: <strong>"Web application"</strong></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">e.</span>
                      <span>Name: "DataInsight OAuth Client"</span>
                    </li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Step 4: Add Redirect URI */}
            <Card className="p-4 border-orange-200 bg-orange-50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-orange-900 mb-2">Configure Redirect URI</h3>
                  <p className="text-sm text-orange-800 mb-3">
                    Under "Authorized redirect URIs", click "Add URI" and paste this exactly:
                  </p>
                  <div className="bg-white border border-orange-300 rounded-lg p-3 font-mono text-sm flex items-center justify-between gap-2">
                    <code className="text-orange-900 break-all">{currentOrigin}</code>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopy(currentOrigin)}
                      className="flex-shrink-0"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-orange-700 mt-2">
                    ⚠️ Important: This must match exactly, including http:// or https://
                  </p>
                </div>
              </div>
            </Card>

            {/* Step 5: Get Client ID */}
            <Card className="p-4 border-indigo-200 bg-indigo-50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-indigo-900 mb-2">Copy Your Client ID</h3>
                  <ol className="space-y-2 text-sm text-indigo-800 mb-4">
                    <li className="flex items-start gap-2">
                      <span className="font-medium">a.</span>
                      <span>Click "Create" in Google Console</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">b.</span>
                      <span>Copy your <strong>Client ID</strong> (looks like: xxxxx.apps.googleusercontent.com)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-medium">c.</span>
                      <span>Paste it below:</span>
                    </li>
                  </ol>

                  <div className="space-y-2">
                    <Label htmlFor="client-id">Google OAuth Client ID</Label>
                    <Input
                      id="client-id"
                      type="text"
                      placeholder="123456789-abcdefghijk.apps.googleusercontent.com"
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="font-mono text-sm"
                    />
                    {saved && (
                      <div className="flex items-center gap-2 text-sm text-green-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>OAuth configured successfully!</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleSkip}
              >
                Skip for Now
              </Button>
              <Button
                onClick={handleSave}
                disabled={!clientId || clientId.length < 10}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Save Configuration
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Trigger Button (for reopening setup) */}
      {/* This can be called from anywhere with: window.dispatchEvent(new Event('open-oauth-setup')) */}
      {React.useEffect(() => {
        const handleOpen = () => setOpen(true);
        window.addEventListener('open-oauth-setup', handleOpen);
        return () => window.removeEventListener('open-oauth-setup', handleOpen);
      }, [])}
    </>
  );
}

// Helper function to get the configured client ID
export function getGoogleClientId(): string {
  const stored = localStorage.getItem('google_oauth_client_id');
  return stored || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
}
