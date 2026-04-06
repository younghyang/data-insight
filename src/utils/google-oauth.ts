/**
 * Google OAuth 2.0 Helper
 * 
 * This utility handles Google OAuth authentication for Google Drive integration.
 * It provides functions to initiate OAuth flow and handle callbacks.
 */

// Get the Google Client ID from localStorage (configured via setup UI)
function getClientId(): string {
  const stored = localStorage.getItem('google_oauth_client_id');
  return stored || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
}

// Google OAuth Configuration
// IMPORTANT: Configure via the setup dialog or add your Client ID to localStorage
const getGoogleConfig = () => ({
  // Your Google OAuth Client ID (configured via setup UI)
  clientId: getClientId(),
  
  // OAuth Redirect URI (must match what's configured in Google Cloud Console)
  // Using the base URL - we'll detect the callback via query parameters
  redirectUri: window.location.origin,
  
  // OAuth Scopes - what permissions we're requesting
  scopes: [
    'https://www.googleapis.com/auth/userinfo.email', // Get user email
    'https://www.googleapis.com/auth/userinfo.profile', // Get user profile
    'https://www.googleapis.com/auth/documents', // Create/edit Google Docs
    'https://www.googleapis.com/auth/drive.file', // Access files created by this app
  ].join(' '),
  
  // OAuth endpoint
  authEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
});

/**
 * Initiate Google OAuth Flow
 * 
 * This function redirects the user to Google's sign-in page.
 * After successful authentication, Google will redirect back to your app.
 * 
 * @param analysisId - The current analysis ID to maintain context
 */
export function initiateGoogleOAuth(analysisId: string) {
  // Store the analysis ID in sessionStorage so we can retrieve it after redirect
  sessionStorage.setItem('google_oauth_analysis_id', analysisId);
  sessionStorage.setItem('google_oauth_timestamp', Date.now().toString());
  
  // Build OAuth URL with all required parameters
  const params = new URLSearchParams({
    client_id: getGoogleConfig().clientId,
    redirect_uri: getGoogleConfig().redirectUri,
    response_type: 'code', // Authorization code flow
    scope: getGoogleConfig().scopes,
    access_type: 'offline', // Request refresh token
    prompt: 'consent', // Force consent screen to get refresh token
    state: analysisId, // Pass analysis ID as state parameter
  });

  const authUrl = `${getGoogleConfig().authEndpoint}?${params.toString()}`;
  
  // Redirect to Google sign-in
  window.location.href = authUrl;
}

/**
 * Handle OAuth Callback
 * 
 * This function should be called on your callback page after Google redirects back.
 * It extracts the authorization code and exchanges it for access tokens.
 * 
 * @returns Object containing code, state, and error if any
 */
export function handleOAuthCallback() {
  const params = new URLSearchParams(window.location.search);
  
  return {
    code: params.get('code'),
    state: params.get('state'), // This is the analysisId we passed
    error: params.get('error'),
    errorDescription: params.get('error_description'),
  };
}

/**
 * Exchange Authorization Code for Tokens
 * 
 * This should be called from your backend to exchange the auth code
 * for access and refresh tokens. Never expose client secret in frontend!
 * 
 * @param code - Authorization code from OAuth callback
 * @param analysisId - Analysis ID for context
 */
export async function exchangeCodeForTokens(code: string, analysisId: string) {
  try {
    // Call your backend endpoint
    const response = await fetch('/api/google/exchange-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, analysisId }),
    });

    if (!response.ok) {
      throw new Error('Failed to exchange authorization code');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Token exchange error:', error);
    throw error;
  }
}

/**
 * Check if user has valid Google Drive connection
 * 
 * @param analysisId - Analysis ID to check
 * @returns Connection status
 */
export function getStoredConnection(analysisId: string) {
  try {
    const stored = localStorage.getItem(`gdrive_connection_${analysisId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to get stored connection:', error);
  }
  return null;
}

/**
 * Store Google Drive connection
 * 
 * @param analysisId - Analysis ID
 * @param connection - Connection data
 */
export function storeConnection(analysisId: string, connection: any) {
  try {
    localStorage.setItem(`gdrive_connection_${analysisId}`, JSON.stringify(connection));
    // Trigger custom event so other components can react
    window.dispatchEvent(new Event('gdrive-connection-updated'));
  } catch (error) {
    console.error('Failed to store connection:', error);
  }
}

/**
 * Remove Google Drive connection
 * 
 * @param analysisId - Analysis ID
 */
export function removeConnection(analysisId: string) {
  try {
    localStorage.removeItem(`gdrive_connection_${analysisId}`);
    // Trigger custom event
    window.dispatchEvent(new Event('gdrive-connection-updated'));
  } catch (error) {
    console.error('Failed to remove connection:', error);
  }
}

/**
 * SETUP INSTRUCTIONS:
 * 
 * 1. Go to Google Cloud Console: https://console.cloud.google.com
 * 
 * 2. Create a new project or select existing one
 * 
 * 3. Enable APIs:
 *    - Go to "APIs & Services" > "Enable APIs and Services"
 *    - Enable "Google Docs API"
 *    - Enable "Google Drive API"
 * 
 * 4. Create OAuth Credentials:
 *    - Go to "APIs & Services" > "Credentials"
 *    - Click "Create Credentials" > "OAuth client ID"
 *    - Application type: "Web application"
 *    - Name: "DataInsight CSV Analyzer"
 *    - Authorized redirect URIs:
 *      - http://localhost:5173/google-callback (for development)
 *      - https://your-production-domain.com/google-callback
 *    - Click "Create"
 *    - Copy your Client ID and Client Secret
 * 
 * 5. Update Configuration:
 *    - Add your Client ID to localStorage via a setup UI
 *    - Store Client Secret in your backend environment variables
 * 
 * 6. Create Callback Page:
 *    - Create a route at /google-callback that handles the OAuth response
 *    - Extract the code and call your backend to exchange for tokens
 * 
 * 7. Backend Implementation:
 *    - Create endpoint to exchange authorization code for tokens
 *    - Store tokens securely (never in localStorage!)
 *    - Use tokens to make Google API calls on behalf of user
 */